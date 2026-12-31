import {rateFor,mrpFor,stockAfter,label} from './weight.js'
import {upgradeShop,lineAmount,savings} from './market.js'
export const day = (date=new Date())=>new Date(+new Date(date)+19800000).toISOString().slice(0,10)
export const categories=[['Staples','ದಿನಸಿ'],['Dairy & bread','ಹಾಲು ಮತ್ತು ಬ್ರೆಡ್'],['Snacks','ತಿಂಡಿಗಳು'],['Beverages','ಪಾನೀಯಗಳು'],['Household','ಗೃಹೋಪಯೋಗಿ'],['Produce','ಹಣ್ಣು ತರಕಾರಿ'],['Spices','ಮಸಾಲೆ'],['Personal care','ವೈಯಕ್ತಿಕ ಆರೈಕೆ'],['Tobacco','ತಂಬಾಕು'],['Stationery','ಲೇಖನ ಸಾಮಗ್ರಿ']]
export const initial = products=>upgradeShop({products:structuredClone(products),customers:[],name:"Dad’s Groceries",address:'',phone:'',upi:'',next:1,categories:structuredClone(categories)})
export function amounts(lines,discount,percent){
 let subtotal=lines.reduce((a,l)=>a+lineAmount(l.rate,l.qty),0)
 let off=percent?Math.round(subtotal*discount/10000):discount
 return {subtotal,off,total:subtotal-off}
}
export const money=(p,full=false)=>"₹"+(p/100).toLocaleString('en-IN',{minimumFractionDigits:full||p%100?2:0,maximumFractionDigits:2})
export const phoneNumber=s=>s.replace(/[\s()-]/g,'').replace(/^(?:\+?91|0)(?=\d{10}$)/,'')
export const ref=n=>String(n).padStart(4,'0')
export const fail=(code)=>{throw new Error(code)}
export function apply(s,b,now=new Date()){
 const {kind,customer='',note=''}=b
 const c=s.customers.find(x=>x.id===customer)
 const e={kind,customer,note,time:now.toISOString(),name:c?.name,phone:c?.phone}
 if(kind==='settings'){
  Object.assign(s,b.settings)
 }else if(kind==='hold'){
  if(s.holds.length>=30)fail('holds')
  if(b.cart.customer&&!s.customers.some(x=>x.id===b.cart.customer))fail('customer')
  s.holds.push({id:b.id,time:e.time,cart:b.cart})
 }else if(kind==='resume'){
  const i=s.holds.findIndex(x=>x.id===b.hold)
  if(i<0)fail('changed')
  s.holds.splice(i,1)
 }else if(kind==='rates'){
  const seen=new Set()
  for(const item of b.items){
   const p=s.products.find(p=>p.sku===item.sku&&!p.hidden)
   if(!p||seen.has(item.sku))fail('invalid')
   seen.add(item.sku)
   if(p.mrp&&p.mrp<item.price)fail('mrp')
   p.price=item.price
   p.stock=item.stock
  }
 }else if(kind==='product'){
  let p=b.product, i=s.products.findIndex(a=>a.sku===b.old)
  const codes=[p.sku,p.barcode].filter(Boolean).map(x=>x.toLowerCase())
  if(s.products.some((a,j)=>j!==i&&[a.sku,a.barcode].some(v=>v&&codes.includes(v.toLowerCase()))))fail('duplicate')
  if(p.mrp&&p.mrp<p.price)fail('mrp')
  if(!s.categories[p.cat])fail('invalid')
  if(i<0) s.products.unshift({...p,img:null})
  else s.products[i]={...p,img:s.products[i].img}
 }else if(kind==='category'){
  if(s.categories.some(a=>a[0].toLowerCase()===b.en.toLowerCase()))fail('duplicate')
  s.categories.push([b.en,b.kn])
 }else if(kind==='archive'){
  let p=s.products.find(p=>p.sku===b.sku)
  if(!p)fail('invalid')
  p.hidden=!p.hidden
 }else if(kind==='customer'){
  if(b.phone&&s.customers.some(x=>x.phone===b.phone&&x!==c))fail('duplicate')
  if(c)Object.assign(c,{name:b.name,phone:b.phone})
  else s.customers.unshift({id:b.id,name:b.name,phone:b.phone,balance:0})
 }else if(kind==='sale'){
  if((customer||b.mode==='credit')&&!c)fail('customer')
  const lines=b.lines.map(l=>{
   let p=s.products.find(a=>a.sku===l.sku&&!a.hidden)
   if(!p)fail('changed')
   const rate=rateFor(p,l)
   if(!rate||rate!==l.rate)fail('changed')
   if((l.half||l.grams)&&(!Number.isInteger(l.qty)||l.qty<1))fail('invalid')
   p.stock=stockAfter(p,l)
   if(p.stock<0)fail('stock')
   return {...l,mrp:mrpFor(p,l),en:p.en,kn:p.kn,unit:l.grams?label(l.grams):p.unit}
  })
  const totals=amounts(lines,b.discount,b.percent)
  if(totals.total<=0||totals.total>1e10)fail('discount')
  const paid=b.mode==='credit'?b.paid:totals.total
  const due=totals.total-paid
  if(due<0)fail('amount')
  const tendered=b.mode==='cash'?(b.tendered??paid):paid
  if(tendered<paid)fail('cash')
  if(c)c.balance+=due
  return {...e,...totals,tendered,change:tendered-paid,saved:savings(lines,totals.off),shop:s.name,address:s.address,contact:s.phone,num:s.next++,mode:b.mode,paid,due,balance:c?.balance,lines,lang:b.lang}
 }else if(kind==='expense'){
  if(!note)fail('invalid')
  return {...e,amount:b.amount}
 }else{
  if(!c)fail('customer')
  if(kind==='payment'&&b.amount>c.balance)fail('amount')
  if(kind==='note'&&!note)fail('invalid')
  c.balance+=kind==='payment'?-b.amount:kind==='credit'?b.amount:0
  return {...e,balance:c.balance,amount:b.amount||0}
 }
 return null
}

