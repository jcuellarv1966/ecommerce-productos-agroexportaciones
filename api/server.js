import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import path from 'path'
import fs from 'fs'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const envPaths = [
  path.resolve(__dirname, '../.env'),
  path.resolve(__dirname, '.env'),
  path.resolve('/app/.env'),
]
let envLoaded = false
for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath })
    console.log(`[dotenv] Cargado: ${envPath}`)
    envLoaded = true
    break
  }
}
if (!envLoaded) {
  console.warn('[dotenv] No se encontró archivo .env — usando variables de entorno del sistema (Docker/Dokploy)')
}

import express from 'express'
import cors from 'cors'
import http from 'http'
import https from 'https'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import PDFDocument from 'pdfkit'

const app = express()
app.use(cors())

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY
const CULQI_SECRET_KEY = process.env.CULQI_SECRET_KEY

const missingVars = []
if (!SUPABASE_URL) missingVars.push('SUPABASE_URL')
if (!SUPABASE_SERVICE_ROLE_KEY) missingVars.push('SUPABASE_SERVICE_ROLE_KEY')

if (missingVars.length > 0) {
  console.error(`[WARN] Variables de entorno no configuradas: ${missingVars.join(', ')}`)
  console.error('[WARN] Configúralas en Dokploy → Servicio → Variables de entorno')
  console.error('[WARN] Las rutas de API devolverán 503 hasta que se configuren')
}

const supabase = (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY)
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
  : null

const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY) : null

const SUPABASE_HOST = SUPABASE_URL ? new URL(SUPABASE_URL).hostname : null
const SUPABASE_PORT = SUPABASE_URL ? (new URL(SUPABASE_URL).port || (new URL(SUPABASE_URL).protocol === 'https:' ? 443 : 80)) : 443
const SUPABASE_PROTOCOL = SUPABASE_URL ? new URL(SUPABASE_URL).protocol : 'https:'

app.use((req, res, next) => {
  const targetPath = req.path.replace(/^\/supabase/, '')
  if (!targetPath.startsWith('/rest/') && !targetPath.startsWith('/auth/') && !targetPath.startsWith('/storage/') && !targetPath.startsWith('/realtime/')) {
    return next()
  }
  if (!SUPABASE_HOST) {
    return res.status(503).json({ error: 'Supabase no configurado' })
  }
  const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''
  const target = { hostname: SUPABASE_HOST, port: SUPABASE_PORT, path: targetPath + qs, method: req.method, headers: { ...req.headers, host: SUPABASE_HOST } }
  console.log('[PROXY]', req.method, req.url, '->', `${SUPABASE_PROTOCOL}//${SUPABASE_HOST}:${SUPABASE_PORT}${targetPath}${qs}`)
  const transport = SUPABASE_PROTOCOL === 'https:' ? https : http
  const proxyReq = transport.request(target, (proxyRes) => {
    console.log('[PROXY] response status:', proxyRes.statusCode)
    res.writeHead(proxyRes.statusCode, proxyRes.headers)
    proxyRes.pipe(res)
  })
  proxyReq.on('error', (err) => { console.error('[PROXY] error:', err.message); res.status(502).json({ error: 'Proxy error: ' + err.message }) })
  req.pipe(proxyReq)
})

app.use(express.json())

async function getUser(token) {
  if (!supabase) return null
  if (!token || token === 'Bearer undefined') return null
  const { data: { user }, error } = await supabase.auth.getUser(token.replace('Bearer ', ''))
  if (error) console.error('[requireAuth] Get user error:', error.message)
  return error ? null : user
}

async function requireAuth(req, res, next) {
  console.log(`[requireAuth] Intercepting ${req.method} ${req.path}`)
  const user = await getUser(req.headers.authorization)
  if (!user) {
    console.error(`[requireAuth] 401 Unauthorized for ${req.path}`)
    return res.status(401).json({ error: 'No autorizado' })
  }
  req.user = user
  next()
}

function logError(context, err) {
  console.error(`${context}:`, err.message)
}

app.use(express.static('dist'))

app.post('/api/stripe-payment/create-intent', requireAuth, async (req, res) => {
  try {
    if (!stripe) return res.status(500).json({ error: 'Stripe no configurado' })

    const { orderId, amount, currency } = req.body
    
    const { data: order, error: oErr } = await supabase
      .from('orders').select('id, total_usd, buyer_id, status').eq('id', orderId).single()

    if (oErr || !order) return res.status(404).json({ error: 'Orden no encontrada' })
    if (order.buyer_id !== req.user.id) return res.status(403).json({ error: 'No eres el dueño' })
    if (order.status !== 'payment_pending') return res.status(400).json({ error: 'Orden no lista para pago' })

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.total_usd * 100),
      currency: (currency || 'usd').toLowerCase(),
      metadata: { order_id: orderId },
      automatic_payment_methods: { enabled: true },
    })

    const { error: pErr } = await supabase.from('payments').insert({
      order_id: orderId,
      provider: 'stripe',
      provider_payment_id: paymentIntent.id,
      amount: order.total_usd,
      currency: order.currency || 'USD',
      status: 'pending',
      metadata: { client_secret: paymentIntent.client_secret }
    })

    if (pErr) console.error('[stripe-payment] Insert payment error:', pErr)

    res.json({ clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id })
  } catch (err) {
    logError('stripe create-intent', err)
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/stripe-payment/confirm', requireAuth, async (req, res) => {
  try {
    if (!stripe) return res.status(500).json({ error: 'Stripe no configurado' })

    const { orderId, paymentIntentId } = req.body
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    if (paymentIntent.metadata?.order_id !== orderId) {
      return res.status(400).json({ error: 'El PaymentIntent no corresponde a esta orden' })
    }

    const { data: order, error: oErr } = await supabase
      .from('orders').select('id, buyer_id').eq('id', orderId).single()

    if (oErr || !order) return res.status(404).json({ error: 'Orden no encontrada' })
    if (order.buyer_id !== req.user.id) return res.status(403).json({ error: 'No eres el dueño' })

    if (paymentIntent.status === 'succeeded') {
      await supabase.from('payments').update({ status: 'succeeded' })
        .eq('order_id', orderId).eq('provider_payment_id', paymentIntentId)
      await supabase.from('orders').update({ status: 'payment_completed', paid_at: new Date().toISOString() })
        .eq('id', orderId)
    }

    res.json({ status: paymentIntent.status })
  } catch (err) {
    logError('stripe confirm', err)
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/culqi-payment/charge', requireAuth, async (req, res) => {
  try {
    if (!CULQI_SECRET_KEY) return res.status(500).json({ error: 'Culqi no configurado' })

    const { orderId, sourceId } = req.body
    const { data: order, error: oErr } = await supabase
      .from('orders').select('id, total_usd, currency, buyer_id, status').eq('id', orderId).single()

    if (oErr || !order) return res.status(404).json({ error: 'Orden no encontrada' })
    if (order.buyer_id !== req.user.id) return res.status(403).json({ error: 'No eres el dueño' })
    if (order.status !== 'payment_pending') return res.status(400).json({ error: 'Orden no lista para pago' })

    const { data: profile } = await supabase
      .from('profiles').select('email, full_name').eq('id', req.user.id).single()

    const chargePayload = {
      amount: Math.round(order.total_usd * 100),
      currency_code: order.currency === 'PEN' ? 'PEN' : 'USD',
      email: req.user.email || profile?.email || '',
      source_id: sourceId,
      metadata: { order_id: orderId, buyer_id: req.user.id },
    }

    const chargeRes = await fetch('https://api.culqi.com/v2/charges', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${CULQI_SECRET_KEY}` },
      body: JSON.stringify(chargePayload),
    })

    const chargeData = await chargeRes.json()

    if (!chargeRes.ok) {
      await supabase.from('payments').update({
        status: 'failed', provider_payment_id: chargeData.id || null,
        provider_order_id: chargeData.id || null, metadata: { error: chargeData },
      }).eq('order_id', orderId).eq('provider', 'culqi')

      return res.status(400).json({ error: chargeData.merchant_message || chargeData.user_message || 'Error en Culqi' })
    }

    await supabase.from('payments').update({
      status: 'succeeded', provider_payment_id: chargeData.id, provider_order_id: chargeData.id,
    }).eq('order_id', orderId).eq('provider', 'culqi')

    await supabase.from('orders').update({ status: 'payment_completed', paid_at: new Date().toISOString() })
      .eq('id', orderId)

    res.json({ id: chargeData.id, status: chargeData.status || 'succeeded' })
  } catch (err) {
    logError('culqi charge', err)
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/generate-document', requireAuth, async (req, res) => {
  try {
    const { orderId, docType } = req.body
    if (!orderId || !docType) return res.status(400).json({ error: 'orderId y docType requeridos' })
    if (!['commercial_invoice', 'packing_list'].includes(docType)) {
      return res.status(400).json({ error: 'docType inválido' })
    }

    const { data: order, error: oErr } = await supabase
      .from('orders').select('*, profiles!buyer_id(full_name, email), order_items(id, producer_id, product_id, quantity_kg, unit_price_usd, total_price_usd, incoterm, products(name, slug), producers(farm_name))')
      .eq('id', orderId).single()

    if (oErr || !order) return res.status(404).json({ error: 'Orden no encontrada' })

    const doc = new PDFDocument({ margin: 50 })
    const buffers = []
    doc.on('data', (chunk) => buffers.push(chunk))
    await new Promise((resolve) => {
      doc.on('end', () => resolve())
      generatePDF(doc, order, docType)
      doc.end()
    })

    const pdfBuffer = Buffer.concat(buffers)
    const fileName = `${docType}_${orderId}.pdf`
    const filePath = `${req.user.id}/${fileName}`

    const { error: uploadErr } = await supabase.storage
      .from('export-documents').upload(filePath, pdfBuffer, { contentType: 'application/pdf', upsert: true })

    if (uploadErr) throw new Error(`Error al subir PDF: ${uploadErr.message}`)

    const { data: { publicUrl } } = supabase.storage.from('export-documents').getPublicUrl(filePath)

    await supabase.from('export_documents').upsert({
      order_id: orderId, doc_type: docType, file_url: publicUrl, status: 'generated', generated_at: new Date().toISOString(),
    }, { onConflict: 'order_id,doc_type' })

    res.json({ url: publicUrl, fileName })
  } catch (err) {
    logError('generate-document', err)
    res.status(500).json({ error: err.message })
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
    const productName = item.products?.name || 'Producto'
    const qty = item.quantity_kg || 0
    doc.text(productName, 50, y, { width: 200 })
    doc.text(`${qty} kg`, 270, y, { width: 50 })
    if (docType === 'commercial_invoice') {
      doc.text(`$${Number(item.unit_price_usd || 0).toFixed(2)}`, 340, y, { width: 80 })
      const lineTotal = qty * (item.unit_price_usd || 0)
      doc.text(`$${lineTotal.toFixed(2)}`, 430, y, { width: 80 })
      total += lineTotal
    } else {
      doc.text('kg', 320, y, { width: 80 })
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

app.get('*', (req, res) => {
  res.sendFile('dist/index.html', { root: '.' })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`API corriendo en puerto ${PORT}`)
})
