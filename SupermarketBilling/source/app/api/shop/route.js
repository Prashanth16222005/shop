import {upgradeShop} from '../../../lib/market.js'
import {linkDigest,linkLife} from '../../../lib/receipt.js'
import {env} from 'cloudflare:workers'
import {z} from 'zod'
import {initial,day,apply,ref} from '../../../lib/shop.js'
import products from '../../../lib/products.json'
export const dynamic="force-dynamic"
const reply=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'private, no-store'}})
const owner=r=>r.headers.get("oai-authenticated-user-id")||(import.meta.env.DEV?'local':null)
const enabled=(lang,user)=>!!(user===env.MSG91_SHOP_ID&&env.MSG91_AUTHKEY&&env[lang==='kn'?'MSG91_TEMPLATE_KN':'MSG91_TEMPLATE_EN'])
async function read(user){
 const row=await env.DB.prepare('SELECT rev,data FROM counters WHERE owner=?').bind(user).first()
 return {shopId:user,rev:row?.rev||0,s:row?upgradeShop(JSON.parse(row.data)):initial(products),sms:{kn:enabled('kn',user),en:enabled('en',user)}}
}
const unpack=r=>({...JSON.parse(r.data),sms:r.sms,seq:r.seq})
export async function GET(req){
 const user=owner(req)
 if(!user)return reply({error:'auth'},401)
 const q=new URL(req.url).searchParams
 if(q.has('history')){
  const before=Number(q.get('before'))||Number.MAX_SAFE_INTEGER
  let sql='SELECT data,sms,seq FROM ledger WHERE owner=? AND seq<?',args=[user,before]
  for(let f of ['day','customer'])if(q.get(f)){sql+=' AND '+f+'=?';args.push(q.get(f))}
  const rows=await env.DB.prepare(sql+' ORDER BY seq DESC LIMIT 150').bind(...args).all()
  return reply({rows:rows.results.map(unpack)})
 }
 const data=await read(user)
 return reply(req.headers.get('x-shop-id')===user&&q.get('rev')===String(data.rev)?{rev:data.rev}:data)
}
const name=z.string().trim().min(1).max(80),phone=z.string().regex(/^([6-9]\d{9})?$/),note=z.string().trim().max(800)
const id=z.string().uuid(),num=z.number().int().nonnegative().max(1e10),amount=num.min(1)
const sku=z.string().trim().min(1).max(40)
const qty=z.number().min(0).max(1e6).refine(n=>Math.abs(n*1000-Math.round(n*1000))<0.00001)
const stock=z.number().min(0).max(1e6)
const lines=z.array(z.object({sku,rate:amount,qty:qty.refine(n=>n>0),half:z.boolean(),grams:z.number().int().min(1).max(1e6).optional()})).min(1).max(300)
const body=z.intersection(z.object({id,rev:num}),z.discriminatedUnion('kind',[
 z.object({kind:z.literal('settings'),settings:z.object({name,phone,address:z.string().trim().max(200),upi:z.string().max(80).regex(/^([\w.\-]+@[\w.\-]+)?$/)})}),
 z.object({kind:z.literal('hold'),cart:z.object({customer:z.string(),mode:z.enum(['cash','upi','credit']),note,paid:z.string().max(32),discount:z.string().max(32),percent:z.boolean(),lines})}),
 z.object({kind:z.literal('resume'),hold:id}),
 z.object({kind:z.literal('rates'),items:z.array(z.object({sku,price:amount,stock})).min(1).max(300)}),
 z.object({kind:z.literal('product'),old:z.string(),product:z.object({sku,en:name,kn:name,unit:name,cat:num,barcode:z.string().trim().max(64).default(''),mrp:num.default(0),price:amount,half:num,stock})}),
 z.object({kind:z.literal('category'),en:name,kn:name}),
 z.object({kind:z.literal('archive'),sku}),
 z.object({kind:z.literal('customer'),name,phone,customer:z.string()}),
 z.object({kind:z.literal('sale'),collect:z.string().regex(/^[a-f0-9]{64}$/).optional(),customer:z.string(),mode:z.enum(['cash','upi','credit']),note,paid:num,lang:z.enum(['en','kn']),notify:z.boolean(),discount:num,percent:z.boolean(),lines,tendered:num.optional()}),
 z.object({kind:z.literal('expense'),amount,note}),
 z.object({kind:z.literal('credit'),customer:id,amount,note}),
 z.object({kind:z.literal('payment'),customer:id,amount,note}),
 z.object({kind:z.literal('note'),customer:id,note})
]))
async function send(e){
 try{
  const r=await fetch('https://control.msg91.com/api/v5/flow',{method:'POST',headers:{authkey:env.MSG91_AUTHKEY,'content-type':'application/json',accept:'application/json'},signal:AbortSignal.timeout(7500),
   body:JSON.stringify({template_id:env[e.lang==='kn'?'MSG91_TEMPLATE_KN':'MSG91_TEMPLATE_EN'],recipients:[{mobiles:'91'+e.phone,bill:ref(e.num),total:(e.total/100).toFixed(2),paid:(e.paid/100).toFixed(2),due:(e.due/100).toFixed(2)}]})})
  const result=await r.json()
  return r.ok&&result.type==='success'?'accepted':'failed'
 }catch{return 'unknown'}
}
export async function POST(req){
 const user=owner(req)
 if(!user)return reply({error:'auth'},401)
 if(req.headers.get('x-shop-id')!==user)return reply({error:'auth'},401)
 if(req.headers.get('x-shop')!=='counter'||!req.headers.get('content-type')?.startsWith('application/json'))return reply({error:'invalid'},403)
 const parsed=body.safeParse(await req.json().catch(()=>null))
 if(!parsed.success)return reply({error:'invalid'},400)
 const b=parsed.data,db=env.DB
 await db.prepare('INSERT OR IGNORE INTO counters(owner,rev,data) VALUES(?,0,?)').bind(user,JSON.stringify(initial(products))).run()
 const data=await read(user),{s,rev}=data
 const conflict=async()=>{
  const prior=await db.prepare('SELECT data,sms,seq FROM ledger WHERE id=? AND owner=?').bind(b.id,user).first()
  const current=await read(user)
  return prior?reply({...current,event:unpack(prior)}):reply({...current,error:'changed'},409)
 }
 if(rev!==b.rev||await db.prepare('SELECT id FROM ledger WHERE id=? AND owner=?').bind(b.id,user).first())return conflict()
 let e
 try{e=apply(s,b)}catch(err){return reply({error:err.message},422)}
 const serialized=JSON.stringify(s)
 if(new TextEncoder().encode(serialized).length>1800000)return reply({error:'limit'},400)
 let sms=e?.phone&&b.notify&&enabled(e.lang,user)?'pending':''
 // Insert the receipt only for the version used to calculate stock and balances.
 // The conditional insert and revision increment commit together or roll back together.
 const statements=[]
 if(e)statements.push(db.prepare('INSERT INTO ledger(id,owner,seq,day,customer,kind,data,sms) SELECT ?,owner,rev+1,?,?,?,?,? FROM counters WHERE owner=? AND rev=?').bind(b.id,day(e.time),e.customer,b.kind,JSON.stringify(e),sms,user,rev))
 if(b.kind==='sale' && b.collect) {
  const now=Date.now()
  statements.push(db.prepare('DELETE FROM receipt_links WHERE expires<=?').bind(now))
  statements.push(db.prepare('INSERT INTO receipt_links(digest,sale,expires) SELECT ?,?,? FROM counters WHERE owner=? AND rev=?')
   .bind(await linkDigest(b.collect),b.id,now+linkLife,user,rev))
 }
 statements.push(db.prepare('UPDATE counters SET rev=rev+1,data=? WHERE owner=? AND rev=?').bind(serialized,user,rev))
 const results=await db.batch(statements)
 if(!results.at(-1).meta.changes)return conflict()
 if(sms){
  sms=await send(e)
  await db.prepare('UPDATE ledger SET sms=? WHERE id=? AND owner=?').bind(sms,b.id,user).run().catch(()=>{})
 }
 return reply({...data,rev:rev+1,event:e?{...e,sms,seq:rev+1}:null})
}

