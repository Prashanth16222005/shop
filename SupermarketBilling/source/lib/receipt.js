export const linkLife = 15 * 60 * 1000
export async function linkDigest(token) {
  const data = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return Array.from(new Uint8Array(data), b => b.toString(16).padStart(2, '0')).join('')
}

// Never send account details, private notes or the balance on other bills.
export function customerReceipt(sale) {
  const { shop, contact, address, num, time, lang, subtotal, off, total, paid, due, mode, saved, tendered, change } = sale
  const lines = sale.lines.map(({en,kn,unit,qty,rate,half}) => ({en,kn,unit,qty,rate,half}))
  return {shop, contact, address, num, time, lang, subtotal, off, total, paid, due, mode, saved, tendered, change, lines}
}
