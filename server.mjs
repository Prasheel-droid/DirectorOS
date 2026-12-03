import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { Firestore, FieldValue } from '@google-cloud/firestore'
import { steps } from './public/schema.mjs'

const demo = process.env.DIRECTOROS_DEMO === '1' && !process.env.K_SERVICE
const firestore = demo ? null : new Firestore()
const fields = steps.flatMap((step) => step.fields)
const publicFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.mjs', ['app.mjs', 'text/javascript; charset=utf-8']],
  ['/schema.mjs', ['schema.mjs', 'text/javascript; charset=utf-8']],
  ['/stage.webp', ['stage.webp', 'image/webp']],
])
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function reply(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  response.end(JSON.stringify(body))
}

function validate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const result = {}
  for (const field of fields) {
    const value = input[field.key]
    if (field.type === 'multiple') {
      if (!Array.isArray(value) || value.length < 1 || value.length > field.options.length) return null
      if (value.some((option) => !field.options.includes(option))) return null
      result[field.key] = [...new Set(value)].sort()
      continue
    }
    if (value !== undefined && typeof value !== 'string') return null
    const trimmed = value?.trim() ?? ''
    if (field.required && !trimmed) return null
    if (field.max && trimmed.length > field.max) return null
    if (field.options && !field.options.includes(trimmed)) return null
    if (field.type === 'email' && !emailPattern.test(trimmed)) return null
    result[field.key] = trimmed
  }
  return result
}

async function receiveApplication(request, response) {
  if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
    return reply(response, 415, { error: 'Send application details as JSON.' })
  }
  const chunks = []
  let length = 0
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    length += chunk.length
    if (length > 32768) {
      response.setHeader('Connection', 'close')
      return reply(response, 413, { error: 'Application exceeds the size limit.' })
    }
    chunks.push(chunk)
  }
  let application
  try {
    application = validate(JSON.parse(Buffer.concat(chunks).toString('utf8')))
  } catch {
    return reply(response, 400, { error: 'The application could not be read.' })
  }
  if (!application) return reply(response, 400, { error: 'Check your answers and email address.' })
  if (firestore) {
    const id = createHash('sha256').update(JSON.stringify(application)).digest('hex')
    try {
      await firestore.collection('directorApplications').doc(id).create({
        ...application,
        submittedAt: FieldValue.serverTimestamp(),
      })
    } catch (error) {
      if (error.code !== 6) throw error
    }
  }
  return reply(response, 201, { received: true, demo })
}

createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff')
  response.setHeader('Referrer-Policy', 'no-referrer')
  response.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
  const path = request.url.split('?')[0]
  try {
    if (path === '/healthz' && request.method === 'GET') return reply(response, 200, { ok: true })
    if (path === '/api/applications' && request.method === 'POST') return await receiveApplication(request, response)
    const file = publicFiles.get(path)
    if (!file || !['GET', 'HEAD'].includes(request.method)) return reply(response, 404, { error: 'Page not found.' })
    const [filename, type] = file
    const content = await readFile(new URL(`./public/${filename}`, import.meta.url))
    response.writeHead(200, { 'Content-Type': type, 'Content-Length': content.length })
    return response.end(request.method === 'HEAD' ? undefined : content)
  } catch (error) {
    console.error('Request failed', error.code ?? error.name)
    const status = error.code === 'ENOENT' ? 404 : 503
    return reply(response, status, { error: status === 404 ? 'File not found.' : 'The service is temporarily unavailable. Please try again.' })
  }
}).listen(Number(process.env.PORT ?? 3000), process.env.DIRECTOROS_HOST ?? '0.0.0.0', () => {
  console.log(`DirectorOS listening on port ${process.env.PORT ?? 3000}`)
})
