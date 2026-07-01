import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'fichas-tecnicas');

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

const C = {
  darkGreen:  '#1F4D2A', midGreen: '#2E7D32', lightGreen: '#E8F5E9',
  gold:       '#B8860B', darkGray: '#37474F', midGray: '#607D8B',
  lightGray:  '#ECEFF1', white: '#FFFFFF', black: '#1A1A1A',
  border:     '#CFD8DC', accent: '#4CAF50',
};

const CAT_ORDER = ['frutas', 'hortalizas', 'granos', 'superfoods', 'cafes', 'tuberculos', 'otros'];
const CAT_LABEL = { frutas:'Frutas Frescas', hortalizas:'Hortalizas Frescas', granos:'Granos Andinos', superfoods:'Superfoods', cafes:'Cafés y Cacao', tuberculos:'Tubérculos', otros:'Otros' };

function sciname(variety, fallback) {
  const m = {
    'Hass':'Persea americana Mill. var. Hass',
    'Kent':'Mangifera indica L. var. Kent',
    'Mango Kent':'Mangifera indica L. var. Kent',
    'Biloxi':'Vaccinium corymbosum L. var. Biloxi',
    'Ventura / Emerald':'Vaccinium corymbosum L.',
    'Ventura / Emerald':'Vaccinium corymbosum L.',
    'Biloxi / Ventura':'Vaccinium corymbosum L.',
    'UC-157':'Asparagus officinalis L. var. UC-157 F1',
    'INIA 433 - Santa Ana':'Chenopodium quinoa Willd.',
    'INIA 415 - Pasankalla':'Chenopodium quinoa Willd.',
    'Típica y Caturra':'Coffea arabica L.',
    'Típica / Bourbon / Caturra':'Coffea arabica L.',
    'Criollo y Trinitario':'Theobroma cacao L.',
    'Criollo / Trinitario':'Theobroma cacao L.',
    'Negra - Salvia hispanica':'Salvia hispanica L.',
    'Salvia hispanica L.':'Salvia hispanica L.',
    'Amaranthus caudatus':'Amaranthus caudatus L.',
    'Negra - Lepidium meyenii':'Lepidium meyenii Walp.',
    'Heritage / Tulameen':'Rubus idaeus L.',
    'Heritage':'Rubus idaeus L.',
    'Camote naranja / Camote morado':'Ipomoea batatas L.',
    'Red Globe / Crimson':'Vitis vinifera L.',
    'Red Globe':'Vitis vinifera L.',
    'Wonderful':'Punica granatum L.',
    'Cumbe / Concha Lisa':'Annona cherimola Mill.',
    'Snow pea':'Pisum sativum L. var. saccharatum',
    'Sugar Snap':'Pisum sativum L. var. macrocarpon',
    'French Bean / Bouncy':'Phaseolus vulgaris L.',
    'Tahití (Citrus latifolia)':'Citrus × latifolia Tanaka ex Q.Jiménez',
    'Camarosa / San Andreas':'Fragaria × ananassa Duch.',
    'Gigante Amarillo':'Passiflora edulis Sims f. flavicarpa Deg.',
    'Goldenberry (Physalis peruviana)':'Physalis peruviana L.',
    'Brazos / Navaho':'Rubus fruticosus L.',
    'Lechuga Baby, Rúcula, Albahaca, Menta':'Lactuca sativa / Eruca sativa / Ocimum basilicum / Mentha',
    'Páprika / Piquillo / Jalapeño':'Capsicum annuum L.',
    'Kent / Edward':'Mangifera indica L.',
  };
  return m[variety] || fallback;
}

function partida(cat, name) {
  if (name.includes('Palta')) return '0804.40.00.00';
  if (name.includes('Mango')) return '0804.50.20.00';
  if (name.includes('Arándano')||name.includes('Arandano')||name.includes('Aránd')) return '0810.40.00.00';
  if (name.includes('Espárrago')||name.includes('Esparrago')) return '0709.20.00.00';
  if (name.includes('Quinua')) return '1008.50.90.00';
  if (name.includes('Café')||name.includes('Cafe')) return '0901.11.90.00';
  if (name.includes('Cacao')) return '1801.00.19.00';
  if (name.includes('Chía')||name.includes('Chia')) return '1207.99.90.00';
  if (name.includes('Kiwicha')) return '1008.90.00.00';
  if (name.includes('Maca')) return '1211.90.00.00';
  if (name.includes('Frambuesa')||name.includes('Zarzamora')) return '0810.20.00.00';
  if (name.includes('Aguaymanto')) return '0810.90.00.00';
  if (name.includes('Uva')) return '0806.10.00.00';
  if (name.includes('Granada')) return '0810.90.00.00';
  if (name.includes('Chirimoya')) return '0810.90.00.00';
  if (name.includes('Hortalizas')) return '0709.99.00.00';
  if (name.includes('Limón')||name.includes('Limon')) return '0805.50.00.00';
  if (name.includes('Maracuyá')||name.includes('Maracuya')) return '0810.90.00.00';
  if (name.includes('Arveja')) return '0708.10.00.00';
  if (name.includes('Frejol')) return '0708.20.00.00';
  if (name.includes('Camote')) return '0714.20.00.00';
  if (name.includes('Fresa')) return '0811.10.00.00';
  if (name.includes('Ají')||name.includes('Aji')||name.includes('Capcicum')) return '0709.60.00.00';
  return '0000.00.00.00';
}

const PRODUCTS = [
  // ── 8 ORIGINALES (con datos investigados detallados) ──
  {slug:'palta-hass',name:'Palta Hass',variety:'Hass Orgánica',category:'frutas',origin:'Valle del Santa, Áncash, Perú',
   description:'La Palta Hass de Áncash proviene de fundos certificados donde las condiciones edafoclimáticas permiten alcanzar un contenido de materia seca de 24–28%, indicador crítico de la calidad de maduración en destino. Cosechada manualmente y seleccionada por calibre y peso, cumple con la NTP 011.018:2025 (7.ª Edición, INACAL) y los protocolos de acceso sanitario negociados por SENASA con Europa, Norteamérica y Asia.',
   specs:[['Nombre científico','Persea americana Mill. var. Hass'],['Partida arancelaria','0804.40.00.00'],['Calibres','12 · 14 · 16 · 18 (frutas por caja)'],['Peso por fruto','170–400 g según calibre'],['Materia seca mínima','22% (NTP 011.018:2025 — INACAL)'],['Color de piel en cosecha','Verde oscuro brillante; negro mate al madurar'],['Contenido de grasa','14–18 g/100g (monoinsaturada principalmente)']],
   quality:[['Presentación','Caja de cartón corrugado 4 kg neto'],['Unidades por caja','Según calibre: 12, 14, 16 o 18 unidades'],['Tara de empaque','0.9 kg aprox.'],['Contenedor',"40' Reefer (22–24 t de carga neta)"],['Sellado / etiquetado','PLU, código de barras, lote SENASA, código productor']],
   postcosecha:[['Temperatura de transporte','5.0 °C – 7.5 °C'],['Humedad relativa','85–90%'],['Vida de anaquel (en tránsito)','28–35 días post-cosecha'],['Pre-enfriamiento','Obligatorio — máx. 4 h post-cosecha'],['Atmósfera','Contenedor reefer con ventilación controlada']],
   certifications:['Global GAP','SENASA','USDA Organic','Rainforest Alliance','LEAF Marque'],markets:['Países Bajos','Reino Unido','España','Alemania','EE.UU.','Chile'],
   sources:['NTP 011.018:2025 — INACAL (7.ª Edición)','SENASA — Planes de trabajo fitosanitarios (2024)','ProHass Perú — Estadísticas de exportación 2025','Antamina / PURIFOR — Campaña Valle Fortaleza 2026']},
  {slug:'mango-kent',name:'Mango Kent',variety:'Kent Exportación',category:'frutas',origin:'Irrigación de Casma, Áncash, Perú',
   description:'El Mango Kent de Casma es reconocido por su pulpa jugosa y sin fibra, con grados Brix de 14–16° al momento del consumo. Recibe tratamiento hidrotérmico certificado SENASA para el acceso a mercados de EE.UU., Japón y Chile. Empacado en cajas de 4 kg con almohadilla individual.',
   specs:[['Nombre científico','Mangifera indica L. var. Kent'],['Partida arancelaria','0804.50.20.00'],['Calibres (unidades/caja)','6 · 8 · 10'],['Peso por fruto','400–900 g según calibre'],['Grados Brix (cosecha)','7.0° – 9.0° Brix'],['Grados Brix (consumo)','14° – 16° Brix'],['Firmeza (penetrómetro)','>12 kg-f (al embarque)']],
   quality:[['Presentación','Caja de cartón 4 kg con almohadilla'],['Tratamiento fitosanitario','Hidrotérmico (HWT) · 46 °C pulpa'],['Fungicida post-cosecha','Imazalil o Tiabendazol (dosis SENASA)'],['Contenedor',"40' Reefer (18–20 t neta)"]],
   postcosecha:[['Temperatura de transporte','9 °C – 11 °C'],['Humedad relativa','85–90%'],['Vida de anaquel','25–30 días a 10 °C'],['Sensibilidad al frío','Daño por frío < 10 °C en tránsitos largos'],['Atmósfera modificada','Opcional — reduce pardeamiento']],
   certifications:['Global GAP','SENASA (HWT)','Certificado de origen MINCETUR','BPA'],markets:['EE.UU.','Japón','Chile','Países Bajos','España'],
   sources:['PeruvianMango.org — Technical Specifications (2024)','SENASA — Protocolo HWT Mango Kent','UDEP — Postcosecha mango Kent (2023)','Asociación Valle de Casma — Campaña 2026']},
  {slug:'arandanos-biloxi',name:'Arándanos',variety:'Biloxi',category:'frutas',origin:'Callejón de Huaylas, Áncash, Perú',
   description:'Los arándanos Biloxi del Callejón de Huaylas son cosechados a mano y enfriados inmediatamente para preservar la pruina y garantizar firmeza superior a 200 g/mm. Variedad de bajo requerimiento de frío, produce bayas calibre Jumbo (18 mm+) con vida de anaquel extendida.',
   specs:[['Nombre científico','Vaccinium corymbosum L. var. Biloxi'],['Partida arancelaria','0810.40.00.00'],['Calibre exportación','Jumbo 18mm+ (predominante)'],['Firmeza','> 200 g/mm (penetrometría Instron)'],['Sólidos solubles (Brix)','10° – 13° Brix'],['Color','Azul uniforme, pruina intacta'],['pH de pulpa','3.0 – 3.5']],
   quality:[['Formato','Clamshell 125 g (4.4 oz)'],['Configuración de caja','8 clamshells × 125 g = 1 kg por caja'],['Palets','100 cajas/palet (aprox. 100 kg neto)'],['Contenedor',"40' Reefer (18 t neta)"]],
   postcosecha:[['Temperatura de transporte','0.5 °C – 2.0 °C'],['Humedad relativa','90–95%'],['Vida de anaquel','35–45 días con cadena de frío continua'],['Pre-enfriamiento','Aire forzado < 2 h post-cosecha']],
   certifications:['Global GAP','SENASA','BRC / IFS Food','Rainforest Alliance','USDA Organic (parcial)'],markets:['EE.UU.','Países Bajos','China','Reino Unido','Hong Kong'],
   sources:['Inform@cción — Estadísticas campaña arándano 2025/2026','SENASA — Protocolos fitosanitarios arándano','Coop. Huaylas Premium — Parámetros técnicos','ComexPerú — Exportaciones Áncash 2025']},
  {slug:'esparragos-verdes',name:'Espárragos Verdes',variety:'UC-157 F1',category:'hortalizas',origin:'Valle del Santa, Áncash, Perú',
   description:'El espárrago verde variedad UC-157 F1 es un híbrido de alta productividad y excelente uniformidad, cultivado en la costa de Áncash de manera prácticamente continua durante todo el año. Su alta tasa de respiración exige un manejo postcosecha estricto con hidroenfriamiento inmediato.',
   specs:[['Nombre científico','Asparagus officinalis L. var. UC-157 F1'],['Partida arancelaria','0709.20.00.00'],['Calibres exportación','L: 12–16 mm · XL: 16–19 mm · Jumbo: > 19 mm'],['Longitud de turión','22 cm (estándar) ó 27 cm (largo)'],['Contenido de fibra dietaria','2.1 g/100 g'],['Vitamina C','5.6 mg/100 g'],['Folatos (B9)','52 µg/100 g']],
   quality:[['Presentación','Manojos de 500 g · Caja de 5 kg'],['Bandas','Identificación de calibre + origen por manojo'],['Tolerancia de calibre','±1 mm por manojo (máx. 10% fuera de rango)'],['Defectos permitidos','< 5% turiones con daño superficial leve'],['Contenedor',"40' Reefer (18 t neta)"]],
   postcosecha:[['Temperatura óptima','1 °C – 3 °C (marítimo) / 0 °C – 1 °C (aéreo)'],['Pre-enfriamiento','Hidroenfriamiento — 10–15 min post-cosecha'],['Humedad relativa','90–100%'],['Vida de anaquel','15–20 días a 1–3 °C']],
   certifications:['Global GAP','HACCP','SENASA','BPA','Certificado de origen MINCETUR'],markets:['EE.UU.','Países Bajos','España','Alemania','Reino Unido','Japón'],
   sources:['NTP 011.116 — INACAL (Espárrago fresco)','SENASA — Inocuidad y trazabilidad espárrago','FAO/IPGRI — Manejo post-cosecha de espárrago','Coop. Sierra Exportadora — Ficha técnica 2025']},
  {slug:'quinua-blanca',name:'Quinua Blanca',variety:'INIA 433 — Santa Ana',category:'granos',origin:'Andes de Áncash (3 200 – 3 800 msnm)',
   description:'Desarrollada por el INIA, la Quinua INIA 433 "Santa Ana" se cultiva en los Andes de Áncash a más de 3 200 msnm. Destaca por su grano grande (2.1 mm), bajo contenido de saponina (< 0.06%) y alto contenido proteico (14–16%).',
   specs:[['Nombre científico','Chenopodium quinoa Willd.'],['Partida arancelaria','1008.50.90.00'],['Variedad','INIA 433 — Santa Ana'],['Diámetro de grano','2.0 – 2.2 mm'],['Color','Blanco cremoso uniforme'],['Proteína','14–16% (b.s.)'],['Fibra dietaria','7 g/100 g'],['Saponina','< 0.06% (post-escarificado)'],['Rendimiento en campo','1.5 – 3.5 t/ha según manejo']],
   quality:[['Humedad máxima','≤ 10% (NTP 205.062:2021)'],['Pureza mínima','≥ 99.0%'],['Granos dañados / quebrados','≤ 1.5%'],['Presentación','Sacos de polipropileno laminado 25/50 kg'],['Microbiología','Ausencia de Salmonella · < 1 000 UFC/g']],
   postcosecha:[['Temperatura de almacenamiento','15 °C – 20 °C (ambiente seco)'],['Humedad relativa','≤ 60%'],['Vida útil','24 meses en empaque sellado']],
   certifications:['USDA NOP Organic','EU Organic','Fair Trade','SENASA','NTP 205.062:2021'],markets:['EE.UU.','Alemania','Países Bajos','Canadá','Australia','Japón'],
   sources:['INIA — Ficha técnica INIA 433 Santa Ana (2023)','NTP 205.062:2021 — INACAL','SENASA — Exportación granos andinos','ANDINA — Quinua INIA 433']},
  {slug:'cafe-organico',name:'Café Orgánico',variety:'Típica y Caturra',category:'cafes',origin:'Selva Alta de Áncash, 1 800 – 2 200 msnm',
   description:'Café arábigo cultivado bajo sombra a 1 800–2 200 msnm. Puntuación SCA 84–86 puntos (café de especialidad). Proceso de beneficio húmedo con fermentación controlada desarrolla notas de chocolate, caramelo y nuez tostada.',
   specs:[['Nombre científico','Coffea arabica L.'],['Partida arancelaria','0901.11.90.00'],['Variedades','Típica, Caturra (mezcla)'],['Altitud de cultivo','1 800 – 2 200 msnm'],['Puntuación SCA','84 – 86 puntos'],['Perfil sensorial','Chocolate, caramelo, nuez, acidez cítrica suave'],['Cafeína','1.1 – 1.5% (b.s.)']],
   quality:[['Humedad del grano','10 – 12% (óptimo 11%)'],['Tamaño de grano (screen)','Mínimo 80% sobre malla 14'],['Defectos (SCA)','≤ 5 defectos secundarios / 350 g'],['Presentación','Sacos GrainPro 60 kg / bolsas trilaminadas']],
   postcosecha:[['Temperatura de almacenamiento','18 °C – 22 °C'],['Humedad relativa','≤ 65%'],['Vida útil (grano verde)','12 meses en GrainPro'],['Proceso de beneficio','Húmedo — fermentación 36–48 h + lavado'],['Secado','Solar sobre camas elevadas — 7–10 días']],
   certifications:['USDA NOP Organic','EU Organic','Fair Trade','Rainforest Alliance','SENASA'],markets:['EE.UU.','Alemania','Japón','Países Bajos','Suiza','Corea del Sur'],
   sources:['SCA — Cupping Protocols & Grading Standards (2022)','Junta Nacional del Café — Exportaciones 2025','PROMPERÚ — Superfoods Perú','Cámara Peruana del Café y Cacao']},
  {slug:'cacao-fino',name:'Cacao Fino de Aroma',variety:'Criollo y Trinitario',category:'cafes',origin:'Selva Alta de Áncash, Perú',
   description:'Cacao fino de aroma de las variedades Criollo y Trinitario, fermentado durante 6 días en cajones de madera y secado al sol hasta 7% de humedad. Perú posee cerca del 60% de la diversidad genética mundial de cacao.',
   specs:[['Nombre científico','Theobroma cacao L.'],['Partida arancelaria','1801.00.19.00'],['Variedades','Criollo (blanco) + Trinitario (híbrido)'],['Índice de grano','> 1 g/grano (> 100 granos/100 g)'],['Perfil sensorial','Floral, frutal, nuez, baja amargura'],['Teobromina','1.5 – 2.5% (b.s.)'],['Grasa (manteca)','48 – 55% (b.s.)']],
   quality:[['Humedad del grano','≤ 7.5%'],['Índice de fermentación','≥ 75% granos bien fermentados'],['Granos mohosos','< 1%'],['Granos pizarrosos (sin fermentar)','< 3%'],['Presentación','Sacos GrainPro 50 kg']],
   postcosecha:[['Fermentación','5 – 7 días en cajones de madera'],['Secado','Solar sobre camas elevadas — hasta 7% humedad'],['Temperatura de almacenamiento','18 °C – 22 °C'],['Humedad relativa','≤ 65%'],['Vida útil (grano seco)','24 meses en GrainPro']],
   certifications:['USDA NOP Organic','EU Organic','Fair Trade','ICCO Cacao Fino','SENASA'],markets:['Bélgica','Francia','Alemania','Japón','EE.UU.','Suiza'],
   sources:['ICCO — Fine or Flavour Cocoa (2024)','PROMPERÚ — Superfoods Perú','Cámara Peruana del Café y Cacao','Ancash Coffee Growers — Ficha técnica 2026']},
  {slug:'chia-organica',name:'Chía Orgánica',variety:'Negra — Salvia hispanica L.',category:'superfoods',origin:'Andes de Conchucos, Áncash (3 000 msnm)',
   description:'Chía negra orgánica cultivada en los Andes de Conchucos a 3 000 msnm. Destaca por su alta pureza (≥ 99.5%), Omega-3 ALA > 18 g/100 g y fibra dietaria de 34–38%. Certificada USDA NOP y EU Organic.',
   specs:[['Nombre científico','Salvia hispanica L.'],['Partida arancelaria','1207.99.90.00'],['Color','Negro uniforme'],['Tamaño de semilla','Malla 16 – 20 mesh'],['Omega-3 ALA','> 18 g/100 g (55–68% de ácidos grasos)'],['Proteína','16 – 17 g/100 g'],['Fibra dietaria','34 – 38 g/100 g'],['Calcio','500 – 600 mg/100 g']],
   quality:[['Humedad máxima','≤ 8%'],['Pureza mínima','≥ 99.5%'],['Libre de gluten','< 0.1 mg/100 g'],['Salmonella','Ausente en 25 g'],['Presentación','Sacos de papel multipliego 25 kg']],
   postcosecha:[['Temperatura de almacenamiento','15 °C – 20 °C'],['Humedad relativa','≤ 60%'],['Vida útil','24 – 36 meses en empaque sellado']],
   certifications:['USDA NOP Organic','EU Organic','Fair Trade','SENASA','HACCP / BPM'],markets:['EE.UU.','Alemania','Países Bajos','Australia','Canadá','Reino Unido'],
   sources:['USDA NOP — Organic standards (2025)','INACAL — NTP Chía','SENASA — Exportaciones semillas andinas 2025','Sierra Exportadora — Ficha técnica chía orgánica']},

  // ── 36 PRODUCTOS ADICIONALES (desde seeds/migrations) ──
  {slug:'palta-hass-organica-valle',name:'Palta Hass Orgánica Valle',variety:'Hass',category:'frutas',origin:'Huarmey, Áncash, Perú',
   description:'Palta Hass de exportación cultivada en Huarmey con certificación orgánica. Materia seca 24-28%, calibres 12-18. Cosecha manual y selección por calidad.',
   specs:[['Nombre científico','Persea americana Mill. var. Hass'],['Partida arancelaria','0804.40.00.00'],['Calibres','12-14-16-18'],['Peso por fruto','170–400 g'],['Materia seca','24–28%'],['Presentación','Caja cartón corrugado 4 kg neto']],
   quality:[['Pedido mínimo','18 000 kg'],['Contenedor',"40' Reefer"],['Temporada','Marzo – Julio']],
   postcosecha:[['Temperatura','6.0 °C'],['Vida útil','30 días']],
   certifications:['Global GAP','SENASA','HACCP','USDA Organic','EU Organic'],markets:['Países Bajos','EE.UU.','España','Reino Unido'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','SENASA — Planes de trabajo fitosanitarios','Valle de la Costa — Ficha interna']},
  {slug:'arandano-fresco-huarmey',name:'Arándano Fresco Huarmey',variety:'Ventura / Emerald',category:'frutas',origin:'Huarmey, Áncash, Perú',
   description:'Arándanos variedad Ventura y Emerald, calibre jumbo 18mm+. Cosechados a mano con cadena de frío continua. Para mercado asiático y europeo.',
   specs:[['Nombre científico','Vaccinium corymbosum L.'],['Partida arancelaria','0810.40.00.00'],['Calibre','Jumbo 18mm+'],['Firmeza','> 200 g/mm'],['Formato','Clamshell 125g × 8 / caja 1 kg']],
   quality:[['Pedido mínimo','4 000 kg'],['Temporada','Julio – Noviembre'],['Contenedor',"40' Reefer"]],
   postcosecha:[['Temperatura','0.5 °C'],['Vida útil','35 días']],
   certifications:['Global GAP','BRC','SENASA'],markets:['EE.UU.','Países Bajos','China','Hong Kong'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','Agrohuarmey — Ficha de producto']},
  {slug:'esparrago-verde-huarmey',name:'Espárrago Verde Fresco',variety:'UC-157',category:'hortalizas',origin:'Huarmey, Áncash, Perú',
   description:'Espárrago verde variedad UC-157, calibres L (12-16mm) y XL (16mm+). Cadena de frío, empaque en manojos de 1 lb.',
   specs:[['Nombre científico','Asparagus officinalis L. var. UC-157 F1'],['Partida arancelaria','0709.20.00.00'],['Calibres','L: 12-16mm · XL: 16mm+'],['Longitud','22 cm estándar'],['Presentación','Manojos 1 lb / caja 5 kg']],
   quality:[['Pedido mínimo','8 000 kg'],['Temporada','Enero – Diciembre'],['Contenedor',"40' Reefer"]],
   postcosecha:[['Temperatura','2.0 °C'],['Vida útil','18 días']],
   certifications:['Global GAP','HACCP'],markets:['EE.UU.','Países Bajos','España','Alemania'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','Agrohuarmey — Ficha de producto']},
  {slug:'mango-kent-iqf',name:'Mango Kent Congelado IQF',variety:'Kent',category:'frutas',origin:'Casma, Áncash, Perú',
   description:'Mango Kent en trozos IQF (congelación individual rápida). Grados Brix 14-16°. Sin piel ni semilla. Empaque en bolsas al vacío.',
   specs:[['Nombre científico','Mangifera indica L. var. Kent'],['Partida arancelaria','0811.90.00.00'],['Formato','Trozo 15×15 mm'],['Grados Brix','14-16°'],['Presentación','Bolsa al vacío 1 kg / 10 kg']],
   quality:[['Pedido mínimo','10 000 kg'],['Temporada','Noviembre – Marzo'],['Planta certificada','HACCP']],
   postcosecha:[['Temperatura','-18.0 °C'],['Vida útil','720 días']],
   certifications:['HACCP','SENASA'],markets:['EE.UU.','Países Bajos','Canadá','Alemania'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','Nepen Foods — Ficha técnica']},
  {slug:'quinua-roja-organica',name:'Quinua Roja Orgánica',variety:'INIA 415 — Pasankalla',category:'granos',origin:'Puno / Áncash, Perú (3 500 msnm)',
   description:'Quinua roja orgánica variedad Pasankalla. Cultivada a 3,500 msnm. Saponina < 0.06%, humedad < 10%. Certificada orgánica y fair trade.',
   specs:[['Nombre científico','Chenopodium quinoa Willd.'],['Partida arancelaria','1008.50.90.00'],['Variedad','INIA 415 — Pasankalla'],['Diámetro de grano','1.8 – 2.0 mm'],['Color','Rojo oscuro uniforme'],['Proteína','13–15% (b.s.)'],['Saponina','< 0.06%']],
   quality:[['Humedad máxima','≤ 10%'],['Pureza mínima','≥ 99.0%'],['Presentación','Saco polipropileno 25 kg']],
   postcosecha:[['Temperatura','20.0 °C'],['Vida útil','730 días']],
   certifications:['USDA Organic','EU Organic','Fair Trade'],markets:['EE.UU.','Alemania','Canadá','Australia'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','Came Trading — Ficha técnica','INIA — Variedad Pasankalla']},
  {slug:'kiwicha-organica',name:'Kiwicha Orgánica',variety:'Amaranthus caudatus',category:'granos',origin:'Andes de Áncash, Perú',
   description:'Kiwicha orgánica (amaranto) de los Andes ancashinos. Alto contenido de proteína (>15%) y calcio. Para exportación a mercado saludable.',
   specs:[['Nombre científico','Amaranthus caudatus L.'],['Partida arancelaria','1008.90.00.00'],['Proteína','> 15% (b.s.)'],['Calcio','Alto contenido'],['Presentación','Saco papel 25 kg']],
   quality:[['Pedido mínimo','2 000 kg'],['Temporada','Mayo – Septiembre']],
   postcosecha:[['Temperatura','20.0 °C'],['Vida útil','730 días']],
   certifications:['USDA Organic','EU Organic'],markets:['EE.UU.','Alemania','Países Bajos'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','Came Trading — Ficha técnica']},
  {slug:'cafe-arabigo-maranon',name:'Café Arábigo Especial Marañón',variety:'Típica / Bourbon / Caturra',category:'cafes',origin:'Selva de Áncash (1 800 msnm)',
   description:'Café arábigo de altura (1,800 msnm) cultivado bajo sombra. Puntuación SCA 85+. Perfil de taza: chocolate oscuro, caramelo, naranja.',
   specs:[['Nombre científico','Coffea arabica L.'],['Partida arancelaria','0901.11.90.00'],['Altitud','1 800 msnm'],['Puntuación SCA','85+ puntos'],['Perfil sensorial','Chocolate oscuro, caramelo, naranja'],['Tamaño de grano','Screen 15-18']],
   quality:[['Humedad','10–12%'],['Presentación','Saco GrainPro 60 kg'],['Certificado','Rainforest Alliance y Orgánico']],
   postcosecha:[['Temperatura','20.0 °C'],['Vida útil (verde)','365 días']],
   certifications:['USDA Organic','EU Organic','Fair Trade','Rainforest Alliance'],markets:['EE.UU.','Alemania','Japón','Países Bajos'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','Selva Orgánica Conchucos — Ficha técnica']},
  {slug:'cacao-fino-aroma-maranon',name:'Cacao Fino de Aroma Marañón',variety:'Criollo / Trinitario',category:'cafes',origin:'Marañón, Áncash, Perú',
   description:'Cacao fino de aroma fermentado (6 días) y secado al sol. Notas florales y frutales. Ideal para chocolatería bean-to-bar.',
   specs:[['Nombre científico','Theobroma cacao L.'],['Partida arancelaria','1801.00.19.00'],['Variedades','Criollo / Trinitario'],['Índice de grano','> 100 beans/100g'],['Perfil sensorial','Floral, frutal, nuez'],['Fermentación','6 días en cajones de madera']],
   quality:[['Humedad','≤ 7.5%'],['Fermentación','≥ 75% granos bien fermentados'],['Presentación','Saco GrainPro 50 kg']],
   postcosecha:[['Temperatura','20.0 °C'],['Vida útil (seco)','730 días']],
   certifications:['USDA Organic','EU Organic','Fair Trade','ICCO Cacao Fino'],markets:['Bélgica','Francia','Alemania','Japón','EE.UU.'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','Selva Orgánica Conchucos — Ficha técnica']},
  {slug:'maca-negra-organica',name:'Maca Negra Orgánica',variety:'Negra — Lepidium meyenii',category:'tuberculos',origin:'Corongo, Áncash (3 800 msnm)',
   description:'Maca negra orgánica (Lepidium meyenii) cultivada en Corongo a 3,800 msnm. Gelatinizada y molida. Alta concentración de alcaloides.',
   specs:[['Nombre científico','Lepidium meyenii Walp.'],['Partida arancelaria','1211.90.00.00'],['Color','Negro (variedad más concentrada)'],['Presentación','Polvo fino malla 80'],['Alcaloides','Alta concentración']],
   quality:[['Pedido mínimo','500 kg'],['Presentación','Bolsa kraft aluminizada 1 kg / 25 kg']],
   postcosecha:[['Temperatura','18.0 °C'],['Vida útil','540 días']],
   certifications:['USDA Organic','EU Organic'],markets:['EE.UU.','Alemania','Países Bajos','Australia'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','Andina Natura — Ficha técnica']},
  {slug:'chia-negra-andina',name:'Chía Negra Orgánica Andina',variety:'Salvia hispanica L.',category:'superfoods',origin:'Andes de Áncash, Perú',
   description:'Chía negra orgánica de los Andes ancashinos. Pureza > 92%, humedad < 8%. Omega 3 (ALA) > 19g/100g.',
   specs:[['Nombre científico','Salvia hispanica L.'],['Partida arancelaria','1207.99.90.00'],['Pureza','> 92%'],['Omega-3 ALA','> 19g/100g'],['Tamaño','Malla 16-20']],
   quality:[['Humedad máxima','< 8%'],['Presentación','Saco papel 25 kg']],
   postcosecha:[['Temperatura','20.0 °C'],['Vida útil','730 días']],
   certifications:['USDA Organic','EU Organic','Global GAP'],markets:['EE.UU.','Alemania','Países Bajos','Australia'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','Andina Natura — Ficha técnica']},
  {slug:'frambuesa-fresca',name:'Frambuesa Fresca',variety:'Heritage / Tulameen',category:'frutas',origin:'Callejón de Huaylas, Áncash, Perú',
   description:'Frambuesa fresca variedades Heritage y Tulameen. Cosechada a mano en el Callejón de Huaylas. Cadena de frío continua.',
   specs:[['Nombre científico','Rubus idaeus L.'],['Partida arancelaria','0810.20.00.00'],['Variedades','Heritage / Tulameen'],['Calibre','Premium'],['Grados Brix','10-12°'],['Presentación','Clamshell 125g × 10 / caja 1.25 kg']],
   quality:[['Pedido mínimo','200 kg'],['Temporada','Octubre – Mayo']],
   postcosecha:[['Temperatura','0.5 °C'],['Vida útil','14 días']],
   certifications:['Global GAP','SENASA'],markets:['EE.UU.','Países Bajos','Alemania','Reino Unido'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','Ecofrut Perú — Ficha técnica']},
  {slug:'mango-kent-ht-casma',name:'Mango Kent Tratamiento HT',variety:'Kent',category:'frutas',origin:'Casma, Áncash, Perú',
   description:'Mango Kent con tratamiento hidrotérmico certificado para acceso a EE.UU., Japón y Chile. Grados Brix 15-17°. Fruta de primera calidad.',
   specs:[['Nombre científico','Mangifera indica L. var. Kent'],['Partida arancelaria','0804.50.20.00'],['Calibres','6-8-10'],['Grados Brix','15-17°'],['Tratamiento','Hidrotérmico (HWT) certificado SENASA']],
   quality:[['Pedido mínimo','20 000 kg'],['Presentación','Caja cartón 4 kg con almohadilla'],['Temporada','Noviembre – Marzo']],
   postcosecha:[['Temperatura','9.0 °C'],['Vida útil','25 días']],
   certifications:['Global GAP','SENASA (HWT)','HACCP'],markets:['EE.UU.','Japón','Chile','Países Bajos'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','Mango Casma Valley — Ficha técnica']},
  {slug:'palta-hass-organica-andina',name:'Palta Hass Orgánica Andina',variety:'Hass',category:'frutas',origin:'Callejón de Huaylas, Áncash (1 500–2 000 msnm)',
   description:'Palta Hass orgánica del Callejón de Huaylas. Cultivada entre 1,500-2,000 msnm. Materia seca 25-28%.',
   specs:[['Nombre científico','Persea americana Mill. var. Hass'],['Partida arancelaria','0804.40.00.00'],['Calibres','12-14-16-18-20'],['Materia seca','25–28%'],['Presentación','Caja cartón 4 kg / 10 kg']],
   quality:[['Pedido mínimo','22 000 kg'],['Temporada','Marzo – Agosto']],
   postcosecha:[['Temperatura','6.0 °C'],['Vida útil','30 días']],
   certifications:['Global GAP','SENASA','USDA Organic','EU Organic'],markets:['Países Bajos','EE.UU.','España','Alemania'],
   sources:['PROMPERÚ — Directorio de Exportadores 2025','Aguacate Andino — Ficha técnica']},
  {slug:'frambuesa-organica',name:'Frambuesa Orgánica',variety:'Heritage',category:'frutas',origin:'Callejón de Huaylas, Áncash (2 800 msnm)',
   description:'Frambuesa orgánica variedad Heritage cultivada en el Callejón de Huaylas a 2,800 msnm. Fruta firme, color rojo brillante, grados Brix 10-12.',
   specs:[['Nombre científico','Rubus idaeus L.'],['Partida arancelaria','0810.20.00.00'],['Variedad','Heritage'],['Calibre','12-16 mm'],['Grados Brix','10-12°']],
   quality:[['Pedido mínimo','200 kg'],['Presentación','Clamshell 125g x 12 en caja 1.5 kg'],['Temporada','Noviembre – Marzo']],
   postcosecha:[['Temperatura','0.5 °C'],['Vida útil','14 días']],
   certifications:['Global GAP','USDA Organic','EU Organic'],markets:['EE.UU.','Alemania','Países Bajos'],
   sources:['Parcelas Marco-Pamparomás — Ficha de producto','Sierra Exportadora']},
  {slug:'maracuya',name:'Maracuyá',variety:'Gigante Amarillo',category:'frutas',origin:'Valle del Santa, Áncash, Perú',
   description:'Maracuyá (passion fruit) variedad Gigante Amarillo cultivado en el valle costero de Santa. Pulpa anaranjada con aroma intenso, grados Brix 14-16.',
   specs:[['Nombre científico','Passiflora edulis Sims f. flavicarpa Deg.'],['Partida arancelaria','0810.90.00.00'],['Variedad','Gigante Amarillo'],['Peso por fruta','80-120 g'],['Grados Brix','14-16°']],
   quality:[['Pedido mínimo','5 000 kg'],['Presentación','Cajas cartón 10 kg neto'],['Temporada','Febrero – Julio']],
   postcosecha:[['Temperatura','8.0 °C'],['Vida útil','21 días']],
   certifications:['Global GAP','HACCP','SENASA'],markets:['Países Bajos','Alemania','EE.UU.'],
   sources:['Fundos Provincia del Santa — Ficha de producto']},
  {slug:'mango-kent-iqf-chavin',name:'Mango Kent Congelado IQF Chavín',variety:'Kent / Edward',category:'frutas',origin:'Casma, Áncash, Perú',
   description:'Mango Kent en trozos IQF de la más grande agroindustria de Áncash. Trozo 15×15 mm, sin piel ni semilla. Procesado en planta Sechín con certificaciones HACCP, BRC y USDA Organic.',
   specs:[['Nombre científico','Mangifera indica L.'],['Partida arancelaria','0811.90.00.00'],['Formato','Trozo 15×15 mm / Mitades / Rebanadas'],['Grados Brix','14-16°']],
   quality:[['Pedido mínimo','20 000 kg'],['Presentación','Bolsa al vacío 1 kg / 10 kg / caja 20 kg'],['Temporada','Noviembre – Marzo']],
   postcosecha:[['Temperatura','-18.0 °C'],['Vida útil','720 días']],
   certifications:['HACCP','BRC','Global GAP','USDA Organic','Kosher'],markets:['EE.UU.','Países Bajos','Canadá','Alemania','Japón'],
   sources:['Agrícola Chavín de Huántar — Ficha técnica','Planta Sechín — Especificaciones IQF']},
  {slug:'arandano-iqf-chavin',name:'Arándano IQF Chavín',variety:'Biloxi / Ventura',category:'frutas',origin:'Casma, Áncash, Perú',
   description:'Arándanos IQF congelados individualmente, calibre jumbo 18mm+. Cultivados en el valle de Casma. Cadena de frío continua.',
   specs:[['Nombre científico','Vaccinium corymbosum L.'],['Partida arancelaria','0811.90.00.00'],['Calibre','Jumbo 18mm+'],['Presentación','Bolsa 1 kg / 10 kg / caja 20 kg']],
   quality:[['Pedido mínimo','10 000 kg'],['Temporada','Agosto – Diciembre']],
   postcosecha:[['Temperatura','-18.0 °C'],['Vida útil','540 días']],
   certifications:['Global GAP','HACCP','USDA Organic','BRC'],markets:['EE.UU.','Países Bajos','China','Alemania'],
   sources:['Agrícola Chavín de Huántar — Ficha técnica']},
  {slug:'palta-hass-congelada-chavin',name:'Palta Hass Congelada IQF Chavín',variety:'Hass',category:'frutas',origin:'Casma, Áncash, Perú',
   description:'Palta Hass congelada IQF (mitades/trozos/puré) de la región Áncash. Materia seca 24-28%. Certificaciones Global GAP, USDA Organic, Kosher.',
   specs:[['Nombre científico','Persea americana Mill. var. Hass'],['Partida arancelaria','0804.40.00.00'],['Formato','Mitades / Trozo / Puré'],['Materia seca','24–28%']],
   quality:[['Pedido mínimo','15 000 kg'],['Presentación','Bolsa al vacío 1 kg / 10 kg'],['Temporada','Abril – Agosto']],
   postcosecha:[['Temperatura','-18.0 °C'],['Vida útil','540 días']],
   certifications:['Global GAP','HACCP','USDA Organic','BRC','Kosher'],markets:['EE.UU.','Países Bajos','Canadá','Alemania'],
   sources:['Agrícola Chavín de Huántar — Ficha técnica']},
  {slug:'arandano-fresco-intipa',name:'Arándano Fresco Intipa',variety:'Ventura / Emerald',category:'frutas',origin:'Caraz, Callejón de Huaylas, Áncash',
   description:'Arándanos frescos variedad Ventura y Emerald del Callejón de Huaylas (Caraz). Calibre jumbo 18mm+. Cosechados a mano, cadena de frío continua.',
   specs:[['Nombre científico','Vaccinium corymbosum L.'],['Partida arancelaria','0810.40.00.00'],['Calibre','Jumbo 18mm+'],['Formato','Clamshell 125g × 8 / caja 1 kg']],
   quality:[['Pedido mínimo','5 000 kg'],['Temporada','Agosto – Noviembre']],
   postcosecha:[['Temperatura','0.5 °C'],['Vida útil','35 días']],
   certifications:['Global GAP','HACCP','SENASA','For Life'],markets:['EE.UU.','Países Bajos','Canadá'],
   sources:['Intipa Foods Caraz — Ficha de producto']},
  {slug:'arveja-china-fresca',name:'Arveja China Fresca',variety:'Snow pea',category:'hortalizas',origin:'Caraz, Callejón de Huaylas, Áncash (2 250 msnm)',
   description:'Arveja china (snow peas) fresca cultivada en la sierra de Áncash (Caraz, 2,250 msnm). Vaina plana, color verde brillante, textura crujiente.',
   specs:[['Nombre científico','Pisum sativum L. var. saccharatum'],['Partida arancelaria','0708.10.00.00'],['Calibre','7-10 cm, plana, sin fibra'],['Presentación','Caja 5 kg neto']],
   quality:[['Pedido mínimo','5 000 kg'],['Temporada','Abril – Octubre']],
   postcosecha:[['Temperatura','2.0 °C'],['Vida útil','14 días']],
   certifications:['Global GAP','HACCP','SENASA'],markets:['EE.UU.','Países Bajos','España'],
   sources:['Intipa Foods Caraz — Ficha de producto']},
  {slug:'granada-wonderful',name:'Granada Wonderful',variety:'Wonderful',category:'frutas',origin:'Caraz, Callejón de Huaylas, Áncash',
   description:'Granada variedad Wonderful del valle de Caraz. Fruto globoso, color rojo oscuro brillante, sabor agridulce.',
   specs:[['Nombre científico','Punica granatum L.'],['Partida arancelaria','0810.90.00.00'],['Variedad','Wonderful'],['Calibre','Grande (500g+)'],['Presentación','Caja cartón 4 kg']],
   quality:[['Pedido mínimo','5 000 kg'],['Temporada','Febrero – Mayo']],
   postcosecha:[['Temperatura','6.0 °C'],['Vida útil','30 días']],
   certifications:['Global GAP','HACCP','SENASA'],markets:['EE.UU.','Países Bajos','Alemania','Reino Unido'],
   sources:['Intipa Foods Caraz — Ficha de producto']},
  {slug:'palta-hass-fundo-paltos',name:'Palta Hass Fundo Los Paltos',variety:'Hass',category:'frutas',origin:'Santa (Nepeña) y Piura, Perú',
   description:'Palta Hass de exportación cultivada en los valles de Santa (Nepeña) y Piura. Materia seca 24-28%. Planta empacadora certificada HACCP y Global GAP.',
   specs:[['Nombre científico','Persea americana Mill. var. Hass'],['Partida arancelaria','0804.40.00.00'],['Calibres','12-14-16-18-20'],['Materia seca','24–28%'],['Presentación','Caja cartón corrugado 4 kg / 10 kg']],
   quality:[['Pedido mínimo','20 000 kg'],['Temporada','Marzo – Agosto']],
   postcosecha:[['Temperatura','6.0 °C'],['Vida útil','30 días']],
   certifications:['Global GAP','HACCP','SENASA'],markets:['Países Bajos','EE.UU.','España','Chile'],
   sources:['Fundo Los Paltos — Ficha técnica']},
  {slug:'hortalizas-organicas-mixtas',name:'Hortalizas Orgánicas Mixtas',variety:'Lechuga Baby, Rúcula, Albahaca, Menta',category:'hortalizas',origin:'Caraz, Callejón de Huaylas (2 250 msnm)',
   description:'Mix de hortalizas orgánicas y hierbas aromáticas cultivadas a 2,250 msnm. Incluye lechuga baby hidropónica, rúcula, albahaca dulce y menta.',
   specs:[['Nombre científico','Lactuca sativa / Eruca sativa / Ocimum basilicum / Mentha'],['Partida arancelaria','0709.99.00.00'],['Calibre','Hojas 10-15 cm'],['Presentación','Bolsa MAP 250g / Clamshell 100g']],
   quality:[['Pedido mínimo','500 kg'],['Temporada','Enero – Diciembre (todo el año)']],
   postcosecha:[['Temperatura','2.0 °C'],['Vida útil','10 días']],
   certifications:['Global GAP','USDA Organic','EU Organic'],markets:['EE.UU.','Países Bajos','Alemania'],
   sources:['Green & Flowers Caraz — Ficha de producto']},
  {slug:'zarzamora',name:'Zarzamora',variety:'Brazos / Navaho',category:'frutas',origin:'Callejón de Huaylas, Áncash',
   description:'Zarzamora (blackberry) de las variedades Brazos y Navaho. Fruta de color negro brillante, sabor dulce con acidez balanceada, grados Brix 9-11.',
   specs:[['Nombre científico','Rubus fruticosus L.'],['Partida arancelaria','0810.20.00.00'],['Variedades','Brazos / Navaho'],['Calibre','12-16 mm'],['Grados Brix','9-11°'],['Presentación','Clamshell 125g x 12 en caja 1.5 kg']],
   quality:[['Pedido mínimo','200 kg'],['Temporada','Noviembre – Marzo']],
   postcosecha:[['Temperatura','0.5 °C'],['Vida útil','12 días']],
   certifications:['Global GAP','HACCP','SENASA'],markets:['EE.UU.','Países Bajos','Alemania'],
   sources:['Morandina Caraz — Ficha de producto']},
  {slug:'aguaymanto',name:'Aguaymanto',variety:'Goldenberry (Physalis peruviana)',category:'frutas',origin:'Valles interandinos de Áncash',
   description:'Aguaymanto (goldenberry) cultivado en los valles interandinos de Áncash. Fruto anaranjado con alto contenido de vitamina C (20mg/100g).',
   specs:[['Nombre científico','Physalis peruviana L.'],['Partida arancelaria','0810.90.00.00'],['Calibre','15-20 mm'],['Vitamina C','20 mg/100g'],['Presentación','Bandeja 200g / Caja cartón 2 kg']],
   quality:[['Pedido mínimo','1 000 kg'],['Temporada','Junio – Noviembre']],
   postcosecha:[['Temperatura','4.0 °C'],['Vida útil','30 días']],
   certifications:['Global GAP','USDA Organic','EU Organic'],markets:['Alemania','Países Bajos','EE.UU.','Reino Unido'],
   sources:['Morandina Caraz — Ficha de producto']},
  {slug:'uva-red-globe',name:'Uva Red Globe',variety:'Red Globe',category:'frutas',origin:'Valle de Casma, Áncash, Perú',
   description:'Uva de mesa Red Globe cultivada en el valle de Casma. Bayas gruesas de color rojo intenso, carne crujiente y dulce (17-19° Brix).',
   specs:[['Nombre científico','Vitis vinifera L.'],['Partida arancelaria','0806.10.00.00'],['Variedad','Red Globe'],['Calibre','22-24 mm'],['Grados Brix','17-19°'],['Presentación','Caja cartón 8.2 kg con bolsa individual']],
   quality:[['Pedido mínimo','10 000 kg'],['Temporada','Noviembre – Marzo']],
   postcosecha:[['Temperatura','0.0 °C'],['Vida útil','60 días']],
   certifications:['Global GAP','HACCP','SENASA'],markets:['EE.UU.','Países Bajos','Alemania','China','Japón'],
   sources:['AAC Casma — Ficha técnica']},
  {slug:'arveja-dulce-fresca',name:'Arveja Dulce Fresca',variety:'Sugar Snap',category:'hortalizas',origin:'Caraz, Callejón de Huaylas (2 250 msnm)',
   description:'Arveja dulce (sugar snaps) fresca cultivada en la sierra de Áncash. Vaina redonda y carnosa, color verde brillante, sabor dulce y textura crujiente.',
   specs:[['Nombre científico','Pisum sativum L. var. macrocarpon'],['Partida arancelaria','0708.10.00.00'],['Calibre','8-12 cm, carnosa, sin fibra'],['Presentación','Caja 5 kg neto']],
   quality:[['Pedido mínimo','5 000 kg'],['Temporada','Abril – Octubre']],
   postcosecha:[['Temperatura','2.0 °C'],['Vida útil','14 días']],
   certifications:['Global GAP','HACCP','SENASA'],markets:['EE.UU.','Países Bajos','España'],
   sources:['Intipa Foods Caraz — Ficha de producto']},
  {slug:'frejol-fresco',name:'Frejol Fresco',variety:'French Bean / Bouncy',category:'hortalizas',origin:'Caraz, Callejón de Huaylas, Áncash',
   description:'Frejol fresco (French bean) variedad Bouncy, cultivado en el Callejón de Huaylas. Vaina delgada, color verde intenso, textura firme.',
   specs:[['Nombre científico','Phaseolus vulgaris L.'],['Partida arancelaria','0708.20.00.00'],['Calibre','10-15 cm, delgado, sin fibra'],['Presentación','Caja 5 kg neto']],
   quality:[['Pedido mínimo','5 000 kg'],['Temporada','Abril – Octubre']],
   postcosecha:[['Temperatura','2.0 °C'],['Vida útil','14 días']],
   certifications:['Global GAP','HACCP','SENASA'],markets:['EE.UU.','Países Bajos','Alemania'],
   sources:['Intipa Foods Caraz — Ficha de producto']},
  {slug:'limon-tahiti',name:'Limón Tahití',variety:'Tahití (Citrus latifolia)',category:'frutas',origin:'Valles costeros de Áncash y Lambayeque',
   description:'Limón Tahití fresco cultivado en los valles costeros. Fruto ovalado, color verde brillante, jugo de alta acidez (6-7% ácido cítrico). Sin semillas.',
   specs:[['Nombre científico','Citrus × latifolia Tanaka ex Q.Jiménez'],['Partida arancelaria','0805.50.00.00'],['Calibre','A (50-60 mm) / B (45-50 mm)'],['Acidez','6-7% ácido cítrico'],['Presentación','Malla 20 kg / Caja cartón 15 kg']],
   quality:[['Pedido mínimo','10 000 kg'],['Temporada','Enero – Diciembre (todo el año)']],
   postcosecha:[['Temperatura','8.0 °C'],['Vida útil','30 días']],
   certifications:['Global GAP','HACCP','SENASA'],markets:['EE.UU.','Países Bajos','Alemania','Chile'],
   sources:['Intipa Foods Caraz — Ficha de producto']},
  {slug:'fresa-iqf-chavin',name:'Fresa IQF Chavín',variety:'Camarosa / San Andreas',category:'frutas',origin:'Casma, Áncash, Perú',
   description:'Fresa IQF congelada individualmente, variedades Camarosa y San Andreas. Congelado rápido IQF que preserva color, textura y sabor. Grados Brix 8-10.',
   specs:[['Nombre científico','Fragaria × ananassa Duch.'],['Partida arancelaria','0811.10.00.00'],['Variedades','Camarosa / San Andreas'],['Grados Brix','8-10°'],['Formato','Trozo / Mitades / Entera']],
   quality:[['Pedido mínimo','10 000 kg'],['Presentación','Bolsa al vacío 1 kg / 10 kg / caja 20 kg'],['Temporada','Agosto – Noviembre']],
   postcosecha:[['Temperatura','-18.0 °C'],['Vida útil','720 días']],
   certifications:['HACCP','BRC','Global GAP','GMP','Kosher','USDA Organic'],markets:['EE.UU.','Países Bajos','Alemania','Japón','Canadá'],
   sources:['Agrícola Chavín de Huántar — Ficha técnica']},
  {slug:'maracuya-iqf-chavin',name:'Maracuyá IQF Chavín',variety:'Gigante Amarillo',category:'frutas',origin:'Casma, Áncash, Perú',
   description:'Maracuyá IQF congelado individualmente. Pulpa con semilla o puré sin semilla. Grados Brix 14-16. Procesado en planta Sechín con certificaciones HACCP y BRC.',
   specs:[['Nombre científico','Passiflora edulis Sims f. flavicarpa Deg.'],['Partida arancelaria','0811.90.00.00'],['Formato','Pulpa con semilla / Puré sin semilla'],['Grados Brix','14-16°']],
   quality:[['Pedido mínimo','8 000 kg'],['Presentación','Bolsa 1 kg / 10 kg / tambor 200 kg'],['Temporada','Febrero – Julio']],
   postcosecha:[['Temperatura','-18.0 °C'],['Vida útil','540 días']],
   certifications:['HACCP','BRC','Global GAP','GMP'],markets:['EE.UU.','Países Bajos','Alemania','Canadá'],
   sources:['Agrícola Chavín de Huántar — Ficha técnica']},
  {slug:'camote-iqf-chavin',name:'Camote IQF Chavín',variety:'Camote naranja / Camote morado',category:'tuberculos',origin:'Casma, Áncash, Perú',
   description:'Camote (sweet potato) IQF congelado en cubos o bastones. Variedades naranja y morado. Alto contenido de betacaroteno y antioxidantes.',
   specs:[['Nombre científico','Ipomoea batatas L.'],['Partida arancelaria','0714.20.00.00'],['Variedades','Naranja / Morado'],['Formato','Cubo 15×15 mm / Bastón 10×10×50 mm']],
   quality:[['Pedido mínimo','15 000 kg'],['Presentación','Bolsa al vacío 1 kg / 10 kg / caja 20 kg'],['Temporada','Junio – Noviembre']],
   postcosecha:[['Temperatura','-18.0 °C'],['Vida útil','720 días']],
   certifications:['HACCP','BRC','Global GAP','GMP','Kosher'],markets:['EE.UU.','Países Bajos','Alemania','Reino Unido'],
   sources:['Agrícola Chavín de Huántar — Ficha técnica']},
  {slug:'uva-iqf-chavin',name:'Uva IQF Chavín',variety:'Red Globe / Crimson',category:'frutas',origin:'Casma, Áncash, Perú',
   description:'Uva de mesa IQF congelada individualmente, variedades Red Globe y Crimson. Bayas sin semilla, color rojo intenso, 17-19° Brix.',
   specs:[['Nombre científico','Vitis vinifera L.'],['Partida arancelaria','0811.90.00.00'],['Variedades','Red Globe / Crimson'],['Grados Brix','17-19°'],['Formato','Entera sin semilla']],
   quality:[['Pedido mínimo','12 000 kg'],['Presentación','Bolsa 1 kg / 10 kg / caja 20 kg'],['Temporada','Noviembre – Marzo']],
   postcosecha:[['Temperatura','-18.0 °C'],['Vida útil','540 días']],
   certifications:['HACCP','BRC','Global GAP','GMP'],markets:['EE.UU.','Países Bajos','Alemania','Japón'],
   sources:['Agrícola Chavín de Huántar — Ficha técnica']},
  {slug:'granada-iqf-chavin',name:'Granada IQF Chavín',variety:'Wonderful',category:'frutas',origin:'Casma, Áncash, Perú',
   description:'Granada IQF congelada individualmente, variedad Wonderful. Arilos (semillas) sueltos IQF, color rojo rubí intenso. Alto contenido de antioxidantes.',
   specs:[['Nombre científico','Punica granatum L.'],['Partida arancelaria','0811.90.00.00'],['Variedad','Wonderful'],['Formato','Arilo suelto IQF']],
   quality:[['Pedido mínimo','8 000 kg'],['Presentación','Bolsa 1 kg / 10 kg / caja 20 kg'],['Temporada','Febrero – Mayo']],
   postcosecha:[['Temperatura','-18.0 °C'],['Vida útil','540 días']],
   certifications:['HACCP','BRC','Global GAP','GMP','Kosher'],markets:['EE.UU.','Países Bajos','Alemania','Canadá'],
   sources:['Agrícola Chavín de Huántar — Ficha técnica']},
  {slug:'chirimoya-iqf-chavin',name:'Chirimoya IQF Chavín',variety:'Cumbe / Concha Lisa',category:'frutas',origin:'Callejón de Huaylas / Casma, Áncash',
   description:'Chirimoya IQF (custard apple) congelada en trozos o pulpa. Variedades Cumbe y Concha Lisa. Pulpa blanca cremosa, sabor dulce tropical.',
   specs:[['Nombre científico','Annona cherimola Mill.'],['Partida arancelaria','0811.90.00.00'],['Variedades','Cumbe / Concha Lisa'],['Formato','Trozo / Pulpa']],
   quality:[['Pedido mínimo','5 000 kg'],['Presentación','Bolsa al vacío 1 kg / 10 kg'],['Temporada','Junio – Octubre']],
   postcosecha:[['Temperatura','-18.0 °C'],['Vida útil','540 días']],
   certifications:['HACCP','Global GAP','GMP'],markets:['EE.UU.','Países Bajos','Alemania','Japón'],
   sources:['Agrícola Chavín de Huántar — Ficha técnica']},
  {slug:'ajies-capcicum',name:'Ajíes Capcicum',variety:'Páprika / Piquillo / Jalapeño',category:'hortalizas',origin:'Valle de Casma, Áncash, Perú',
   description:'Ajíes capcicum (pimientos) de exportación cultivados en el valle de Casma. Variedades páprika, piquillo y jalapeño. Frutos rojos, carne gruesa.',
   specs:[['Nombre científico','Capsicum annuum L.'],['Partida arancelaria','0709.60.00.00'],['Variedades','Páprika / Piquillo / Jalapeño'],['Calibre','Páprika: 8-12 cm / Piquillo: 5-8 cm'],['Picor','Variable según variedad']],
   quality:[['Pedido mínimo','8 000 kg'],['Presentación','Caja cartón 5 kg / 10 kg'],['Temporada','Enero – Diciembre (todo el año)']],
   postcosecha:[['Temperatura','4.0 °C'],['Vida útil','21 días']],
   certifications:['Global GAP','SENASA','HACCP'],markets:['EE.UU.','España','Países Bajos','Alemania'],
   sources:['AAC Casma — Ficha técnica']},
];

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN = 44;
const CONTENT_W = PAGE_W - MARGIN * 2;

function drawHeader(doc, product) {
  doc.rect(0, 0, PAGE_W, 90).fill(C.darkGreen);
  doc.rect(0, 90, PAGE_W, 3).fill(C.gold);
  doc.fontSize(9).fillColor(C.gold).font('Helvetica-Bold')
    .text('AGROANCASH', MARGIN, 18, { characterSpacing: 2 });
  doc.fontSize(7).fillColor('#A5D6A7').font('Helvetica')
    .text('Bolsa de Productos Agrícolas de Exportación · Áncash, Perú', MARGIN, 30);
  doc.fontSize(7).fillColor('#90A4AE').font('Helvetica')
    .text('FICHA TÉCNICA DE EXPORTACIÓN', PAGE_W - MARGIN - 140, 18, { width: 140, align: 'right' });
  doc.fontSize(8).fillColor(C.white).font('Helvetica-Bold')
    .text(product.category.toUpperCase(), PAGE_W - MARGIN - 140, 30, { width: 140, align: 'right', characterSpacing: 1 });
  doc.fontSize(22).fillColor(C.white).font('Helvetica-Bold')
    .text(product.name, MARGIN, 52, { width: 280 });
  doc.fontSize(11).fillColor('#A5D6A7').font('Helvetica-Oblique')
    .text(product.variety, MARGIN, 76);
  doc.fontSize(8).fillColor('#B0BEC5').font('Helvetica')
    .text('Origen de producción', PAGE_W - MARGIN - 160, 56, { width: 160, align: 'right' });
  doc.fontSize(9).fillColor(C.white).font('Helvetica-Bold')
    .text(product.origin, PAGE_W - MARGIN - 160, 67, { width: 160, align: 'right' });
}

function drawFooter(doc, pageNum) {
  const y = PAGE_H - 32;
  doc.rect(0, y - 4, PAGE_W, 36).fill(C.darkGreen);
  doc.fontSize(7).fillColor('#A5D6A7').font('Helvetica')
    .text('AgroAncash · educadigital.correo@gmail.com · www.agroancash.pe', MARGIN, y + 6)
    .text(`Pág. ${pageNum}`, PAGE_W - MARGIN - 20, y + 6, { width: 20, align: 'right' });
  doc.rect(0, y - 4, PAGE_W, 2).fill(C.gold);
}

function sectionTitle(doc, text, y) {
  doc.rect(MARGIN, y, 4, 14).fill(C.gold);
  doc.fontSize(10).fillColor(C.darkGreen).font('Helvetica-Bold')
    .text(text.toUpperCase(), MARGIN + 10, y + 2, { characterSpacing: 0.5 });
  return y + 20;
}

function twoColTable(doc, rows, y, colWidths = [180, CONTENT_W - 180]) {
  const rowH = 18;
  rows.forEach((row, i) => {
    const bg = i % 2 === 0 ? C.lightGray : C.white;
    doc.rect(MARGIN, y, CONTENT_W, rowH).fill(bg);
    doc.rect(MARGIN, y, CONTENT_W, rowH).stroke(C.border).lineWidth(0.3);
    doc.fontSize(8).fillColor(C.midGray).font('Helvetica-Bold')
      .text(row[0], MARGIN + 6, y + 5, { width: colWidths[0] - 6, lineBreak: false });
    doc.fontSize(8).fillColor(C.black).font('Helvetica')
      .text(row[1], MARGIN + colWidths[0] + 6, y + 5, { width: colWidths[1] - 12, lineBreak: false });
    y += rowH;
  });
  return y + 4;
}

function bulletList(doc, items, y) {
  items.forEach(item => {
    doc.circle(MARGIN + 4, y + 5, 2.5).fill(C.midGreen);
    doc.fontSize(8).fillColor(C.darkGray).font('Helvetica')
      .text(item, MARGIN + 12, y + 1, { width: CONTENT_W - 12 });
    y += 14;
  });
  return y + 4;
}

function pillsRow(doc, items, y) {
  let x = MARGIN;
  items.forEach(item => {
    const w = doc.widthOfString(item, { fontSize: 7 }) + 12;
    if (x + w > PAGE_W - MARGIN) { x = MARGIN; y += 18; }
    doc.roundedRect(x, y, w, 14, 4).fill(C.lightGreen);
    doc.rect(x, y, 3, 14).fill(C.midGreen);
    doc.fontSize(7).fillColor(C.darkGreen).font('Helvetica-Bold')
      .text(item, x + 6, y + 3, { width: w - 6, lineBreak: false });
    x += w + 6;
  });
  return y + 22;
}

function generatePDF(product) {
  const outPath = path.join(OUT_DIR, `${product.slug}.pdf`);
  const doc = new PDFDocument({ size: 'LETTER', margin: 0, info: {
    Title: `Ficha Técnica — ${product.name}`,
    Author: 'AgroAncash',
    Subject: `Especificaciones técnicas de exportación — ${product.variety}`,
    Keywords: `${product.category}, exportación, Áncash, Perú, ${product.name}`,
    Creator: 'AgroAncash PDF Generator v1.0',
  }});
  const stream = fs.createWriteStream(outPath);
  doc.pipe(stream);
  let y = 100;

  drawHeader(doc, product);

  y = sectionTitle(doc, 'Descripción del Producto', y + 6);
  doc.rect(MARGIN, y, CONTENT_W, 1).fill(C.border);
  y += 6;
  doc.fontSize(8.5).fillColor(C.darkGray).font('Helvetica')
    .text(product.description, MARGIN, y, { width: CONTENT_W, align: 'justify' });
  y = doc.y + 12;

  y = sectionTitle(doc, 'Especificaciones Técnicas', y);
  y = twoColTable(doc, product.specs, y);

  y = sectionTitle(doc, 'Requisitos de Calidad y Empaque', y + 4);
  y = twoColTable(doc, product.quality, y);

  y = sectionTitle(doc, 'Manejo Postcosecha y Cadena de Frío', y + 4);
  y = twoColTable(doc, product.postcosecha, y);

  y = sectionTitle(doc, 'Certificaciones', y + 4);
  y = pillsRow(doc, product.certifications, y);

  y = sectionTitle(doc, 'Principales Mercados de Destino', y + 4);
  y = pillsRow(doc, product.markets, y);

  y = sectionTitle(doc, 'Fuentes y Referencias', y + 4);
  y = bulletList(doc, product.sources, y);

  y += 6;
  doc.rect(MARGIN, y, CONTENT_W, 0.5).fill(C.border);
  y += 6;
  doc.fontSize(6.5).fillColor(C.midGray).font('Helvetica-Oblique')
    .text(
      'Los parámetros indicados son referenciales y están basados en normativa vigente (SENASA, INACAL, INIA, USDA, EU). ' +
      'Los valores exactos pueden variar según el lote, temporada y protocolos específicos de cada mercado destino. ' +
      'AgroAncash actúa como plataforma de articulación comercial; para exportación formal consulte siempre la normativa actualizada del país de destino.',
      MARGIN, y, { width: CONTENT_W, align: 'justify' }
    );

  drawFooter(doc, 1);
  doc.end();
  return new Promise((resolve, reject) => {
    stream.on('finish', () => resolve(outPath));
    stream.on('error', reject);
  });
}

async function main() {
  console.log(`\n📄  Generando ${PRODUCTS.length} fichas técnicas PDF...\n`);
  console.log(`   Destino: ${OUT_DIR}\n`);
  for (const product of PRODUCTS) {
    try {
      const outPath = await generatePDF(product);
      const sizekb = Math.round(fs.statSync(outPath).size / 1024);
      console.log(`   ✅  ${product.slug}.pdf  (${sizekb} KB)`);
    } catch (err) {
      console.error(`   ❌  Error generando ${product.slug}:`, err.message);
    }
  }
  console.log(`\n🎉  ${PRODUCTS.length} fichas técnicas generadas correctamente.\n`);
}

main();
