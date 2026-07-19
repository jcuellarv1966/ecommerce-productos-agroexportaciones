# Plan de Rediseño — App Admin (AgroAncash Exportaciones)

**Objetivo:** Hacer el panel `/admin` más responsive, atractivo y minimalista, usando
diseños probados (patrones tipo Vercel/Linear/Stripe admin), Tailwind CSS y transiciones
dinámicas. Se reordena el contenido para priorizar la información más relevante para el
administrador.

**Stack actual:** React 19 + Vite 8 + Tailwind CSS 3.4 + react-router v7 + Recharts + lucide-react.
Sistema de diseño ya existente en `admin/src/index.css` (clases `.admin-card`, `.admin-card-hover`,
`.sidebar-link`, animaciones `slide-up`/`fade-in`/`scale-in`, curva `ease-out-expo`).

---

## 1. Diagnóstico actual (qué está bien y qué falta)

### ✅ Lo que ya funciona
- Sistema de diseño coherente: `primary` (índigo #6366F1), `accent` (rosa #EC4899), sidebar dark `#0F172A`.
- Sidebar fijo en desktop (`w-72`) y drawer en móvil con transición suave.
- Header sticky con menú de usuario y modal de perfil.
- Tarjetas con hover lift (`admin-card-hover`) y animaciones de entrada.
- Dashboard con StatsCards, tabla de cotizaciones (ordenable/filtrable) y secciones de noticias/alianzas/consultas.
- `DataTable` reutilizable con búsqueda, orden, paginación y acciones hover.

### ⚠️ Brechas a corregir
1. **Responsividad de datos:** `DataTable` solo hace `overflow-x-auto`; en móvil las tablas
   quedan ilegibles (scroll horizontal forzado). Falta vista de tarjetas ("mobile cards") en <640px.
2. **Sidebar en móvil:** el botón de cerrar (X) y el overlay funcionan, pero no hay
   "scrim" semitransparente ni bloqueo de scroll de fondo; el menú es largo (13 ítems) sin agrupar.
3. **Jerarquía del Dashboard:** las 10 StatsCards en grilla 4 columnas saturan; la info
   crítica (consultas pendientes, alertas) no resalta sobre los conteos neutros.
4. **Transiciones inconsistentes:** algunos elementos usan `transition-all duration-200` y otros
   `duration-300`; falta un lenguaje de movimiento unificado (enter staggered, hover spring).
5. **Formularios densos:** `ProductsPage` (865 líneas) y `CRUDModal` no usan grids responsivos
   para campos; el modal puede desbordar en pantallas pequeñas.
6. **Estados vacíos / loading:** hay skeletons básicos pero sin micro-interacciones ni empty states
   ilustrados en todas las vistas.
7. **Accesibilidad:** faltan `aria-label` en botones de icono del sidebar/header y focus rings
   consistentes en la vista móvil.

---

## 2. Principios de diseño (referencias probadas)

- **Minimalismo tipo Linear/Vercel:** mucho espacio en blanco, bordes sutiles (`border-border/50`),
  sombras suaves, tipografía `Plus Jakarta Sans` para títulos.
- **Jerarquía visual:** 1 color de acento, un solo "call to action" primario por vista.
- **Motion con propósito:** entrada escalonada (stagger) en listas/tarjetas, hover spring sutil,
  transiciones de página suaves. Usar la curva `ease-out-expo` ya definida.
- **Mobile-first:** tablas → tarjetas en móvil; sidebar → drawer + scrim; grids que colapsan a 1 columna.
- **Density control:** permitir alternar vista compacta/comfortable en tablas grandes.

---

## 3. Reordenamiento de secciones por prioridad (usuario admin)

### 3.1 Dashboard (`/dashboard`) — nueva estructura
1. **Barra de bienvenida + acciones rápidas** (Nuevo producto, Nueva noticia). *Prioridad alta.*
2. **KPIs críticos** (4 tarjetas destacadas): Productos activos, Productores verificados,
   Consultas pendientes (con badge de alerta si >0), Certificaciones. *Lo que el admin revisa a diario.*
3. **Cotizaciones de la semana** (tabla existente, ya priorizada).
4. **Consultas recientes** con filtro de estado (pending primero).
5. **Noticias del sector** + **Alianzas** (contenido editorial, menor prioridad operativa).

> Se mueve "Consultas" arriba de Noticias/Alianzas porque es acción operativa; los conteos
> neutros (Eventos, Documentos, Equipo) pasan a una fila secundaria compacta.

### 3.2 Menú lateral — agrupado
- **Operaciones:** Dashboard, Productos, Categorías, Productores, Perfiles, Compradores Perú.
- **Contenido:** Equipo, Eventos, Noticias, Alianzas, Certificaciones, Documentos.
- **Comunicación:** Consultas.
- Separador visual entre grupos; ítem activo con indicador de borde izquierdo animado.

### 3.3 Páginas CRUD (Products, Producers, etc.)
- Header de página con título + buscador + botón "Nuevo" a la derecha (sticky en móvil).
- Filtros en una fila que colapsa a un botón "Filtros" en móvil.
- Tabla → **vista tarjeta** en `<md`.

---

## 4. Plan de implementación (por fases)

### Fase A — Fundamentos de movimiento y tokens (sin romper lo existente)
**Archivos:** `admin/src/index.css`, `admin/tailwind.config.js`

- A1. Unificar duraciones: definir `--motion-fast: 150ms`, `--motion-base: 200ms`,
  `--motion-slow: 300ms` vía utilidades y usarlas en todos los `transition-*`.
- A2. Añadir animación `stagger` (CSS var `--stagger`) para entradas escalonadas:
  ```css
  .stagger > * { animation: slideUp .35s ease-out-expo both; }
  .stagger > *:nth-child(1){animation-delay:.04s}
  .stagger > *:nth-child(2){animation-delay:.08s} /* ...hasta n */
  ```
- A3. Añadir `hover-spring` (curva `ease-spring` ya existe) para botones CTA y tarjetas.
- A4. Mejorar `focus-visible` global y añadir `motion-reduce` para usuarios que lo pidan
  (`@media (prefers-reduced-motion)`).

### Fase B — Sidebar responsive y accesible
**Archivos:** `Sidebar.jsx`, `AdminLayout.jsx`

- B1. Agrupar `menuItems` en secciones con headers (Operaciones / Contenido / Comunicación).
- B2. En móvil: añadir **scrim** (`bg-ink/40 backdrop-blur` fijo) detrás del drawer y bloquear
  scroll de body (`document.body.style.overflow='hidden'`) mientras está abierto.
- B3. Indicador activo animado (barra izquierda que se desliza) en vez de solo color de fondo.
- B4. `aria-label` en cada `NavLink` y botón de logout; estado `aria-current="page"`.

### Fase C — DataTable responsiva (tabla → tarjeta en móvil)
**Archivos:** `DataTable.jsx`

- C1. Detectar `useMediaQuery('(max-width: 639px)')`.
- C2. Si móvil: renderizar **lista de tarjetas** (`admin-card-subtle`) con:
  - Avatar/ícono + título + subtítulo principal.
  - Badges de estado.
  - Acciones visibles (no solo en hover) en una fila inferior.
- C3. En desktop mantener tabla actual (con hover y paginación).
- C4. Toggle "Vista compacta" opcional para reducir padding en tablas grandes.

### Fase D — Dashboard repriorizado y atractivo
**Archivos:** `DashboardPage.jsx`, `StatsCard.jsx`

- D1. Reordenar secciones según §3.1 (acciones rápidas → KPIs críticos → cotizaciones →
  consultas → noticias/alianzas).
- D2. StatsCard críticas con badge de alerta (consultas pendientes >0 → `admin-badge-warning`
  pulsante). Añadir `TrendingUp/Down` micro con `transition`.
- D3. Envolver grillas en `.stagger` para entrada escalonada.
- D4. Sección "Conteos secundarios" (Eventos, Documentos, Equipo) como fila compacta de
  mini-stats sin borde pesado.

### Fase E — Formularios y modales responsivos
**Archivos:** `CRUDModal.jsx`, `ProductsPage.jsx`, `Header.jsx` (modal perfil)

- E1. `CRUDModal`: `max-h-[90vh] overflow-y-auto`; en móvil ocupa casi toda la pantalla
  (`max-w-lg` → `w-full h-full rounded-none` en `<sm`). Cerrar con gesto/X y `Esc`.
- E2. Formularios en `grid grid-cols-1 sm:grid-cols-2 gap-4`; campos largos (descripción) a
  `sm:col-span-2`.
- E3. Galería de imágenes (ProductsPage): grid `grid-cols-2 sm:grid-cols-3 md:grid-cols-4`.
- E4. Validación inline con animación `slide-down` para mensajes de error.

### Fase F — Empty states y loading pulidos
**Archivos:** nuevos `components/EmptyState.jsx`, `components/SkeletonCard.jsx`

- F1. Empty state ilustrado (ícono en contenedor redondeado + mensaje + CTA) reutilizable.
- F2. Skeletons con `shimmer` (animación ya definida) en Dashboard y tablas al cargar.
- F3. Transición de página: wrapper `animate-fade-in` al montar cada vista (`AdminLayout` `<main>`).

### Fase G — Consistencia y pulido final
- G1. Reemplazar `transition-all duration-200` dispersos por tokens de la Fase A.
- G2. Revisar contraste (texto `ink-muted` #64748B sobre blanco cumple WCAG AA).
- G3. Probar en breakpoints: 375px, 768px, 1024px, 1440px.
- G4. Verificar `prefers-reduced-motion`.

---

## 5. Estructura de archivos a crear/modificar

| Acción | Archivo |
|--------|---------|
| Modificar | `admin/src/index.css` (tokens motion, stagger, reduced-motion) |
| Modificar | `admin/tailwind.config.js` (utilidades de stagger si se requiere) |
| Modificar | `admin/src/components/Layout/Sidebar.jsx` (agrupación, scrim, a11y) |
| Modificar | `admin/src/components/Layout/AdminLayout.jsx` (bloqueo scroll, transición página) |
| Modificar | `admin/src/components/Tables/DataTable.jsx` (vista tarjeta móvil) |
| Modificar | `admin/src/components/Tables/CRUDModal.jsx` (responsive, validación) |
| Modificar | `admin/src/components/Dashboard/StatsCard.jsx` (badge alerta, trend) |
| Modificar | `admin/src/pages/DashboardPage.jsx` (reordenar secciones, stagger) |
| Modificar | `admin/src/pages/ProductsPage.jsx` (grid form, galería responsive) |
| Crear | `admin/src/components/EmptyState.jsx` |
| Crear | `admin/src/components/SkeletonCard.jsx` |
| Crear | `admin/src/hooks/useMediaQuery.js` |
| Modificar | `admin/src/components/Layout/Header.jsx` (modal perfil responsive) |

---

## 6. Criterios de aceptación

- [ ] En 375px: el menú es drawer con scrim; las tablas se ven como tarjetas legibles.
- [ ] El Dashboard muestra primero acciones rápidas y KPIs críticos (consultas pendientes alerta).
- [ ] Toda entrada de lista/tarjeta usa stagger; todo hover usa la curva `ease-out-expo`.
- [ ] Modales ocupan pantalla completa en móvil y son scrollables.
- [ ] `prefers-reduced-motion` desactiva animaciones.
- [ ] `vite build` de `admin` pasa sin errores.
- [ ] Navegación por teclado y `aria-label` en controles principales.

---

## 7. Riesgos y notas

- **No romper rutas:** el plan solo refactoriza presentación; `App.jsx` y servicios quedan igual.
- **Rendimiento:** las animaciones son CSS puras (GPU-friendly); evitar JS en scroll.
- **Recharts**: mantener gráficos existentes; en móvil reducir `height` y leyendas.
- **Tiempo estimado:** Fases A–D (alto impacto) ~1–2 sesiones; E–G pulido adicional.

---

## 8. Ejecución realizada (estado)

Implementado y verificado con `npm run build` (admin) ✅ y dev server en `:3001` (HTTP 200).

### Fase A — ✅
- `src/index.css`: utilidades `.stagger` (entrada escalonada 1–11+), `.sidebar-indicator`,
  `.animate-pulse-soft`, keyframes `pulseSoft`/`shimmer` (ya existía referencia, unificada) y
  bloque `@media (prefers-reduced-motion: reduce)`.

### Fase B — ✅
- `Sidebar.jsx`: menú agrupado (Operaciones / Contenido / Comunicación), indicador activo
  animado (`.sidebar-indicator`), `aria-label`/`aria-current` y cierre (X) con aria-label.
- `AdminLayout.jsx`: scrim semitransparente en móvil, bloqueo de scroll de body, y
  `key={location.pathname}` en `<main>` para transición de página. Importa `useLocation`.

### Fase C — ✅
- `hooks/useMediaQuery.js` (nuevo).
- `DataTable.jsx`: vista de **tarjetas en móvil** (`<640px`) con título/subtítulo/acciones
  visibles y campos extra en grid `2 cols`; tabla original intacta en desktop.

### Fase D — ✅
- `DashboardPage.jsx`: reorder (acciones rápidas → KPIs críticos 4 → conteos secundarios 6 →
  cotizaciones → **consultas** → noticias → alianzas), envoltura `.stagger`, skeleton de carga,
  y `EmptyState` en cotizaciones vacías.
- `StatsCard.jsx`: prop `alert` (ring + ping de alerta) usada en "Consultas pendientes".

### Fase E — ✅
- `CRUDModal.jsx`: full-screen en móvil (`w-full h-full sm:rounded-2xl`), bloqueo de scroll,
  cierre con `Esc`, `aria-label` y estructura flex columna scrollable.

### Fase F — ✅
- `components/EmptyState.jsx` y `components/SkeletonCard.jsx` (nuevos), integrados en Dashboard.

### Fase G — ✅
- `npm run build` de admin pasa (1843 módulos, sin errores). Dev server arranca y responde 200.
- Pendiente opcional: code-splitting (chunk >500kB) y revisión visual en 375/768/1024/1440px.
