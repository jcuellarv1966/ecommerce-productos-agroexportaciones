# Plan de Re-Diseño: App /client — AgroAncash

## Visión General

Re-diseño completo de la interfaz de la plataforma B2B de agroexportación **AgroAncash** con foco en:

- **Conversión**: Maximizar registros de compradores y solicitudes de cotización
- **Responsive**: Experiencia optimizada para todos los dispositivos
- **Minimalismo**: Eliminar ruido visual, priorizar contenido esencial
- **Atracción**: Animaciones fluidas, micro-interacciones, diseño que genera confianza

**Stack**: Tailwind CSS 3 + Transiciones dinámicas CSS/React (sin librerías externas adicionales)

---

## Diagnóstico del Estado Actual

### Problemas Identificados

| # | Problema | Impacto | Ubicación |
|---|---------|---------|-----------|
| 1 | **HomePage sobrecargada** (~1170 líneas, 13 secciones apiladas) | El usuario se pierde; diluye el CTA principal | `HomePage.jsx` |
| 2 | **Hero con exceso de datos en vivo** (ticker + indicadores glassmorphism + KPIs) | Sobrecarga cognitiva; compite con el CTA | `HomePage.jsx` |
| 3 | **Secciones colapsables** (Market e Indicadores) requieren interacción manual | El contenido crítico está oculto por defecto | `HomePage.jsx` |
| 4 | **CTA principal poco visible** ("Explorar catálogo" y "Solicitar cotización" compiten entre sí) | No hay un camino claro de conversión | `HomePage.jsx` |
| 5 | **Falta social proof** visible (testimonios, sellos de confianza, logos de clientes) | Baja confianza de compradores internacionales | Global |
| 6 | **Carrito Drawer animación rota** (`animate-slide-left` no definida en tailwind.config.js) | Drawer sin transición visual | `CartDrawer.jsx` |
| 7 | **Falta scroll-to-section** y **animaciones de entrada al hacer scroll** | Las secciones aparecen estáticas sin dinamismo | Todas las páginas |
| 8 | **Productos destacados sin jerarquía visual clara** | No se distinguen del resto del catálogo | `HomePage.jsx` |
| 9 | **Footer denso** con 4 columnas de links que compiten en atención | Información de contacto y newsletter perdidas | `Footer.jsx` |
| 10 | **Navbar con 6 dropdowns** en desktop (Mercado, Productores, Compradores, Información, Contacto) | Exceso de opciones de navegación | `Navbar.jsx` |
| 11 | **TopBar oculta en mobile** sin alternativa para datos de contacto | Contacto directo perdido en móvil | `TopBar.jsx` |
| 12 | **Login/Register split-screen** pierde el panel de marca en mobile | Experiencia de registro inferior en móvil | `LoginPage.jsx` |
| 13 | **Falta "sticky CTA"** o **barra flotante** para solicitar cotización desde cualquier punto | El usuario debe buscar el botón de contacto | Global |
| 14 | **Catálogo sin lazy loading** ni animaciones de entrada | Carga percibida lenta | `CatalogPage.jsx` |

### Lo que SÍ funciona bien (preservar)

- Paleta de colores coherente (verde bosque + terracotta + crema)
- Sistema de diseño con tokens (`.card`, `.btn-primary`, `.badge`)
- ProductCard con hover zoom en imagen
- MarketTicker con scroll infinito
- PriceChart SVG interactivo con tooltip
- Certifications con modal PDF
- Split-screen en Login (desktop)
- Timeline de pedidos
- responsive breakpoints bien utilizados

---

## Principios de Diseño (Basados en Evidencia)

### 1. **F-Pattern / Z-Pattern** (Nielsen Norman Group)
Los usuarios escanean en F en páginas de contenido y en Z en landing pages. Reordenar secciones para aprovechar estos patrones.

### 2. **Hook Model** (Nir Eyal)
Trigger → Action → Variable Reward → Investment. Cada sección debe invitar a la acción siguiente.

### 3. **Social Proof** (Robert Cieludini)
Mostrar testimonios, logos de empresas clientelas, estadísticas de confianza ANTES del CTA.

### 4. **Single CTA Principle** (Unbounce)
Un solo CTA principal por sección. No más de 2 opciones compitiendo.

### 5. **Mobile-First Conversion** (Google)
El 70%+ del tráfico B2B viene de móviles. Sticky CTA, thumb-zone navigation, contenido priorizado.

### 6. **Progressive Disclosure** (Jakob Nielsen)
Mostrar lo esencial primero; detallear en segunda capa.

---

## FASE 0: Infraestructura — Animaciones y Configuración

**Archivos**: `tailwind.config.js`, `index.css`, `package.json`

### 0.1 Agregar dependencia: Intersection Observer

```bash
npm install framer-motion
```

> **Alternativa sin framer-motion**: Crear un hook custom `useInView` + `useIntersectionObserver` (más ligero, sin dependencia extra).

**Decisión recomendada**: Hook custom `useInView.js` para mantener el bundle ligero.

### 0.2 Definir animación faltante en `tailwind.config.js`

```js
// Agregar en theme.extend.animation
'slide-left': 'slideLeft 0.3s ease-out',

// Agregar en theme.extend.keyframes
slideLeft: {
  '0%': { opacity: '0', transform: 'translateX(16px)' },
  '100%': { opacity: '1', transform: 'translateX(0)' },
},
```

### 0.3 Agregar nuevas animaciones globales

```js
// Nuevas animaciones en tailwind.config.js
'scale-in': 'scaleIn 0.3s ease-out',
'slide-up-fade': 'slideUpFade 0.5s ease-out',
'counter': 'counter 1.5s ease-out forwards',

// Keyframes
scaleIn: {
  '0%': { opacity: '0', transform: 'scale(0.95)' },
  '100%': { opacity: '1', transform: 'scale(1)' },
},
slideUpFade: {
  '0%': { opacity: '0', transform: 'translateY(24px)' },
  '100%': { opacity: '1', transform: 'translateY(0)' },
},
counter: {
  '0%': { '--num': '0' },
  '100%': { '--num': 'var(--to)' },
},
```

### 0.4 Crear hook `useInView`

**Nuevo archivo**: `client/src/hooks/useInView.js`

```js
import { useEffect, useRef, useState } from 'react';

export function useInView(options = {}) {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          if (options.once !== false) observer.unobserve(el);
        }
      },
      { threshold: options.threshold || 0.15, rootMargin: options.rootMargin || '0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [options.threshold, options.rootMargin, options.once]);

  return [ref, isInView];
}
```

### 0.5 Crear componente `AnimatedSection`

**Nuevo archivo**: `client/src/components/AnimatedSection.jsx`

```jsx
import { useInView } from '../hooks/useInView';

export default function AnimatedSection({ children, className = '', delay = 0, animation = 'fade-up' }) {
  const [ref, isInView] = useInView({ threshold: 0.1 });

  const animations = {
    'fade-up': 'translate-y-6 opacity-0',
    'fade-in': 'opacity-0',
    'scale-in': 'scale-95 opacity-0',
    'slide-left': 'translate-x-6 opacity-0',
    'slide-right': '-translate-x-6 opacity-0',
  };

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        isInView ? 'translate-y-0 translate-x-0 scale-100 opacity-100' : animations[animation]
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
```

### 0.6 Crear componente `StaggerChildren`

**Nuevo archivo**: `client/src/components/StaggerChildren.jsx`

Wrapper que anima sus hijos con efecto cascada (stagger) al entrar en viewport.

```jsx
import { useInView } from '../hooks/useInView';

export default function StaggerChildren({ children, className = '', stagger = 100 }) {
  const [ref, isInView] = useInView({ threshold: 0.1 });

  return (
    <div ref={ref} className={className}>
      {Array.isArray(children)
        ? children.map((child, i) => (
            <div
              key={i}
              className="transition-all duration-500 ease-out"
              style={{
                transitionDelay: isInView ? `${i * stagger}ms` : '0ms',
                opacity: isInView ? 1 : 0,
                transform: isInView ? 'translateY(0)' : 'translateY(16px)',
              }}
            >
              {child}
            </div>
          ))
        : children}
    </div>
  );
}
```

### 0.7 Nuevo CSS utility para gradientes y glassmorphism

```css
/* Agregar en index.css @layer utilities */
.glass {
  @apply bg-white/80 backdrop-blur-md border border-white/20;
}
.glass-dark {
  @apply bg-ink/60 backdrop-blur-md border border-white/10;
}
.gradient-hero {
  @apply bg-gradient-to-br from-primary-800 via-primary to-primary-700;
}
.gradient-warm {
  @apply bg-gradient-to-br from-secondary-50/50 to-cream;
}
```

---

## FASE 1: Re-Diseño del Layout Global

### 1.1 TopBar — Convertir en "Trust Bar" Minimalista

**Archivo**: `client/src/components/TopBar.jsx`

**Cambios**:
- En mobile: Mostrar una versión condensada con solo el teléfono (icono Phone + número) y email, usando `flex items-center justify-between` en una barra de una línea.
- Agregar badges de confianza: "Envíos Internacionales" | "31 Certificaciones" | "Pago Seguro"
- Los badges usan iconos Lucide pequeños (`Globe`, `ShieldCheck`, `CreditCard`) con texto `text-2xs`

**Estructura nueva**:
```
┌──────────────────────────────────────────────────────────────┐
│ ☎ +51 XXX  ✉ email@  │  🌍 Envíos  🛡 Certificado  💳 Pago │
└──────────────────────────────────────────────────────────────┘
```

### 1.2 Navbar — Simplificar Navegación

**Archivo**: `client/src/components/Navbar.jsx`

**Cambios**:
- Reducir de 6 items a **4 items principales**: Productos | Productores | Mercado | Contacto
- Mover "Compradores" e "Información" a un submenú "Más ▾" o integrarlos en las secciones existentes
- Agregar **CTA flotante** en el Navbar: "Solicitar Cotización" con `btn-primary btn-sm` visible siempre
- En mobile: El botón "Solicitar Cotización" se convierte en un **botón flotante fijo** (FAB) en la parte inferior derecha

**Barra CTA (nueva)**:
```
[Logo]  Productos  Productores  Mercado  Contacto  🔍  🛒  👤  [Cotizar →]
```

### 1.3 Footer — Rediseño por Prioridad

**Archivo**: `client/src/components/Footer.jsx`

**Cambios**:
- Sección 1: **Newsletter** con headline persuasivo: "Recibe oportunidades de compra directas de productores peruanos" + input + CTA
- Sección 2: **3 columnas** en vez de 5 (reducir carga cognitiva):
  - Columna 1: Marca + descripción + redes sociales
  - Columna 2: Navegación rápida (Productos, Mercado, Productores)
  - Columna 3: Empresa (Nosotros, Contacto, Blog)
- Sección 3: **Barra de confianza** con logos de certificaciones (FSSC, ISO, Halal, Kosher, USDA Organic) como una fila de mini-logos en escala de grises que se colorean al hover
- Sección 4: Copyright + Links legales

---

## FASE 2: HomePage — Re-Diseño de Alto Impacto

**Archivo**: `client/src/pages/HomePage.jsx` (~1170 líneas → objetivo: reorganizar y priorizar)

### Nuevo Orden de Secciones (Optimizado para Conversión)

El orden actual tiene **13 secciones** que diluyen el CTA. El nuevo orden sigue el patrón **AIDA** (Atención → Interés → Deseo → Acción):

| # | Sección | Objetivo AIDA | Estado Actual | Cambio |
|---|---------|---------------|---------------|--------|
| 1 | **MarketTicker** | Atención (social proof de actividad) | Posición 1 | **Mantener** — genera urgencia |
| 2 | **Hero Rediseñado** | Atención + Interés | Posición 2 | **Re-diseñar** — simplificar, un solo CTA |
| 3 | **Social Proof Bar** | Interés (confianza) | **NUEVA** | **Agregar** — logos clientes + stats |
| 4 | **Productos Destacados** | Interés (catálogo) | Posición 7 | **Subir** a posición 4 |
| 5 | **Cómo Funciona** | Interés (educación) | Posición 8 | **Subir** a posición 5 |
| 6 | **Cotizaciones en Vivo** | Deseo (datos de mercado) | Posición 3 (colapsada) | **Simplificar** — mostrar top 5, "Ver todas →" |
| 7 | **Productores** | Deseo (confianza) | Posición 9 | **Mantener** |
| 8 | **Noticias** | Deseo (autoridad) | Posición 11 | **Reducir** — solo 2 noticias |
| 9 | **Dashboard Inteligencia** | Deseo (valor agregado) | Posición 10 | **Mantener** |
| 10 | **Propuesta de Valor** | Acción (razones) | Posición 12 | **Mover arriba del CTA** |
| 11 | **CTA Final** | **ACCIÓN** | Posición 13 | **Rediseñar** — un solo CTA dominante |

### Secciones ELIMINADAS / Fusionadas

| Sección | Decisión | Razón |
|---------|----------|-------|
| **Indicadores Cards** (posición 4) | **Eliminar** de HomePage | Redundante con Cotizaciones; mover todo a `/quotes` |
| **Top Exportados YTD** (posición 5) | **Fusionar** con Hero | Los KPIs van en el Hero; la lista de top productos se integra en Productos Destacados |

### 2.1 Hero Rediseñado

**Estructura actual** (compleja):
```
[Eyebrow] [H1 grande] [Párrafo] [2 CTAs] [4 KPIs] || [Card glassmorphism con indicadores]
```

**Nueva estructura** (limpia, enfocada):
```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│   🌿 Productos agrícolas peruanos                       │
│   para el mundo                                         │
│                                                         │
│   Conectamos productores de Ancash con compradores      │
│   internacionales. Precios en tiempo real, cotización   │
│   directa, envío certificado.                           │
│                                                         │
│   [ Explorar Catálogo → ]  [ Solicitar Cotización ]     │
│                                                         │
│   ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                  │
│   │$2.4M │ │ 156  │ │ 31   │ │ 45+  │                  │
│   │USD   │ │Produc│ │Certif│ │Países│                  │
│   └──────┘ └──────┘ └──────┘ └──────┘                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Cambios específicos**:
- **Eliminar** la card glassmorphism de indicadores (mover a sección de cotizaciones)
- **Un solo CTA primario** grande: "Explorar Catálogo" (`btn-lg` con `bg-secondary` para contraste)
- **CTA secundario** fantasma: "Solicitar Cotización B2B" (`btn-outline border-white/30 text-white`)
- Los 4 KPIs debajo del CTA se muestran en **columnas compactas** con `font-mono` y labels `text-2xs`
- **Animación**: Los números KPI tienen efecto **counter** (suben de 0 al valor real al entrar en viewport)
- **Fondo**: Mantener el gradiente actual pero agregar un sutil `animate-gradient` (CSS animation de gradiente shifting)

### 2.2 Social Proof Bar (NUEVA)

**Posición**: Justo debajo del Hero

**Estructura**:
```
┌──────────────────────────────────────────────────────────┐
│ Confianza respaldada por:                                 │
│ [FSSC] [ISO] [HALAL] [KOSHER] [USDA] [FAIRTRADE] [+]   │
│                                                          │
│ "31 certificaciones internacionales" — Ver todas →       │
└──────────────────────────────────────────────────────────┘
```

**Implementación**:
- Fila horizontal de logos de certificaciones en **escala de grises** (`grayscale opacity-60`)
- Al hover: color + opacidad completa (`group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300`)
- Debajo: texto "31 certificaciones internacionales" con link a `/about#certificaciones`
- **Animación de entrada**: Los logos aparecen en cascada con `StaggerChildren`

### 2.3 Productos Destacados Rediseñados

**Archivo**: `client/src/pages/HomePage.jsx` + `client/src/components/ProductCard.jsx`

**Cambios**:
- **Eliminar** la sección de "Top Exportados YTD" separada
- En su lugar, agregar una **fila de tabs**: "Destacados" | "Mayor Volumen" | "Mayor Variación"
- Los tabs filtran los productos mostrados
- Agregar un **badge animado** en los 2-3 primeros productos: "🔥 Más solicitado" con pulso sutil
- **Lazy loading**: Solo renderizar los primeros 6 productos; "Ver más" carga los siguientes con animación fade-in

### 2.4 Cómo Funciona — Simplificado

**Estructura actual**: 4 cards estáticas con números grandes ghosted

**Nueva estructura** (conector visual):
```
┌──────┐    ┌──────┐    ┌──────┐    ┌──────┐
│  1   │───▶│  2   │───▶│  3   │───▶│  4   │
│Explor│    │Cotiza│    │Paga  │    │Recibe│
│ar    │    │r     │    │      │    │      │
└──────┘    └──────┘    └──────┘    └──────┘
```

**Cambios**:
- Agregar **conectores visuales** (líneas `border-t-2 border-dashed border-primary/20` entre las cards)
- Iconos dentro de círculos con fondo `bg-primary-50` (actualmente solo texto ghosted)
- **Animación**: Cada paso se ilumina en secuencia al hacer scroll (efecto cascada)
- Texto más conciso: 1 línea de título + 1 línea de descripción máximo

### 2.5 Cotizaciones en Vivo — Simplificadas

**Cambios**:
- **Eliminar** las secciones colapsables (`quotesOpen`, `indicatorsOpen`)
- Mostrar **solo las top 5** cotizaciones en una tabla compacta
- CTA "Ver todas las cotizaciones →" enlaza a `/quotes`
- Agregar badge "🔴 En vivo" animado

### 2.6 CTA Final Rediseñado

**Estructura actual**: Dos columnas (CTA productor + documentación)

**Nueva estructura** (CTA dominante):
```
┌──────────────────────────────────────────────────────┐
│                                                      │
│   ¿Eres productor y quieres vender al mundo?         │
│                                                      │
│   Únete a +156 productores de Ancash que ya exportan  │
│   a 45+ países con certificaciones internacionales.   │
│                                                      │
│   [ Registrarse como Productor → ]                    │
│                                                      │
│   ✓ Sin costo de registro  ✓ Soporte logístico       │
│   ✓ Certificaciones  ✓ Acceso a compradores          │
│                                                      │
└──────────────────────────────────────────────────────┘
```

**Cambios**:
- Un solo panel centralizado con `bg-gradient-to-br from-primary to-primary-800 text-white`
- **Social proof integrado**: "+156 productores", "45+ países"
- **Beneficios en checkmarks** debajo del CTA
- **Animación**: El panel tiene un sutil `scale-in` al entrar en viewport
- Eliminar la segunda columna de documentación ( mover links de docs al Footer)

---

## FASE 3: Catálogo — Mejoras de UX

**Archivo**: `client/src/pages/CatalogPage.jsx`

### 3.1 Lazy Loading con Animación de Entrada

- Los `ProductCard` se renderizan con animación stagger al cargar
- Implementar **virtual scrolling** o paginación de 12 productos por página
- Skeleton loaders mejorados con shimmer effect:

```css
/* Agregar en index.css */
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.skeleton {
  @apply bg-stone-200 rounded;
  background: linear-gradient(90deg, #e7e5de 25%, #f0ece4 50%, #e7e5de 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
}
```

### 3.2 Filtros — Sticky Toolbar en Mobile

- En mobile, al hacer scroll down, la barra de búsqueda + filtros se convierte en una **sticky bar** compacta
- Los filtros activos se muestran como **chips removibles** debajo de la barra
- Animación `slide-down` al aparecer la sticky bar

### 3.3 Product Cards — Micro-interacciones Mejoradas

**Archivo**: `client/src/components/ProductCard.jsx`

**Cambios**:
- Agregar **hover en toda la card** (no solo la imagen): `hover:shadow-card hover:-translate-y-0.5 transition-all duration-300`
- El botón "Agregar al carrito" cambia a **animación de checkmark** temporal al agregar:
  ```
  [ Agregar → ] → [ ✓ Agregado ] (1.5s) → [ Agregar → ]
  ```
- Badge "Más solicitado" con dot pulsante en productos populares
- **Lazy image**: La imagen carga con efecto fade-in (`opacity-0 → opacity-100 transition-opacity duration-500`)

---

## FASE 4: Product Detail — Optimización de Conversión

**Archivo**: `client/src/pages/ProductDetailPage.jsx`

### 4.1 Sticky CTA en Mobile

En mobile, el panel de precio y botones "Solicitar cotización" + "Ficha técnica" se fijan al fondo de la pantalla como una **barra sticky**:

```
┌─────────────────────────────────────┐
│ $2.45/kg FOB    [ Solicitar Cotización ] │
└─────────────────────────────────────┘
```

**Implementación**:
```jsx
{/* Sticky mobile CTA - solo visible en mobile */}
<div className="fixed bottom-0 left-0 right-0 lg:hidden bg-white border-t border-line px-4 py-3 z-40 flex items-center justify-between">
  <div>
    <span className="text-xs text-ink-muted">FOB</span>
    <span className="font-mono font-bold text-lg text-ink ml-1">$2.45</span>
    <span className="text-xs text-ink-muted">/kg</span>
  </div>
  <button className="btn-primary btn-md">Solicitar Cotización</button>
</div>
```

### 4.2 Tabs con Animación de Underline

- El indicador de tab activo tiene una **línea animada** que se desliza horizontalmente (`transition-transform duration-300`)
- Las tab panels tienen `animate-fade-in` al cambiar de tab

### 4.3 Galería de Imágenes — Lightbox

- Click en la imagen principal abre un **lightbox** fullscreen con swipe en mobile
- Transición `scale-in` del lightbox

### 4.4 Certificaciones — Grid Mejorado

- Los logos de certificaciones se muestran en **grid 3 columnas** con hover que revela el nombre completo
- Click abre `CertificationPdfModal` (ya existente)

---

## FASE 5: Login/Register — Optimización Móvil

**Archivo**: `client/src/pages/LoginPage.jsx`

### 5.1 Mobile: Brand Panel Como Header Compacto

**Actual**: El panel de marca izquierdo se oculta en mobile completamente.

**Nuevo**: En mobile, mostrar un **header compacto** con:
- Logo AgroAncash
- Headline: "Conectamos productores con el mundo"
- 3 mini-beneficios en chips horizontales
- Ocupa solo ~120px de altura en vez de ~300px+

### 5.2 Formulario con Progresive Disclosure

- Paso 1: Solo email + contraseña (login) o email + contraseña + nombre (registro)
- Paso 2 (registro): Company, Role, País (campos adicionales solo después del primer paso)
- Transición `slide-up-fade` entre pasos

### 5.3 Social Login Destacado

- Google y SSO buttons más prominentes ( tamaño `btn-lg`, con icono Google a color )
- "O continúa con" divider más sutil

---

## FASE 6: Componentes Globales de Conversión

### 6.1 CTA Flotante (FAB) — Nuevo Componente

**Nuevo archivo**: `client/src/components/FloatingCTA.jsx`

Un botón de acción flotante que aparece después de 3 segundos de scroll, visible en todas las páginas excepto `/cart`, `/checkout`, `/payment`:

```jsx
// Posición: fijo, bottom-right (z-50)
// En mobile: barra completa en la parte inferior
// En desktop: botón circular con tooltip
// Texto: "Solicitar Cotización" con icono MessageSquare
// Animación: slide-up-fade al aparecer, ocultar al hacer scroll up
```

**Características**:
- Solo se muestra si el usuario NO está en `/cart`, `/checkout`, `/payment`, `/login`
- En mobile: `fixed bottom-4 left-4 right-4` con `btn-primary btn-lg` de ancho completo
- En desktop: `fixed bottom-6 right-6` con `w-14 h-14 rounded-full shadow-pop`
- Click abre `QuoteModal` (ya existente)

### 6.2 Toast de Salida (Exit Intent)

- Cuando el mouse se mueve hacia la barra de direcciones (posible salida), mostrar un toast sutil: "¿Necesitas ayuda? Estamos en línea → Contacto"
- Solo una vez por sesión

### 6.3 Breadcrumbs Mejorados

**Archivo**: Sección de breadcrumb en todas las páginas de detalle

- Agregar **schema.org BreadcrumbList** JSON-LD para SEO
- Animación `fade-in` en cada nivel del breadcrumb

---

## FASE 7: Transiciones de Página

### 7.1 Page Transition Wrapper

**Nuevo archivo**: `client/src/components/PageTransition.jsx`

Wrapper que envuelve cada `<Outlet />` en `MainLayout`:

```jsx
import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function PageTransition({ children }) {
  const location = useLocation();
  const [displayChildren, setDisplayChildren] = useState(children);
  const [transitionStage, setTransitionStage] = useState('entered');

  useEffect(() => {
    setTransitionStage('exiting');
    const timer = setTimeout(() => {
      setDisplayChildren(children);
      setTransitionStage('entering');
      const enterTimer = setTimeout(() => setTransitionStage('entered'), 50);
      return () => clearTimeout(enterTimer);
    }, 150);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className={`transition-all duration-200 ${
      transitionStage === 'exiting' ? 'opacity-0 translate-y-1' :
      transitionStage === 'entering' ? 'opacity-0 -translate-y-1' :
      'opacity-100 translate-y-0'
    }`}>
      {displayChildren}
    </div>
  );
}
```

### 7.2 Smooth Scroll con Offset

Mejorar el scroll-to-top en `MainLayout.jsx` para usar `scrollIntoView({ behavior: 'smooth' })` con un offset de 80px para compensar el Navbar sticky.

---

## FASE 8: Responsive — Breakpoints Clave

### 8.1 Mobile (< 640px)

| Elemento | Comportamiento |
|----------|---------------|
| TopBar | Barra condensada: ☎ teléfono + ✉ email (1 línea) |
| Navbar | Hamburger menu + CTA flotante inferior |
| Hero | Full-width, CTAs apilados verticalmente, KPIs en 2x2 |
| Product Cards | 1 columna, full-width |
| Catálogo Filtros | Drawer lateral derecho con backdrop |
| Product Detail | Sticky CTA bottom bar |
| Footer | 1 columna, secciones apiladas |
| Floating CTA | Barra completa en bottom |

### 8.2 Tablet (640px - 1024px)

| Elemento | Comportamiento |
|----------|---------------|
| TopBar | Barra completa con trust badges |
| Navbar | Items visibles, hamburger se mantiene para < 1024 |
| Hero | 2 columnas, KPIs en 4 columnas |
| Product Cards | 2 columnas |
| Catálogo Filtros | Sidebar colapsable |
| Footer | 2 columnas |

### 8.3 Desktop (> 1024px)

| Elemento | Comportamiento |
|----------|---------------|
| TopBar | Barra completa + trust badges |
| Navbar | Todos los items + dropdowns + CTA button |
| Hero | 2 columnas amplias, KPIs en 4 columnas |
| Product Cards | 3 columnas |
| Catálogo Filtros | Sidebar sticky izquierdo |
| Footer | 3 columnas + copyright |

---

## FASE 9: Rendimiento y SEO

### 9.1 Lazy Loading de Componentes Pesados

```jsx
// En App.jsx, lazy load de páginas pesadas
const HomePage = lazy(() => import('./pages/HomePage'));
const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const PaymentPage = lazy(() => import('./pages/PaymentPage'));
```

### 9.2 Imágenes Optimizadas

- Agregar `loading="lazy"` a todas las `<img>` en `SafeImage.jsx`
- Agregar `decoding="async"` para decodificación asíncrona
- WebP format para imágenes servidas desde Cloudinary (agregar `f_auto,q_auto` a las URLs)

### 9.3 Meta Tags para Conversión

En cada página principal, agregar `<title>` y `<meta description>` optimizados:
- **Home**: "AgroAncash — Productos Agrícolas Peruanos para el Mundo | B2B Export"
- **Catálogo**: "Catálogo de Productos — Aguacate, Arándano, Espárrago y más | AgroAncash"
- **Contacto**: "Contacto B2B — Solicite Cotización de Productos de Exportación | AgroAncash"

---

## Resumen de Archivos a Modificar/Crear

### Archivos Existentes a Modificar

| Archivo | Cambios Principales |
|---------|-------------------|
| `tailwind.config.js` | Agregar animaciones: slide-left, scale-in, slide-up-fade, shimmer |
| `client/src/index.css` | Agregar clases: .glass, .skeleton, .gradient-hero |
| `client/src/components/TopBar.jsx` | Trust bar minimalista con badges |
| `client/src/components/Navbar.jsx` | Simplificar a 4 items + CTA fijo |
| `client/src/components/Footer.jsx` | Rediseño a 3 columnas + barra certificaciones |
| `client/src/components/ProductCard.jsx` | Micro-interacciones mejoradas |
| `client/src/components/NewsCard.jsx` | Animación de entrada |
| `client/src/components/MarketTicker.jsx` | Ajustes menores de estilo |
| `client/src/components/SectionHeader.jsx` | Agregar variante con badge animado |
| `client/src/components/cart/CartDrawer.jsx` | Corregir animación slide-left |
| `client/src/pages/HomePage.jsx` | Re-diseño completo (reordenar + eliminar secciones + nuevos componentes) |
| `client/src/pages/CatalogPage.jsx` | Lazy loading + sticky filters mobile |
| `client/src/pages/ProductDetailPage.jsx` | Sticky CTA mobile + tabs animados + lightbox |
| `client/src/pages/LoginPage.jsx` | Brand header mobile + progressive disclosure |
| `client/src/pages/ContactPage.jsx` | Simplificar formulario + social proof |
| `client/src/pages/AboutPage.jsx` | Agregar AnimatedSection |
| `client/src/layouts/MainLayout.jsx` | PageTransition wrapper + scroll mejorado |
| `client/src/App.jsx` | Lazy loading de páginas |

### Archivos Nuevos a Crear

| Archivo | Propósito |
|---------|-----------|
| `client/src/hooks/useInView.js` | Hook de Intersection Observer |
| `client/src/components/AnimatedSection.jsx` | Wrapper de animación al scroll |
| `client/src/components/StaggerChildren.jsx` | Animación en cascada de hijos |
| `client/src/components/FloatingCTA.jsx` | Botón flotante de conversión |
| `client/src/components/PageTransition.jsx` | Transición entre páginas |
| `client/src/components/SocialProofBar.jsx` | Barra de certificaciones/logos |
| `client/src/components/AnimatedCounter.jsx` | Contador numérico animado |

---

## Orden de Implementación (Priorizado)

| Fase | Prioridad | Esfuerzo | Dependencias |
|------|-----------|----------|--------------|
| **Fase 0** — Infraestructura | 🔴 Alta | 2-3h | Ninguna |
| **Fase 1** — Layout Global | 🔴 Alta | 3-4h | Fase 0 |
| **Fase 2** — HomePage | 🔴 Alta | 6-8h | Fase 0 + 1 |
| **Fase 3** — Catálogo | 🟡 Media | 3-4h | Fase 0 |
| **Fase 4** — Product Detail | 🟡 Media | 3-4h | Fase 0 |
| **Fase 5** — Login/Register | 🟡 Media | 2-3h | Fase 0 |
| **Fase 6** — Conversion Components | 🟡 Media | 2-3h | Fase 0 |
| **Fase 7** — Page Transitions | 🟢 Baja | 1-2h | Fase 0 |
| **Fase 8** — Responsive Testing | 🟡 Media | 2-3h | Fases 1-6 |
| **Fase 9** — Performance/SEO | 🟢 Baja | 2-3h | Fases 1-6 |

**Tiempo total estimado**: 28-37 horas de desarrollo

**Recomendación**: Implementar en orden de fases, verificando visualmente cada cambio antes de continuar. La Fase 2 (HomePage) es la de mayor impacto y debe priorizarse después de la infraestructura base.
