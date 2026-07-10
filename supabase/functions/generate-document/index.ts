import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import PDFDocument from 'https://esm.sh/pdfkit@0.13.0?target=deno'

serve(async (req) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const authHeader = req.headers.get('Authorization')
    const token = authHeader?.replace('Bearer ', '')
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token)
    if (authErr || !user) {
      return new Response(
        JSON.stringify({ error: 'No autorizado' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } },
      )
    }

    const { orderId, docType } = await req.json()

    if (!orderId || !docType) {
      return new Response(
        JSON.stringify({ error: 'orderId y docType son requeridos' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      )
    }

    if (!['commercial_invoice', 'packing_list'].includes(docType)) {
      return new Response(
        JSON.stringify({ error: 'docType debe ser commercial_invoice o packing_list' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      )
    }

    const { data: order, error: oErr } = await supabase
      .from('orders')
      .select(`
        *,
        profiles!buyer_id ( full_name, email ),
        order_items (
          id, producer_id, product_name, quantity, unit, unit_price_usd,
          total_price_usd, incoterm, origin_port, destination_port,
          producers ( farm_name )
        )
      `)
      .eq('id', orderId)
      .single()

    if (oErr || !order) {
      return new Response(
        JSON.stringify({ error: 'Orden no encontrada' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } },
      )
    }

    const doc = new PDFDocument({ margin: 50 })
    const buffers: Uint8Array[] = []
    doc.on('data', (chunk: Uint8Array) => buffers.push(chunk))

    await new Promise<void>((resolve) => {
      doc.on('end', () => resolve())
      generatePDF(doc, order, docType)
      doc.end()
    })

    const pdfBuffer = new Uint8Array(
      buffers.reduce((acc, buf) => acc + buf.length, 0)
    )
    let offset = 0
    for (const buf of buffers) {
      pdfBuffer.set(buf, offset)
      offset += buf.length
    }

    const fileName = `${docType}_${orderId}.pdf`
    const filePath = `${user.id}/${fileName}`

    const { error: uploadErr } = await supabase.storage
      .from('export-documents')
      .upload(filePath, pdfBuffer, {
        contentType: 'application/pdf',
        upsert: true,
      })

    if (uploadErr) throw new Error(`Error al subir PDF: ${uploadErr.message}`)

    const { data: { publicUrl } } = supabase.storage
      .from('export-documents')
      .getPublicUrl(filePath)

    const { error: upsertErr } = await supabase
      .from('export_documents')
      .upsert({
        order_id: orderId,
        doc_type: docType,
        file_url: publicUrl,
        status: 'generated',
        generated_at: new Date().toISOString(),
      }, { onConflict: 'order_id,doc_type' })

    if (upsertErr) console.warn('Error al guardar registro de documento:', upsertErr.message)

    return new Response(
      JSON.stringify({ url: publicUrl, fileName }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    )
  } catch (err) {
    console.error('generate-document error:', err)
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    )
  }
})

function generatePDF(doc, order, docType) {
  const buyerName = order.profiles?.full_name || 'Comprador'
  const buyerEmail = order.profiles?.email || ''

  doc.fontSize(18).font('Helvetica-Bold').text('AGROANCASH', { align: 'center' })
  doc.fontSize(10).font('Helvetica').text('Agroexportaciones del departamento de Áncash, Perú', { align: 'center' })
  doc.moveDown()

  const title = docType === 'commercial_invoice' ? 'FACTURA COMERCIAL' : 'PACKING LIST'
  doc.fontSize(14).font('Helvetica-Bold').text(title, { align: 'center' })
  doc.moveDown()

  doc.fontSize(9).font('Helvetica')
  doc.text(`Orden: ${order.id}`)
  doc.text(`Fecha: ${new Date(order.created_at).toLocaleDateString('es-PE')}`)
  doc.text(`Comprador: ${buyerName}`)
  doc.text(`Email: ${buyerEmail}`)
  if (order.incoterm) doc.text(`Incoterm: ${order.incoterm}`)
  if (order.destination_port) doc.text(`Puerto destino: ${order.destination_port}`)
  if (order.destination_country) doc.text(`País destino: ${order.destination_country}`)
  doc.moveDown()

  doc.fontSize(10).font('Helvetica-Bold')
  if (docType === 'commercial_invoice') {
    doc.text('Descripción', 50, doc.y, { width: 200 })
    doc.text('Cant.', 270, doc.y - 12, { width: 50 })
    doc.text('Precio USD', 340, doc.y - 12, { width: 80 })
    doc.text('Total USD', 430, doc.y - 12, { width: 80 })
  } else {
    doc.text('Descripción', 50, doc.y, { width: 200 })
    doc.text('Cant.', 270, doc.y - 12, { width: 50 })
    doc.text('Unidad', 320, doc.y - 12, { width: 80 })
  }
  doc.moveDown(0.5)

  doc.fontSize(9).font('Helvetica')
  let total = 0

  for (const item of (order.order_items || [])) {
    const y = doc.y
    doc.text(item.product_name || 'Producto', 50, y, { width: 200 })
    doc.text(String(item.quantity || ''), 270, y, { width: 50 })
    if (docType === 'commercial_invoice') {
      doc.text(`$${Number(item.unit_price_usd || 0).toFixed(2)}`, 340, y, { width: 80 })
      const lineTotal = (item.quantity || 0) * (item.unit_price_usd || 0)
      doc.text(`$${lineTotal.toFixed(2)}`, 430, y, { width: 80 })
      total += lineTotal
    } else {
      doc.text(item.unit || 'unidad', 320, y, { width: 80 })
    }
    doc.moveDown(0.3)
  }

  if (docType === 'commercial_invoice') {
    doc.moveDown()
    doc.fontSize(10).font('Helvetica-Bold')
    doc.text(`TOTAL: $${total.toFixed(2)}`, { align: 'right' })
  }

  doc.fontSize(7).font('Helvetica')
  doc.moveDown(2)
  doc.text('Documento generado electrónicamente por AgroAncash.', { align: 'center' })
}
