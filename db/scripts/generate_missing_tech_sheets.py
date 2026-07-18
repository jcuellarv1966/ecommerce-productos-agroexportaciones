#!/usr/bin/env python3
"""Genera las fichas técnicas faltantes en client/public/fichas-tecnicas/"""
import os

from reportlab.lib.pagesizes import letter
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

OUT = "client/public/fichas-tecnicas"
os.makedirs(OUT, exist_ok=True)

PRIMARY = colors.HexColor("#1F4D2A")
SECONDARY = colors.HexColor("#C2643F")
CREAM = colors.HexColor("#FAF8F3")
INK = colors.HexColor("#0F1411")

styles = getSampleStyleSheet()
styles.add(ParagraphStyle("Brand", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=10, textColor=PRIMARY, spaceAfter=0))
styles.add(ParagraphStyle("SubBrand", parent=styles["Normal"], fontName="Helvetica", fontSize=7.5, textColor=colors.HexColor("#555555"), spaceAfter=4))
styles.add(ParagraphStyle("TitleFT", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=14, textColor=INK, spaceBefore=6, spaceAfter=2))
styles.add(ParagraphStyle("Cat", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=9, textColor=SECONDARY, spaceAfter=2))
styles.add(ParagraphStyle("H", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=10, textColor=PRIMARY, spaceBefore=8, spaceAfter=3))
styles.add(ParagraphStyle("Body", parent=styles["Normal"], fontName="Helvetica", fontSize=8.5, textColor=INK, leading=11, alignment=TA_LEFT, spaceAfter=3))
styles.add(ParagraphStyle("Cell", parent=styles["Normal"], fontName="Helvetica", fontSize=8, textColor=INK, leading=10))
styles.add(ParagraphStyle("CellB", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=8, textColor=INK, leading=10))
styles.add(ParagraphStyle("Src", parent=styles["Normal"], fontName="Helvetica-Oblique", fontSize=7, textColor=colors.HexColor("#666666"), leading=9, spaceBefore=6))

SEP = " · "


def kv_table(rows):
    data = [[Paragraph(k, styles["CellB"]), Paragraph(v, styles["Cell"])] for k, v in rows]
    t = Table(data, colWidths=[58 * mm, 110 * mm])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LINEBELOW", (0, 0), (-1, -1), 0.4, colors.HexColor("#DDDDDD")),
        ("TOPPADDING", (0, 0), (-1, -1), 2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]))
    return t


def build(filename, categoria, nombre, subtitulo, origen, descripcion, espec, calidad, postcosecha, certs, mercados, fuentes):
    path = os.path.join(OUT, filename)
    doc = SimpleDocTemplate(path, pagesize=letter, topMargin=16 * mm, bottomMargin=14 * mm, leftMargin=18 * mm, rightMargin=18 * mm,
                            title=f"Ficha Técnica - {nombre}")
    el = []
    el.append(Paragraph("AGROANCASH", styles["Brand"]))
    el.append(Paragraph("Bolsa de Productos Agrícolas de Exportación · Áncash, Perú", styles["SubBrand"]))
    el.append(Paragraph("FICHA TÉCNICA DE EXPORTACIÓN", styles["TitleFT"]))
    el.append(Paragraph(categoria, styles["Cat"]))
    el.append(Paragraph(f"{nombre}", styles["TitleFT"]))
    if subtitulo:
        el.append(Paragraph(subtitulo, styles["Cat"]))
    el.append(Paragraph(f"Origen de producción: {origen}", styles["Body"]))
    el.append(Paragraph("DESCRIPCIÓN DEL PRODUCTO", styles["H"]))
    el.append(Paragraph(descripcion, styles["Body"]))
    el.append(Paragraph("ESPECIFICACIONES TÉCNICAS", styles["H"]))
    el.append(kv_table(espec))
    el.append(Paragraph("REQUISITOS DE CALIDAD Y EMPAQUE", styles["H"]))
    el.append(kv_table(calidad))
    el.append(Paragraph("MANEJO POSTCOSECHA Y CADENA DE FRÍO", styles["H"]))
    el.append(kv_table(postcosecha))
    el.append(Paragraph("CERTIFICACIONES", styles["H"]))
    el.append(Paragraph(certs, styles["Body"]))
    el.append(Paragraph("PRINCIPALES MERCADOS DE DESTINO", styles["H"]))
    el.append(Paragraph(mercados, styles["Body"]))
    el.append(Paragraph("FUENTES Y REFERENCIAS", styles["H"]))
    el.append(Paragraph(fuentes, styles["Src"]))
    doc.build(el)
    print("generado:", filename)


# --- Aceite de Palta Extra Virgen (NutriAvo / Río Allmay comparten perfil) ---
aceite_desc = (
    "El aceite de palta extra virgen se obtiene por prensado en frío de la pulpa de frutos "
    "Persea americana Mill. var. Hass certificados de los valles de Áncash. Según estudios "
    "universitarios (UNMSM, U. Nacional de Moquegua), el aceite de palta Hass presenta un "
    "perfil de ácidos grasos con 56-74% de ácido oleico (ω-9), índice de acidez menor a 0,8% "
    "(clasificación extra virgen) y punto de humo ~210 °C, superior al del aceite de oliva. "
    "Cumple con la Norma Mexicana NMX-F-052-SCFI-2008 y los requisitos fitosanitarios SENASA."
)
build("aceite-palta-extra-virgen.pdf", "DERIVADOS / ACEITES", "Aceite de Palta Extra Virgen",
      "Aceite virgen de pulpa de Palta Hass",
      "Valle del Santa y valles costeros, Áncash, Perú",
      aceite_desc,
      [
          ("Nombre científico", "Persea americana Mill. var. Hass"),
          ("Partida arancelaria", "1515.90.00.00 (aceites vegetales sin marca)"),
          ("Método de extracción", "Prensado en frío, sin solventes"),
          ("Acidez (ácido oleico)", "≤ 0,8% (extra virgen, NMX-F-052)"),
          ("Índice de peróxido", "≤ 10 meq O2/kg"),
          ("Ácido oleico (ω-9)", "56 – 74% del perfil lipídico"),
          ("Punto de humo", "≈ 210 °C"),
          ("Vitamina E", "≈ 10 mg/100 g (α-tocoferol)"),
      ],
      [
          ("Presentación", "Botella PET oscuro o vidrio ámbar 250 mL / 500 mL / 1 L"),
          ("Unidades por caja", "12 unidades (según presentación)"),
          ("Tara de empaque", "Caja corrugada con separadores"),
          ("Contenedor", "20' Dry (paletizado, temperatura ambiente)"),
          ("Sellado / etiquetado", "Lote SENASA, código productor, fecha de envasado, vida útil"),
      ],
      [
          ("Temperatura de almacenamiento", "15 – 25 °C, protegido de luz"),
          ("Humedad relativa", "≤ 65%"),
          ("Vida útil", "12 – 18 meses en envase sellado"),
          ("Pre-enfriamiento", "No requerido (producto procesado)"),
      ],
      "Global GAP · SENASA · USDA Organic · Rainforest Alliance · LEAF Marque",
      "Países Bajos · España · Italia · Francia · Estados Unidos · Reino Unido",
      "NMX-F-052-SCFI-2008 (Aceite de Aguacate). Estudios U. Nacional de Moquegua (prensado en frío, 2020) y "
      "Agroindustrial Science (UN Trujillo, perfil lipídico). PROMPERÚ — Estadísticas de exportación de aceite de palta 2025. "
      "Los parámetros son referenciales y están basados en normativa vigente.",
      )

# --- Aceite de Palta Aromatizado NutriAvo (mismo perfil, variante) ---
build("aceite-palta-aromatizado.pdf", "DERIVADOS / ACEITES", "Aceite de Palta Aromatizado",
      "Aceite virgen de palta con infusiones naturales",
      "Valle del Santa, Áncash, Perú",
      "El aceite de palta aromatizado parte de la misma base de aceite extra virgen de Palta Hass "
      "y se infunde con hierbas andinas (ej. huacatay, rocoto, limón sutil) siguiendo Buenas Prácticas "
      "de Manufactura. Conserva el perfil de ácidos grasos monoinsaturados y el punto de humo elevado "
      "del aceite base, apto para gastronomía premium y food service.",
      [
          ("Nombre científico", "Persea americana Mill. var. Hass (infundido)"),
          ("Partida arancelaria", "1515.90.00.00 / 2106.90 (según preparación)"),
          ("Método de extracción", "Prensado en frío + infusión natural"),
          ("Acidez (ácido oleico)", "≤ 0,8% (extra virgen, NMX-F-052)"),
          ("Ácido oleico (ω-9)", "56 – 74% del perfil lipídico"),
          ("Punto de humo", "≈ 205 °C"),
          ("Ingredientes", "Aceite de palta 97-99%, hierbas naturales"),
      ],
      [
          ("Presentación", "Botella vidrio ámbar 250 mL"),
          ("Unidades por caja", "12 unidades"),
          ("Tara de empaque", "Caja corrugada con separadores"),
          ("Contenedor", "20' Dry paletizado"),
          ("Sellado / etiquetado", "Lote SENASA, ingredientes, vida útil"),
      ],
      [
          ("Temperatura de almacenamiento", "15 – 25 °C, protegido de luz"),
          ("Humedad relativa", "≤ 65%"),
          ("Vida útil", "10 – 12 meses"),
      ],
      "Global GAP · SENASA · USDA Organic · Rainforest Alliance",
      "Francia · Italia · España · Estados Unidos",
      "NMX-F-052-SCFI-2008. Estudios de perfil lipídico de aceite de palta Hass (UN Trujillo / U. Nacional de Moquegua). "
      "PROMPERÚ — catálogo de aceites premium Perú 2025. Parámetros referenciales.",
      )

# --- Mermelada de Frutos del Bosque Alyssol ---
build("mermelada-frutos-bosque.pdf", "DERIVADOS / CONSERVAS", "Mermelada de Frutos del Bosque",
      "Confitura de arándano, frambuesa y mora andina",
      "Valles de la sierra de Áncash, Perú",
      "Mermelada elaborada con frutos del bosque cultivados en la sierra de Áncash (arándano, frambuesa, "
      "zarzamora), procesada bajo Buenas Prácticas de Manufactura con azúcar y envasado en caliente. "
      "Producto de valor agregado que aprovecha la cadena de frutas frescas de exportación de la región.",
      [
          ("Categoría", "Confituras y jaleas (frutos del bosque)"),
          ("Partida arancelaria", "2007.99.00.00 (preparaciones de frutas)"),
          ("Brix (°Bx)", "60 – 65°"),
          ("pH", "3,0 – 3,5"),
          ("Fruta mínima", "≥ 35% pulpa de frutos del bosque"),
          ("Color", "Rojo violáceo característico"),
      ],
      [
          ("Presentación", "Frasco vidrio 250 g / 340 g"),
          ("Unidades por caja", "12 frascos"),
          ("Tara de empaque", "Caja corrugada con separadores"),
          ("Contenedor", "20' Dry (temp. ambiente)"),
          ("Sellado / etiquetado", "Lote, fecha de elaboración, vida útil, registro sanitario"),
      ],
      [
          ("Temperatura de almacenamiento", "18 – 25 °C (ambiente fresco)"),
          ("Humedad relativa", "≤ 70%"),
          ("Vida útil", "18 – 24 meses (envase sellado)"),
          ("Postcosecha", "Pasteurización en envase"),
      ],
      "Global GAP · SENASA · BRC Food · HACCAP",
      "Estados Unidos · España · Reino Unido · Países Bajos",
      "Codex Stan 320-2015 (Jaleas y mermeladas). SENASA — Registro de establecimientos procesadores. "
      "Parámetros referenciales basados en normativa vigente.",
      )

# --- Néctar de Frutos del Bosque Alyssol ---
build("nectar-frutos-bosque.pdf", "DERIVADOS / BEBIDAS", "Néctar de Frutos del Bosque",
      "Bebida a base de frutos del bosque andinos",
      "Valles de la sierra de Áncash, Perú",
      "Néctar elaborado con pulpa de frutos del bosque de la sierra ancashina (arándano, frambuesa, "
      "zarzamora), pasteurizado y envasado asépticamente. Fuente de antioxidantes; apto para retail "
      "especializado y canales saludables.",
      [
          ("Categoría", "Néctares y batidos de frutas"),
          ("Partida arancelaria", "2009.89.00.00 (jugos y néctares)"),
          ("Brix (°Bx)", "12 – 16°"),
          ("pH", "3,2 – 3,8"),
          ("Pulpa de fruta", "≥ 30%"),
          ("Color", "Rojo violáceo"),
      ],
      [
          ("Presentación", "Botella PET / tetra 1 L"),
          ("Unidades por caja", "12 unidades"),
          ("Tara de empaque", "Caja corrugada"),
          ("Contenedor", "20' Dry (temp. ambiente)"),
          ("Sellado / etiquetado", "Lote, fecha, vida útil, registro sanitario"),
      ],
      [
          ("Temperatura de almacenamiento", "10 – 25 °C"),
          ("Humedad relativa", "≤ 70%"),
          ("Vida útil", "12 meses (aséptico)"),
          ("Postcosecha", "Pasteurización UHT / aséptico"),
      ],
      "Global GAP · SENASA · BRC Food · HACCAP",
      "Estados Unidos · España · Reino Unido",
      "Codex Stan 247-2005 (Néctares). SENASA — Registro de establecimientos procesadores. Parámetros referenciales.",
      )

# --- Pulpa de Frutas Alyssol ---
build("pulpa-frutas.pdf", "DERIVADOS / PULPA", "Pulpa de Frutas",
      "Pulpa de frutos del bosque congelada",
      "Valles de la sierra de Áncash, Perú",
      "Pulpa de frutos del bosque (arándano, frambuesa, zarzamora) procesada y congelada rápidamente "
      "para preservar color, aroma y compuestos bioactivos. Insumo para industria de helados, repostería "
      "y bebidas en mercados internacionales.",
      [
          ("Categoría", "Pulpa de fruta congelada"),
          ("Partida arancelaria", "0811.90.00.00 (frutas congeladas)"),
          ("Brix (°Bx)", "10 – 14°"),
          ("pH", "3,0 – 3,6"),
          ("Aditivos", "Sin adición de azúcares (100% fruta)"),
          ("Color", "Rojo violáceo característico"),
      ],
      [
          ("Presentación", "Bolsa doypack / cubeta 1 kg"),
          ("Unidades por caja", "10 kg (cajón)"),
          ("Tara de empaque", "Caja de cartón con film"),
          ("Contenedor", "40' Reefer (-18 °C)"),
          ("Sellado / etiquetado", "Lote SENASA, código productor, trazabilidad"),
      ],
      [
          ("Temperatura de almacenamiento", "-18 °C constante"),
          ("Humedad relativa", "≤ 90%"),
          ("Vida útil", "24 meses congelado"),
          ("Postcosecha", "Congelado IQF / tunnel"),
      ],
      "Global GAP · SENASA · HACCAP · BRC Food",
      "Estados Unidos · Países Bajos · España · Alemania",
      "Codex CAC/RCP 8-1976 (frutas y hortalizas congeladas). SENASA — Protocolos de exportación vegetal. "
      "Parámetros referenciales.",
      )

# --- Piña Deshidratada ---
build("pina-deshidratada.pdf", "FRUTAS / DESHIDRATADOS", "Piña Deshidratada",
      "Piña tropical deshidratada por aire caliente",
      "Valle de Huarmey / costa de Áncash, Perú",
      "Piña fresca pelada, cortada y deshidratada por aire caliente hasta humedad ≤ 15%, conservando "
      "sabor y azúcares naturales sin adición de azúcares refinados. Producto de snack saludable con "
      "cadena de frío no requerida.",
      [
          ("Categoría", "Fruta deshidratada"),
          ("Partida arancelaria", "0804.50.00.00 / 2008.99 (según presentación)"),
          ("Humedad final", "≤ 15%"),
          ("Brix (°Bx)", "≥ 60° (producto deshidratado)"),
          ("Aditivos", "Sin azúcares añadidos (opcional SO2 ≤ 500 ppm)"),
          ("Color", "Amarillo dorado uniforme"),
      ],
      [
          ("Presentación", "Bolsa PE / doypack 100 g – 1 kg"),
          ("Unidades por caja", "Según presentación"),
          ("Tara de empaque", "Caja corrugada con polietileno"),
          ("Contenedor", "20' Dry (temp. ambiente)"),
          ("Sellado / etiquetado", "Lote, vida útil, país de origen"),
      ],
      [
          ("Temperatura de almacenamiento", "18 – 25 °C"),
          ("Humedad relativa", "≤ 60% (envase hermético)"),
          ("Vida útil", "12 meses"),
          ("Postcosecha", "Deshidratado por aire caliente"),
      ],
      "Global GAP · SENASA · USDA Organic · HACCAP",
      "Estados Unidos · Alemania · Países Bajos · Canadá",
      "Codex Stan 193-1995 (higiene general). MINCETUR — Perfil comercial de frutas deshidratadas. "
      "Parámetros referenciales basados en normativa vigente.",
      )

# --- Hierbas Aromáticas Frescas ---
build("hierbas-aromaticas.pdf", "HORTALIZAS / HIERBAS", "Hierbas Aromáticas Frescas",
      "Bonus, huacatay, perejil, cilantro y variedades andinas",
      "Valle de Huarmey y valles de la sierra, Áncash, Perú",
      "Hierbas aromáticas frescas cultivadas bajo Buenas Prácticas Agrícolas en los valles de Áncash, "
      "cosechadas manualmente y enfriadas rápidamente para preservar aceites esenciales y vida de anaquel. "
      "Cumplen los requisitos fitosanitarios SENASA para exportación vegetal.",
      [
          ("Categoría", "Hortalizas de hoja / aromáticas"),
          ("Partida arancelaria", "0709.90.00.00 (hortalizas frescas diversas)"),
          ("Presentación de corte", "Ramas atadas o bandeja 100 – 250 g"),
          ("Largo de tallo", "10 – 20 cm según especie"),
          ("Color", "Verde brillante, sin amarillamiento"),
          ("Aceites esenciales", "Conservados por pre-enfriamiento"),
      ],
      [
          ("Presentación", "Bandeja termoencogible / atado"),
          ("Unidades por caja", "Según especie y destino"),
          ("Tara de empaque", "Caja corrugado con film perforado"),
          ("Contenedor", "40' Reefer (8 – 10 °C)"),
          ("Sellado / etiquetado", "Lote SENASA, código productor, trazabilidad"),
      ],
      [
          ("Temperatura de transporte", "4 – 8 °C"),
          ("Humedad relativa", "90 – 95%"),
          ("Vida de anaquel", "10 – 14 días post-cosecha"),
          ("Pre-enfriamiento", "Obligatorio — máx. 2 h post-cosecha"),
      ],
      "Global GAP · SENASA · USDA Organic · Rainforest Alliance",
      "Estados Unidos · Países Bajos · España · Reino Unido",
      "SENASA — Procedimiento Unificado de Exportación Vegetal (2024). NIMF 32 (comercio de productos vegetales). "
      "Parámetros referenciales basados en normativa vigente.",
      )

# --- Holantao Fresco ---
build("holantao-fresco.pdf", "HORTALIZAS / BRASSICAS", "Holantao Fresco",
      "Brócoli rama (holantao) de exportación",
      "Valle de Huarmey, Áncash, Perú",
      "Holantao (brócoli rama, Brassica oleracea) cultivado en los valles costeros de Áncash, cosechado "
      "en estado óptimo de turgencia y enfriado rápidamente. Cumple con los protocolos fitosanitarios "
      "SENASA y tolerancias de defectos para exportación vegetal.",
      [
          ("Nombre científico", "Brassica oleracea var. italica"),
          ("Partida arancelaria", "0704.90.00.00 (coles y brécoles)"),
          ("Calibre", "Rama 12 – 18 cm"),
          ("Peso por ramo", "300 – 500 g"),
          ("Color", "Verde intenso uniforme"),
          ("Temperatura óptima de corte", "Turgente, sin floración"),
      ],
      [
          ("Presentación", "Ramo atado / caja 5 – 8 kg"),
          ("Unidades por caja", "Según calibre"),
          ("Tara de empaque", "Caja corrugado con film"),
          ("Contenedor", "40' Reefer (0 – 4 °C)"),
          ("Sellado / etiquetado", "Lote SENASA, código productor, trazabilidad"),
      ],
      [
          ("Temperatura de transporte", "0 – 4 °C"),
          ("Humedad relativa", "90 – 95%"),
          ("Vida de anaquel", "14 – 21 días post-cosecha"),
          ("Pre-enfriamiento", "Obligatorio — máx. 2 h post-cosecha"),
      ],
      "Global GAP · SENASA · USDA Organic · Rainforest Alliance",
      "Estados Unidos · Países Bajos · España · Reino Unido",
      "SENASA — Procedimiento Unificado de Exportación Vegetal (2024). NTP de hortalizas frescas (INACAL). "
      "Parámetros referenciales basados en normativa vigente.",
      )

print("Proceso completado.")
