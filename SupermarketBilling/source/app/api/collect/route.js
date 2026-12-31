import { env } from 'cloudflare:workers'
import { linkDigest, customerReceipt } from '../../../lib/receipt.js'

export const dynamic = 'force-dynamic'
const reply = (body, status = 200) => Response.json(body, {
  status, headers: { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' }
})

export async function POST(req) {
  if (req.headers.get('x-receipt') !== 'collect') return reply({}, 403)
  const token = await req.text()
  if (!/^[a-f0-9]{64}$/.test(token)) return reply({}, 400)
  const row = await env.DB.prepare(
    'SELECT l.data FROM receipt_links t JOIN ledger l ON t.sale=l.id WHERE t.digest=? AND t.expires>? AND l.kind=?'
  ).bind(await linkDigest(token), Date.now(), 'sale').first()
  if (!row) return reply({pending:true})
  return reply({bill:customerReceipt(JSON.parse(row.data))})
}
