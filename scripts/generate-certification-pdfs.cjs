/*
 * Genera los PDFs de detalle de cada certificación en client/certifications.
 * Fuentes: GLOBALG.A.P., SENASA (gob.pe), USDA AMS / NOP, Reg. (UE) 2018/848,
 *          Fairtrade International / FLOCERT, Codex Alimentarius (HACCP), BRCGS Issue 9.
 * Ejecutar: node scripts/generate-certification-pdfs.cjs
 */
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

// Repositorio fuente (según requerimiento) y espejos servibles por Vite (public/).
const SRC_DIR = path.resolve(__dirname, '..', 'client', 'certifications');
const PUB_DIR = path.resolve(__dirname, '..', 'client', 'public', 'certifications');
const ADMIN_PUB_DIR = path.resolve(__dirname, '..', 'admin', 'public', 'certifications');
fs.mkdirSync(SRC_DIR, { recursive: true });
fs.mkdirSync(PUB_DIR, { recursive: true });
fs.mkdirSync(ADMIN_PUB_DIR, { recursive: true });

const DATE = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });

const GREEN = '#1F4D2A';
const SOFT = '#5b6b5e';
const INK = '#1f2937';

const certifications = [
  {
    slug: 'global-gap',
    name: 'Global GAP',
    kind: 'Estándar privado internacional de Buenas Prácticas Agrícolas (G.A.P.)',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'GLOBALG.A.P. es una de las certificaciones privadas de Buenas Prácticas Agrícolas (G.A.P.) más reconocidas a nivel mundial. Es administrada por FoodPLUS GmbH (Colonia, Alemania) y traduce los requisitos de los compradores en estándares de producción primaria para agricultura, acuicultura y floricultura.',
          'Su objetivo es asegurar una producción responsable, segura y trazable, cubriendo inocuidad de los alimentos, sostenibilidad ambiental, bienestar de los trabajadores y transparencia de la cadena de suministro.',
        ],
      },
      {
        title: 'Versión vigente',
        paragraphs: [
          'La edición actual es IFA v6 (Integrated Farm Assurance), disponible en las modalidades "Smart" (mercado local/emergente) y "GFS" (mercado global). Las versiones anteriores (v5.x) fueron descontinuadas y v6 es obligatoria desde el 1 de enero de 2025.',
          'Está reconocida por iniciativas internacionales como GFSI, GSSI y FSI, lo que la convierte en una certificación válida para el comercio global.',
        ],
      },
      {
        title: 'Entidad certificadora',
        paragraphs: [
          'La certificación es otorgada por Organismos de Certificación (CB) aprobados por GLOBALG.A.P., tras una auditoría de tercera parte. El estatus se verifica con el GLOBALG.A.P. ID (GGN).',
        ],
        bullets: [
          'Módulo GRASP: evaluación de prácticas sociales en la finca (salud, seguridad y bienestar de trabajadores).',
          'Módulo Chain of Custody (CoC): asegura la segregación y trazabilidad del producto certificado de la finca al estante.',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Cumplimiento del 100% de los "Major Musts" (obligatorios críticos).',
          'Cumplimiento mínimo del 95% de los "Minor Musts".',
          'Sistema de Gestión de Calidad (QMS) para grupos de productores.',
          'Trazabilidad, registros y procedimientos de segregación de producto certificado vs. no certificado.',
        ],
      },
      {
        title: 'Vigencia y auditoría',
        paragraphs: [
          'La certificación se renueva anualmente mediante auditoría. Los grupos de productores pueden certificarse bajo un esquema de grupo con QMS implementado.',
        ],
      },
      {
        title: 'Reconocimiento en mercados',
        paragraphs: [
          'Exigida por supermercados y retailers de Europa, Asia y Norteamérica. Es requisito frecuente en las listas de proveedores aprobados de grandes cadenas.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Habilita el acceso de palta, mango, uva, arándanos y cítricos de Áncash a compradores internacionales que exigen trazabilidad y buenas prácticas. El GGN permite usar la etiqueta GGN en el producto.',
        ],
      },
    ],
    sources: ['globalgap.org', 'NSF – GLOBALG.A.P. IFA v6 (2024)', 'GLOBALG.A.P. General Regulations v6.0 (abr. 2025)'],
  },
  {
    slug: 'senasa',
    name: 'SENASA',
    kind: 'Autoridad fitosanitaria oficial del Perú (Organismo Nacional de Protección Fitosanitaria)',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'El Servicio Nacional de Sanidad Agraria (SENASA) es la autoridad fitosanitaria del Perú, dependiente del MINAGRI, y actúa como la Organización Nacional de Protección Fitosanitaria (ONPF) ante la Convención Internacional de Protección Fitosanitaria (CIPF/FAO).',
          'Emite el Certificado Fitosanitario de Exportación, documento oficial obligatorio para exportar productos vegetales frescos o con procesamiento primario, plantas y artículos reglamentados.',
        ],
      },
      {
        title: 'Trámite y requisitos',
        paragraphs: [
          'El trámite se realiza de forma virtual a través de la Ventanilla Única de Comercio Exterior (VUCE), completando el formulario SNS 022, cumpliendo los requisitos fitosanitarios del país importador y coordinando la inspección.',
        ],
        bullets: [
          'Derecho de certificado: S/ 43.20.',
          'Inspección fitosanitaria: monto según carga (calculado por la plataforma).',
          'Recargo de S/ 72.00 si la inspección es en instalación no certificada.',
        ],
      },
      {
        title: 'Plazos',
        paragraphs: [
          'Si se aprueba la inspección, el certificado está disponible aproximadamente 7 días hábiles después de iniciada la solicitud, en la pestaña "Documentos resolutivos" de VUCE.',
        ],
      },
      {
        title: 'Alcance en agroexportación',
        paragraphs: [
          'Aplica a palta, mango, uvas de mesa, cítricos, granos andinos y cualquier producto vegetal de exportación. También certifica tratamientos (p. ej. frío) y reexportaciones.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Es el habilitador legal base para exportar: sin el Certificado Fitosanitario SENASA la carga no puede ingresar al país de destino. SENASA también publica los requisitos por país y producto (Consulta de Requisitos).',
        ],
      },
    ],
    sources: ['gob.pe/10093 – Certificado Fitosanitario de Exportación (SENASA)', 'senasa.gob.pe', 'servicios.senasa.gob.pe/consultaRequisitos'],
  },
  {
    slug: 'organico-usda',
    name: 'Orgánico (USDA)',
    kind: 'Estándar público de los Estados Unidos — National Organic Program (NOP)',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'El sello "USDA Organic" se rige por el National Organic Program (NOP) del Agricultural Marketing Service (USDA), codificado en 7 CFR Part 205. Establece las reglas de producción, manejo, etiquetado y cumplimiento de los productos orgánicos en EE. UU.',
        ],
      },
      {
        title: 'Fortalecimiento de la aplicación (SOE)',
        paragraphs: [
          'La regla "Strengthening Organic Enforcement" (SOE) entró en cumplimiento total el 19 de marzo de 2024. Reforzó la trazabilidad y el control de la cadena de suministro.',
        ],
        bullets: [
          'NOP Import Certificate: obligatorio y electrónico para todo envío orgánico que ingresa a EE. UU., emitido desde la Organic Integrity Database (OID) por el certificador del exportador, antes del envío.',
          'Importadores de orgánicos deben estar certificados por un certificador acreditado por USDA.',
          'Inspecciones no anunciadas a al menos el 5% de las operaciones certificadas y auditorías de balance de masa anuales.',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Certificador acreditado por USDA y Plan de Sistema Orgánico (OSP).',
          'Inspección anual en campo; cumplimiento de producción y manejo orgánico.',
          'Exención solo para ventas orgánicas < US$ 5,000/año (deben igual cumplir prácticas).',
        ],
      },
      {
        title: 'Vigencia y auditoría',
        paragraphs: [
          'Certificado de operación orgánica con revisión y renovación anual. Los certificados se generan desde la Organic Integrity Database.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Permite usar el sello USDA Organic y acceder al mercado estadounidense (p. ej. palta, mango, café, cacao orgánicos). El NOP Import Certificate debe solicitarse al certificador antes de exportar.',
        ],
      },
    ],
    sources: ['ams.usda.gov/rules-regulations/organic', 'Strengthening Organic Enforcement (SOE) – FAQ (USDA AMS)', '7 CFR Part 205 – National Organic Program'],
  },
  {
    slug: 'organico-eu',
    name: 'Orgánico (EU)',
    kind: 'Reglamento de la Unión Europea sobre producción ecológica',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'El estándar ecológico de la Unión Europea se rige por el Reglamento (UE) 2018/848, vigente desde 2022 y que reemplaza al Reglamento (CE) 834/2007. Establece los principios de producción ecológica, certificación, etiquetado y controles.',
        ],
      },
      {
        title: 'Certificación para países terceros',
        paragraphs: [
          'Los productos ecológicos importados a la UE deben ser verificados por una autoridad o un organismo de control reconocido por la Comisión Europea (Art. 46 del Reg. 2018/848), que emite el certificado de operador y el Certificate of Inspection por cada envío antes de salir del país de origen.',
        ],
      },
      {
        title: 'Etiquetado y logo',
        paragraphs: [
          'El logo ecológico de la UE es obligatorio en productos ecológicos envasados producidos en la UE y de uso voluntario para importados. Se exige trazabilidad e integridad de la cadena.',
        ],
      },
      {
        title: 'Perú y la UE',
        paragraphs: [
          'Perú cuenta con reconocimiento de equivalencia con la UE (Acuerdo de Asociación UE–Perú), lo que facilita la exportación de productos ecológicos peruanos al mercado europeo bajo las reglas de la UE.',
        ],
      },
      {
        title: 'Vigencia y auditoría',
        paragraphs: [
          'Certificación anual con controles documentales y físicos según evaluación de riesgo. Las actualizaciones reglamentarias se publican en EUR-Lex (p. ej. Reg. de Ejecución (UE) 2024/1748).',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Habilita la venta con la denominación "ecológico/organic" y el logo UE en Europa (p. ej. banano, cacao, café, granos andinos orgánicos de Áncash).',
        ],
      },
    ],
    sources: ['Regulation (EU) 2018/848 (EUR-Lex)', 'Implementing Reg. (EU) 2021/1378 / 2024/1748', 'eur-lex.europa.eu – Organic production and labelling'],
  },
  {
    slug: 'fair-trade',
    name: 'Fair Trade',
    kind: 'Certificación de comercio justo (Fairtrade International + FLOCERT)',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'Fairtrade es un sistema de comercio justo gestionado por Fairtrade International (normas) y FLOCERT (organismo de certificación independiente). Sus Estándares (Genéricos y de Producto) definen los requisitos que productores y comerciantes deben cumplir.',
        ],
      },
      {
        title: 'Esquemas de certificación',
        bullets: [
          'Small Producers Organizations (SPO): organizaciones de pequeños productores (≥66% pequeños productores, trazabilidad física).',
          'Hired Labour: fincas con trabajo asalariado.',
          'Traders: comerciantes con ciclo de 5 años.',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Precio Mínimo Fairtrade y Prima Fairtrade para inversión comunitaria.',
          'Trazabilidad física y separación de producto Fairtrade vs. convencional.',
          'Cumplimiento laboral, ambiental y de gobernanza de la organización.',
          'Aceptación de auditorías anunciadas y no anunciadas.',
        ],
      },
      {
        title: 'Vigencia y auditoría',
        paragraphs: [
          'Ciclo de certificación de 3 años para productores y 5 años para comerciantes, con auditorías iniciales y de seguimiento.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Mejora el precio percibido y destina la Prima a infraestructura y desarrollo comunitario. Fortalece cooperativas de café, cacao y frutas de Áncash frente a compradores éticos globales.',
        ],
      },
    ],
    sources: ['fairtrade.net/standards', 'flocert.net – Compliance Criteria & Assurance Manual', 'FLOCERT Public Compliance Criteria – SPO (ed. 2025)'],
  },
  {
    slug: 'haccp',
    name: 'HACCP',
    kind: 'Sistema de Análisis de Peligros y Puntos Críticos de Control (Codex Alimentarius)',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'HACCP (Hazard Analysis and Critical Control Points) es un sistema científico y sistemático para identificar, evaluar y controlar peligros (biológicos, químicos y físicos) a lo largo de la cadena de alimentos. Fue desarrollado por la Comisión del Codex Alimentarius (FAO/OMS).',
          'No es una "certificación" independiente: es la base de los sistemas de gestión de inocuidad y está integrado en estándares GFSI como BRCGS, SQF y FSSC 22000.',
        ],
      },
      {
        title: 'Los 7 principios',
        bullets: [
          '1. Realizar el análisis de peligros.',
          '2. Determinar los Puntos Críticos de Control (PCC).',
          '3. Establecer límites críticos.',
          '4. Establecer sistemas de monitoreo de los PCC.',
          '5. Establecer acciones correctivas.',
          '6. Establecer procedimientos de verificación.',
          '7. Establecer documentación y registros.',
        ],
      },
      {
        title: 'Aplicación (12 pasos)',
        paragraphs: [
          'La implementación sigue 12 pasos (equipo HACCP, descripción del producto, uso previsto, diagrama de flujo, confirmación en sitio, análisis de peligros, PCC, límites, monitoreo, acciones correctivas, verificación y documentación), sobre Buenas Prácticas de Higiene (GHP) previas.',
        ],
      },
      {
        title: 'Marco regulatorio',
        bullets: [
          'EE. UU.: 9 CFR Part 417 (carne/aves, USDA-FSIS); 21 CFR Part 120 (jugos) y 21 CFR Part 123 (mariscos, FDA).',
          'Global: base de ISO 22000 y de las certificaciones GFSI exigidas por retailers.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Es prerrequisito para exportar a mercados exigentes y para obtener certificaciones como BRCGS. Demuestra control preventivo de inocuidad en packing y procesamiento.',
        ],
      },
    ],
    sources: ['fao.org – HACCP Toolbox (Codex)', 'fda.gov – HACCP Principles & Application Guidelines', 'NACMCF / Codex Alimentarius Commission'],
  },
  {
    slug: 'brc',
    name: 'BRC',
    kind: 'BRCGS Global Standard Food Safety — Issue 9 (GFSI benchmarked)',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'BRCGS (Brand Reputation through Compliance Globally) Global Standard Food Safety es uno de los estándares de inocuidad alimentaria más adoptados: más de 22,000 sitios en 130+ países. Fue el primer estándar benchmarked por GFSI.',
          'La Issue 9 se publicó en agosto de 2022 y es de uso obligatorio para auditorías desde el 1 de febrero de 2023.',
        ],
      },
      {
        title: 'Estructura (9 secciones)',
        bullets: [
          '1. Compromiso de la alta dirección.',
          '2. Plan de inocuidad – HACCP.',
          '3. Sistema de gestión de inocuidad y calidad.',
          '4. Estándares del sitio.',
          '5. Control de producto.',
          '6. Control de proceso.',
          '7. Personal.',
          '8. Zonas de riesgo de producción.',
          '9. Requisitos para productos comercializados.',
        ],
      },
      {
        title: 'Grados y auditoría',
        paragraphs: [
          'Las auditorías se gradúan de AA (mayor) a D / Uncertified, sumando "+" si son no anunciadas. Incluye una auditoría no anunciada obligatoria al menos una vez cada 3 años, además de la opción blended (remota + sitio).',
        ],
      },
      {
        title: 'Vigencia',
        paragraphs: [
          'El certificado se otorga tras la auditoría de un organismo de certificación aprobado por BRCGS; la vigencia y el grado dependen de los resultados.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Aceptado por retailers globales; facilita el acceso a clientes exigentes de Europa, Asia y Norteamérica para productos procesados y empacados de Áncash.',
        ],
      },
    ],
    sources: ['brcgs.com/our-standards/food-safety', 'BRCGS Global Standard Food Safety Issue 9 (ago 2022)', 'goaudits.com – BRC Audit Grades (2026)'],
  },
  {
    slug: 'organico',
    name: 'Orgánico (resumen)',
    kind: 'Producción ecológica — estándares USDA (NOP) y Unión Europea (Reg. 2018/848)',
    sections: [
      {
        title: 'Visión general',
        paragraphs: [
          'Perú exporta productos ecológicos a ambos mercados. Este resumen cubre las dos certificaciones orgánicas principales exigidas: Estados Unidos (National Organic Program – NOP) y Unión Europea (Reglamento (UE) 2018/848). Para el detalle completo de cada mercado, consulta los PDFs "Orgánico (USDA)" y "Orgánico (EU)".',
        ],
      },
      {
        title: 'EE. UU. — USDA Organic (NOP)',
        paragraphs: [
          'Regido por el National Organic Program (7 CFR Part 205, USDA-AMS). Desde el 19 de marzo de 2024 rige la regla Strengthening Organic Enforcement (SOE): el NOP Import Certificate (electrónico, desde la Organic Integrity Database) es obligatorio para todo envío que ingresa a EE. UU., y los importadores deben estar certificados.',
        ],
      },
      {
        title: 'Unión Europea — Reg. (UE) 2018/848',
        paragraphs: [
          'Reglamento vigente desde 2022. Los productos importados deben verificarse por un organismo de control reconocido por la Comisión Europea, con Certificate of Inspection por envío. Perú cuenta con reconocimiento de equivalencia con la UE.',
        ],
      },
      {
        title: 'Requisitos comunes',
        bullets: [
          'Plan de manejo orgánico y separación estricta del producto convencional.',
          'Certificador acreditado y auditoría anual (inspección en campo).',
          'Trazabilidad y registros de balance de masa.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Habilita la venta como "orgánico" en EE. UU. y la UE (café, cacao, banano, granos andinos, frutas de Áncash). El NOP Import Certificate debe solicitarse al certificador antes de embarcar a EE. UU.',
        ],
      },
    ],
    sources: ['ams.usda.gov – National Organic Program', 'Strengthening Organic Enforcement (SOE)', 'Regulation (EU) 2018/848 (EUR-Lex)'],
  },
  {
    slug: 'campo-limpio',
    name: 'Campo Limpio',
    kind: 'Programa de gestión de envases vacíos de plaguicidas (responsabilidad extendida del productor).',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'Campo Limpio es una asociación civil sin fines de lucro (Campo Limpio Perú) que ejecuta a nivel nacional el programa de gestión integral y responsable de los envases vacíos de plaguicidas de uso agrícola. Promueve la capacitación y el uso seguro de agroquímicos y la disposición final de envases mediante triple lavado.',
        ],
        bullets: [
          'Cuenta con plantas de procesamiento en Trujillo e Ica y una red de Centros de Acopio a nivel nacional.',
          'Reconocida con el Premio Nacional Ambiental Antonio Brack Egg 2018 (categoría Perú Limpio).',
        ],
      },
      {
        title: 'Marco vigente',
        paragraphs: [
          'Se sustenta en la normativa ambiental peruana (Ley N° 28611, Ley General del Ambiente, y normas de gestión de residuos). No es una certificación de producto, sino un programa de cumplimiento y buenas prácticas articulado con Senasa, INIA y gremios.',
        ],
      },
      {
        title: 'Entidad responsable',
        paragraphs: [
          'Campo Limpio Perú, asociación impulsada por empresas formuladoras de agroquímicos (Bayer, Syngenta, BASF, Corteva, UPL, Yara, FMC) y articulada con el Senasa del MINAGRI.',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Triple lavado y perforación del envase.',
          'Entrega en Centro de Acopio Campo Limpio autorizado.',
          'Capacitación en uso seguro de agroquímicos (PQUA) y protección de la salud y el ambiente.',
        ],
      },
      {
        title: 'Vigencia y seguimiento',
        paragraphs: [
          'No tiene vigencia de certificado ni auditoría de tercera parte; es un programa de adhesión y cumplimiento continuo. La trazabilidad se da mediante los registros de recepción en los centros de acopio.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Demuestra manejo responsable de agroquímicos y protección de cuencas como la del Santa, reduciendo riesgos de contaminación y fortaleciendo el cumplimiento de normas de inocuidad y sellos de sostenibilidad exigidos por compradores internacionales.',
        ],
      },
    ],
    sources: ['Campo Limpio Perú – sitio oficial (campolimpio.org.pe)', 'Senasa MINAGRI – gestión de agroquímicos (senasa.gob.pe)', 'Agro Perú – Jornada Rumbo a una Certificación (agroperu.pe)'],
  },
  {
    slug: 'for-life',
    name: 'For Life',
    kind: 'Certificación de Responsabilidad Social Empresarial (Fair for Life, Suiza).',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'For Life es un programa de certificación de Responsabilidad Social Empresarial (RSE) gestionado por Fair for Life (Suiza). Reconoce a empresas y organizaciones que demuestran compromiso con la RSE, mejando condiciones sociales, reduciendo impacto ambiental y controlando su cadena de suministro.',
        ],
        bullets: [
          'Creado en 2016 al dividir el antiguo "Fair for Life Social and Fair Trade" en dos estándares: For Life (RSE) y Fair for Life (comercio justo).',
          'Aplicable a producción, procesamiento o comercio de productos naturales (agricultura, recolección silvestre, acuicultura, ganadería, apicultura) y artesanía.',
        ],
      },
      {
        title: 'Versión vigente',
        paragraphs: [
          'El For Life Standard entró en vigor en julio de 2017. La versión actual fue publicada el 1 de abril de 2026 (For Life Standard EN 2026-04-01). No exige certificación orgánica, pero la fomenta.',
        ],
      },
      {
        title: 'Entidad certificadora',
        paragraphs: [
          'Fair for Life (Fundación Bio-Foundation Suiza, operada por el Grupo Ecocert desde 2014). Los organismos acreditados incluyen a Ecocert y otros reconocidos por Fair for Life.',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Condiciones de trabajo dignas: prohibición de trabajo forzoso e infantil, libertad de asociación, no discriminación, salarios y jornadas justas.',
          'Salud y seguridad laboral y seguridad social.',
          'Prácticas ambientales: biodiversidad, clima, gestión de agroquímicos y transición ecológica.',
          'Desarrollo local y abastecimiento ético y trazable.',
        ],
      },
      {
        title: 'Vigencia y auditoría',
        paragraphs: [
          'Es una certificación de empresa (no de producto, salvo condiciones especiales). Requiere auditoría de tercera parte con seguimiento periódico; el cumplimiento se evalúa con criterios obligatorios (must) y de mejora continua.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Valida ante compradores europeos el cumplimiento social y ambiental, diferenciando productos (café, cacao, frutas) con un sello de comercio responsable que abre nichos de mercado de valor añadido.',
        ],
      },
    ],
    sources: ['Fair for Life – For Life label (fairforlife.org)', 'For Life Standard EN 2026-04-01 (fairforlife.org)', 'Ecocert – For Life CSR (ecocert.com)'],
  },
  {
    slug: 'gmp',
    name: 'BPM / GMP',
    kind: 'Buenas Prácticas de Manufactura (Good Manufacturing Practices) — base de la inocuidad.',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'Las Buenas Prácticas de Manufactura (BPM/GMP) son las medidas higiénicas y de saneamiento en la cadena de elaboración y procesamiento de alimentos. En el Perú, el SENASA las exige como base para la Autorización Sanitaria de establecimientos de procesamiento primario de alimentos agropecuarios.',
        ],
      },
      {
        title: 'Marco vigente',
        paragraphs: [
          'Se fundamenta en las guías del Codex Alimentarius (CAC/RCP 1-1969, Rev. 4-2003) y en la normativa peruana: D.S. N° 034-2008-AG y D.S. N° 004-2011-AG (Reglamento de Inocuidad Agroalimentaria), Art. 33°.',
        ],
      },
      {
        title: 'Autoridad',
        paragraphs: [
          'El Senasa (MINAGRI) otorga la Autorización Sanitaria de Establecimiento de Procesamiento Primario tras auditoría técnica. Las BPM se complementan con el sistema HACCP/APPCC y los POES.',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Manual de BPM según lineamientos Codex Alimentarius.',
          'Plan APPCC/HACCP.',
          'POES (Procedimientos Operativos Estandarizados de Saneamiento).',
          'Plan interno de rastreabilidad y control de plagas.',
        ],
      },
      {
        title: 'Vigencia y auditoría',
        paragraphs: [
          'La Autorización Sanitaria se obtiene tras inspección del SENASA; las plantas de tratamiento/empaque para exportación se certifican vía VUCE (trámite SNS-029, costo S/ 180, resolución aproximadamente a los 10 días de aprobada la inspección).',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Es un requisito habilitante para exportar: sin la certificación de planta de empaque/tratamiento ante SENASA, un productor de Áncash no puede enviar su carga al exterior. Garantiza inocuidad y facilita el cumplimiento de exigencias de EE. UU. y la UE.',
        ],
      },
    ],
    sources: ['Senasa – Autorización Sanitaria (senasa.gob.pe)', 'gob.pe – Certificación de plantas de tratamiento/empaque (gob.pe)', 'Codex Alimentarius – CAC/RCP 1-1969 Rev.4-2003 (fao.org)'],
  },
  {
    slug: 'grasp',
    name: 'GRASP',
    kind: 'GLOBALG.A.P. Risk Assessment on Social Practice — add-on social.',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'GRASP (Risk Assessment on Social Practice) es un add-on de GLOBALG.A.P. que evalúa las prácticas sociales responsables en el predio: voz de los trabajadores, derechos humanos y laborales, e protección de niños y jóvenes trabajadores.',
        ],
      },
      {
        title: 'Versión vigente',
        paragraphs: [
          'GRASP v2.0 (Sep22) es la versión vigente, válida desde el 1 de octubre de 2022 y de aplicación obligatoria desde el 1 de enero de 2024. Se combina con IFA v6 (Smart/GFS).',
        ],
        bullets: [
          'Documentos v2.0: General Rules, Principles & Criteria, Country Risk Classification y verificación de subcontratistas (julio 2024).',
          'Clasificación de países por riesgo laboral (WGI del Banco Mundial).',
        ],
      },
      {
        title: 'Entidad certificadora',
        paragraphs: [
          'Esquema de GLOBALG.A.P.; la auditoría la realizan organismos de certificación acreditados (Control Union, QIMA, SGS, TÜV) que aplican las reglas de GLOBALG.A.P.',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Aplica solo a productores con certificación IFA (o esquema equivalente) vigente.',
          '13 puntos de control: políticas de derechos humanos, representación de trabajadores, proceso de quejas, prohibición de trabajo forzoso/infantil.',
          'Requiere representante de trabajadores el día de la auditoría e entrevistas a trabajadores.',
        ],
      },
      {
        title: 'Vigencia y auditoría',
        paragraphs: [
          'Se audita junto con la certificación IFA base (anualmente). La evaluación combina revisión documental, inspección visual y entrevistas. No es un sello de producto independiente.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Exigido por grandes compradores europeos y de EE. UU. como complemento de GLOBALG.A.P. IFA. Demuestra bienestar laboral y reduce riesgos de rechazo en auditorías sociales de la cadena de suministro.',
        ],
      },
    ],
    sources: ['GLOBALG.A.P. – GRASP solution (globalgap.org)', 'GRASP General Rules v2.0 Sep22 (documents.globalgap.org)', 'Control Union – GRASP (controlunion.com)'],
  },
  {
    slug: 'huella-de-carbono',
    name: 'Huella de Carbono',
    kind: 'Medición y reconocimiento oficial de emisiones de GEI (ISO 14067 / GHG Protocol / MINAM).',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'La Huella de Carbono cuantifica las emisiones de gases de efecto invernadero (GEI) de una organización o de un producto. Para productos se usa ISO 14067; para organizaciones, ISO 14064-1 y GHG Protocol. El MINAM ofrece la plataforma "Huella de Carbono Perú" para medir y reconocer estos esfuerzos.',
        ],
      },
      {
        title: 'Marco vigente',
        paragraphs: [
          'ISO 14067:2018 es la norma vigente para Huella de Carbono de Producto. La herramienta estatal Huella de Carbono Perú se basa en ISO 14064-1 y GHG Protocol; su Guía fue aprobada por RM 237-2020-MINAM. La meta nacional es reducir 30% las emisiones al 2030 (Ley N° 30754).',
        ],
      },
      {
        title: 'Autoridad',
        paragraphs: [
          'El Ministerio del Ambiente (MINAM) opera la plataforma de reconocimiento con diplomas (hasta 4 estrellas: calcular, verificar, reducir, neutralizar). La certificación de producto bajo ISO 14067 la realizan entidades de verificación acreditadas (ISO 14065).',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Registro y declaración jurada en Huella de Carbono Perú (MINAM).',
          'Cálculo según ISO 14064-1 / GHG Protocol (organización) o ISO 14067 (producto).',
          'Verificación por entidad acreditada para sello/diploma.',
        ],
      },
      {
        title: 'Vigencia y seguimiento',
        paragraphs: [
          'El reconocimiento MINAM se otorga por etapas al completar cálculo, verificación, reducción y neutralización; requiere reporte y seguimiento periódico. La verificación de producto es anual o por ciclo del esquema.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Ante la exigencia de mercados de la UE (CBAM) y EE. UU. sobre contenido de carbono, medir y reducir la huella permite diferenciarse, cumplir requisitos de importadores y acceder a financiamiento verde y reconocimiento oficial del MINAM.',
        ],
      },
    ],
    sources: ['MINAM – Huella de Carbono Perú (huellacarbonoperu.minam.gob.pe)', 'ISO – ISO 14067:2018 (iso.org)', 'RM 237-2020-MINAM (sinia.minam.gob.pe)'],
  },
  {
    slug: 'kosher',
    name: 'Kosher',
    kind: 'Certificación religiosa judía (casherut/kashrut) — OU, OK Kosher, Star-K.',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'La certificación Kosher es el sello de aprobación de una agencia rabínica que verifica que ingredientes, instalación y proceso cumplen las leyes judías de alimentación (kashrut). Es exigida por consumidores judíos y, crecientemente, por compradores por sus altos estándares de trazabilidad e higiene.',
        ],
      },
      {
        title: 'Entidades certificadoras',
        paragraphs: [
          'Principales agencias mundiales: OU Kosher (Orthodox Union), OK Kosher Certification y Star-K Kosher Certification. Cada una emite su símbolo (OU, OK, Star-K) y es reconocida internacionalmente.',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Revisión de ingredientes y proveedores (todos kosher-certified).',
          'Inspección de planta y equipos por representante rabínico (RFR).',
          'Supervisión continua por un mashgiach (visitas anunciadas e inesperadas).',
          'Contrato que especifica ingredientes y estado (pareve, lácteo, cárnico).',
        ],
      },
      {
        title: 'Vigencia y auditoría',
        paragraphs: [
          'El proceso tarda en promedio unos tres meses. Se renueva anualmente mediante contrato; la supervisión es continua (el mashgiach visita la planta regularmente). Se emite una carta de certificación (LOC).',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Abre el mercado kosher en EE. UU. e Israel y amplía la base de compradores (también musulmanes y vegetarianos valoran el sello por su trazabilidad). Para frutas deshidratadas, jugos o snacks de Áncash es vía a góndolas premium sin modificar el producto.',
        ],
      },
    ],
    sources: ['OU Kosher – Get Certified (oukosher.org)', 'OK Kosher Certification (ok.org)', 'Star-K Kosher Certification (star-k.org)'],
  },
  {
    slug: 'leaf-marque',
    name: 'LEAF Marque',
    kind: 'Sistema de aseguramiento ambiental (Linking Environment And Farming, Reino Unido).',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'LEAF Marque es un sistema de aseguramiento ambiental de la organización británica LEAF que reconoce productos de fincas manejadas con criterios de sostenibilidad, basado en los 9 principios de Manejo Integrado de Finca (IFM).',
        ],
      },
      {
        title: 'Versión vigente',
        paragraphs: [
          'La versión vigente es la LEAF Marque Standard v16.1, en vigor desde el 1 de septiembre de 2023 hasta el 4 de mayo de 2026 (v17.0 sucede a esa fecha). Cobertura whole-farm (toda la finca).',
        ],
      },
      {
        title: 'Entidad certificadora',
        paragraphs: [
          'LEAF (Reino Unido). La certificación la realizan organismos acreditados ISO 17065 (NSF, TÜV NORD, Bioagricert).',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Cumplimiento total de los Puntos de Control Esenciales del estándar.',
          'Autoevaluación vía LEAF Sustainable Farming Review.',
          'Cumplimiento de leyes nacionales y tratados internacionales.',
          'Enfoque en resultados (outcome-based).',
        ],
      },
      {
        title: 'Vigencia y auditoría',
        paragraphs: [
          'Inspección anual realizada por el organismo de certificación (puede combinarse con GLOBALG.A.P. IFA). En la primera inspección las no conformidades se cierran en 3 meses; en siguientes, en 28 días.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Diferencia productos con un sello ambiental reconocido por retailers del Reino Unido y Europa, demostrando cuidado de suelos, agua y biodiversidad. Compatible con GLOBALG.A.P. y reduce costos de auditoría al combinarse.',
        ],
      },
    ],
    sources: ['LEAF – LEAF Marque Standard (leaf.eco)', 'NSF – LEAF Marque Certification (nsf.org)', 'TÜV NORD – LEAF Marque v16.1 (tuv-nord.com)'],
  },
  {
    slug: 'rainforest-alliance',
    name: 'Rainforest Alliance',
    kind: 'Certificación de sostenibilidad (Sustainable Agriculture Standard 2020).',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'El programa de certificación Rainforest Alliance surge de la fusión (2018) de Rainforest Alliance y UTZ. Su Sustainable Agriculture Standard evalúa impacto social, ambiental y económico en fincas y cadena de suministro, con enfoque en agricultura climáticamente inteligente.',
        ],
      },
      {
        title: 'Versión vigente',
        paragraphs: [
          'El "estándar 2020" corresponde a la versión 1.x del Sustainable Agriculture Standard. Las versiones v1.3 expiraron el 1 de octubre de 2025; la versión actualmente plenamente vigente es la v1.4 (obligatoria para auditorías desde el 1 de octubre de 2025).',
        ],
        bullets: [
          'v1.3 expiró 01/10/2025; v1.4 vigente plenamente desde 01/10/2025.',
          'Nuevos sellos RA desde septiembre 2020.',
        ],
      },
      {
        title: 'Entidad certificadora',
        paragraphs: [
          'Rainforest Alliance (organización sin fines de lucro, >70 países) gestiona el programa; las auditorías las realizan organismos de certificación autorizados en su plataforma RACP.',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Protección de bosques, biodiversidad y uso responsable del agua.',
          'Derechos laborales, salud/seguridad y prohibición de trabajo infantil/forzoso.',
          'Agricultura climáticamente inteligente y reducción de agroquímicos.',
          'Trazabilidad y gestión de cadena de suministro.',
        ],
      },
      {
        title: 'Vigencia y auditoría',
        paragraphs: [
          'El certificado de finca tiene vigencia anual con auditorías periódicas; los auditores usan el checklist en la plataforma RACP. Los proveedores mantienen conformidad continua y planes de mejora.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Exigido por compradores de café, cacao y banano; abre mercados europeos y norteamericanos con sello de sostenibilidad. Diversifica la cartera hacia compradores con compromisos ESG y mejora el acceso a primas y financiamiento.',
        ],
      },
    ],
    sources: ['Rainforest Alliance – 2020 Sustainable Agriculture Standard (knowledge.rainforest-alliance.org)', 'Rainforest Alliance – Phased Implementation v1.4 (knowledge.rainforest-alliance.org)', 'Rainforest Alliance – Press release (rainforest-alliance.org)'],
  },
  {
    slug: 'smeta',
    name: 'SMETA',
    kind: 'Sedex Members Ethical Trade Audit — metodología de auditoría social.',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'SMETA (Sedex Members Ethical Trade Audit) es la metodología de auditoría social más utilizada a nivel mundial. No es una certificación ni emite "pass/fail": evalúa las condiciones en sitio contra el ETI Base Code, los convenios de la OIT y la legislación local.',
        ],
      },
      {
        title: 'Versión vigente',
        paragraphs: [
          'La versión vigente es SMETA 7.0, publicada en junio de 2024 (Manual del Auditor y Workplace Requirements agosto 2024). Introduce desglose del ETI Base Code en "Workplace Requirements" y el hallazgo "Collaborative Action Required" (CAR).',
        ],
      },
      {
        title: 'Entidad',
        paragraphs: [
          'Sedex es dueña de la metodología pero no audita; las auditorías las realizan las Affiliate Audit Companies (AACs) aprobadas por Sedex, con auditores APSCA CSCA. La plataforma Sedex aloja los reportes.',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Pilar 1: Normas laborales (ETI Base Code).',
          'Pilar 2: Salud y seguridad.',
          'Pilar 3: Ambiente (emisiones, agua, residuos, energía, biodiversidad).',
          'Pilar 4: Ética de negocios (anticorrupción, derechos territoriales).',
          'Tipos: anunciada, semi-anunciada (ventana ≥3 semanas) o inesperada.',
        ],
      },
      {
        title: 'Vigencia y auditoría',
        paragraphs: [
          'La auditoría es puntual (2-3 días) y su reporte se carga a Sedex; no hay certificado con vigencia fija. Se espera seguimiento y plan de acción correctiva (CAPR). Varios compradores pueden compartir la misma auditoría.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'Permite demostrar condiciones laborales y ambientales a múltiples compradores con una sola auditoría compartible en Sedex, reduciendo costos y facilitando el cumplimiento de debida diligencia social exigida por importadores de Europa y EE. UU.',
        ],
      },
    ],
    sources: ['Sedex – SMETA 7.0 (sedex.com)', 'Sedex – The Complete SMETA Audit Guide (info.sedex.com)', 'DQS – SMETA 7.0 changes (dqsglobal.com)'],
  },
  {
    slug: 'spring',
    name: 'SPRING',
    kind: 'GLOBALG.A.P. Sustainable Program for Irrigation and Groundwater Use — add-on hídrico.',
    sections: [
      {
        title: '¿Qué es?',
        paragraphs: [
          'SPRING (Sustainable Program for Irrigation and Groundwater Use) es un add-on de nivel predio de GLOBALG.A.P. que promueve el manejo responsable y sostenible del agua en la producción vegetal. Desarrollado con Coop Switzerland y expertos de GLOBALG.A.P.; reconocido por WWF España.',
        ],
      },
      {
        title: 'Versión vigente',
        paragraphs: [
          'La versión vigente es SPRING v2, lanzada a fines de julio de 2023 (basada en GLOBALG.A.P. General Regulations v6). Afina el enfoque en evaluación de riesgos hídricos, cumplimiento legal, gestión y protección de fuentes.',
        ],
        bullets: [
          'Scheme ID 191; scope: Plants; aplicable en todos los países.',
          'Combinable con IFA v6 Smart/GFS.',
          'Reconocido en la "Basket of Water Standards" de SIFAV y por WWF España.',
        ],
      },
      {
        title: 'Entidad certificadora',
        paragraphs: [
          'Esquema de GLOBALG.A.P.; se audita por organismos de certificación acreditados (QIMA, TÜV AUSTRIA, CSQA, Letis) en combinación con la auditoría IFA.',
        ],
      },
      {
        title: 'Requisitos principales',
        bullets: [
          'Cumplimiento legal de fuentes y caudales de extracción.',
          'Monitoreo del consumo de agua y planes de gestión.',
          'Protección de fuentes y gestión de cuenca.',
          'Buenas prácticas de riego (ej. uso de tensiómetros).',
        ],
      },
      {
        title: 'Vigencia y auditoría',
        paragraphs: [
          'Se audita anualmente por un organismo de certificación acreditado, combinado con la auditoría IFA. La duración estimada del módulo SPRING es de 5 a 8 horas; el certificado tiene validez anual.',
        ],
      },
      {
        title: 'Beneficio para el productor de Áncash',
        paragraphs: [
          'En una región sensible a la gestión de cuencas (Santa, Casma), SPRING demuestra ante compradores europeos un manejo responsable del agua, reduce riesgos de cadena y se suma a GLOBALG.A.P. IFA en una sola auditoría, optimizando costos.',
        ],
      },
    ],
    sources: ['GLOBALG.A.P. – SPRING solution (globalgap.org)', 'GLOBALG.A.P. – SPRING General Regulations v2.0 (documents.globalgap.org)', 'QIMA – GLOBALG.A.P. SPRING (qima.com)'],
  },
];

function renderCert(cert) {
  const doc = new PDFDocument({ margin: 54, size: 'A4', bufferPages: true, info: { Title: `Certificación ${cert.name}`, Author: 'AgroAncash' } });
  const fileName = `${cert.slug}.pdf`;
  const srcPath = path.join(SRC_DIR, fileName);
  const pubPath = path.join(PUB_DIR, fileName);
  const adminPath = path.join(ADMIN_PUB_DIR, fileName);
  doc.pipe(fs.createWriteStream(srcPath));
  doc.pipe(fs.createWriteStream(pubPath));
  doc.pipe(fs.createWriteStream(adminPath));

  // Encabezado
  doc.rect(0, 0, doc.page.width, 86).fill(GREEN);
  doc.fillColor('#ffffff').fontSize(9).text('AGROANCASH · CATÁLOGO DE CERTIFICACIONES', 54, 24, { characterSpacing: 0.5 });
  doc.fontSize(20).font('Helvetica-Bold').text(cert.name, 54, 40);
  doc.moveDown(2.4);

  // Tipo
  doc.fillColor(SOFT).fontSize(10).font('Helvetica-Oblique').text(cert.kind, { paragraphGap: 10 });
  doc.font('Helvetica');

  cert.sections.forEach((sec) => {
    doc.fillColor(GREEN).fontSize(13).font('Helvetica-Bold').text(sec.title, { paragraphGap: 4 });
    doc.fillColor(INK).fontSize(10.5).font('Helvetica');
    (sec.paragraphs || []).forEach((p) => doc.text(p, { align: 'justify', paragraphGap: 6 }));
    if (sec.bullets && sec.bullets.length) {
      doc.list(sec.bullets, { indent: 16, bulletRadius: 1.6, paragraphGap: 3, text: { align: 'justify' } });
      doc.moveDown(0.4);
    }
  });

  // Fuentes
  doc.moveDown(0.6);
  doc.fillColor(GREEN).fontSize(11).font('Helvetica-Bold').text('Fuentes consultadas', { paragraphGap: 4 });
  doc.fillColor(SOFT).fontSize(8.5).font('Helvetica');
  doc.text(cert.sources.join('  ·  '), { paragraphGap: 2 });

  // Pie de página en dos pasadas: primero el contenido, luego se cuentan
  // las páginas y se numera "Página X de Y" en cada una (evita páginas extra).
  const range = doc.bufferedPageRange();
  const total = range.count;
  for (let i = range.start; i < range.start + total; i++) {
    doc.switchToPage(i);
    const fy = doc.page.height - 80; // dentro del margen inferior (evita paginación)
    doc.fillColor(SOFT).fontSize(7.5).font('Helvetica');
    doc.text('Documento informativo generado el ' + DATE + '. No sustituye la asesoría oficial de la entidad certificadora.', 54, fy, { width: 380, height: 24 });
    doc.text(`Página ${i + 1} de ${total}`, doc.page.width - 70, fy, { width: 50, align: 'right' });
  }

  doc.end();
  return new Promise((resolve) => doc.on('end', () => resolve(srcPath)));
}

(async () => {
  for (const cert of certifications) {
    const f = await renderCert(cert);
    console.log('Generado:', f);
  }
  console.log(`\n${certifications.length} PDFs en ${SRC_DIR} (espejo en ${PUB_DIR} y ${ADMIN_PUB_DIR})`);
})();
