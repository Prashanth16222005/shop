import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,apply,amounts,day,phoneNumber} from './shop.js'
import products from './products.json' with {type:'json'}
import QRCode from './qr/index.js'
const setup=()=>{
 const s=initial(structuredClone(products))
 apply(s,{kind:'customer',name:'Test',phone:'',id:'test'})
 return s
}
const bill={kind:'sale',lang:'kn',customer:'test',paid:20000,mode:'credit',discount:1500,percent:false,lines:[{sku:'201',qty:1,half:false,rate:32000},{sku:'202',qty:1,half:false,rate:14500}]}
test('catalogue has unique codes and bilingual names',()=>{
 assert.equal(new Set(products.map(p=>p.sku)).size,117)
 assert.equal(products.filter(p=>!p.sample).length,57)
 assert.ok(products.every(p=>p.en&&p.kn&&p.stock>=0))
})
test('bill, note, credit and repayment',()=>{
 const s=setup(),e=apply(s,bill)
 assert.equal(e.total,45000)
 assert.equal(e.due,25000)
 assert.equal(e.num,1)
 assert.equal(s.products[0].stock,39)
 assert.equal(apply(s,{kind:'payment',customer:'test',amount:10000}).balance,15000)
 assert.equal(apply(s,{kind:'note',note:'ಹಾಲು',customer:'test'}).balance,15000)
 assert.equal(apply(s,{kind:'credit',amount:500,customer:'test'}).balance,15500)
 assert.throws(()=>apply(s,{kind:'payment',amount:16000,customer:'test'}),/amount/)
})
test('half pack prices and quantities',()=>{
 const s=setup(),e=apply(s,{...bill,mode:'cash',discount:0,lines:[{sku:'202',qty:1,half:true,rate:7500}]})
 assert.equal(e.total,7500)
 assert.equal(s.products[1].stock,49.5)
 assert.equal(e.due,0)
})
test('refuses stale prices, overselling and excess discounts',()=>{
 const line=bill.lines[0]
 assert.throws(()=>apply(setup(),{...bill,lines:[{...line,rate:12}]}),/changed/)
 assert.throws(()=>apply(setup(),{...bill,lines:[{...line,qty:40},{...line,half:true,rate:16000}]}),/stock/)
 assert.throws(()=>apply(setup(),{...bill,percent:true,discount:12000}),/discount/)
})
test('fractional units, 10% off and Indian day rollover',()=>{
 assert.equal(amounts([{rate:10000,qty:.25}],1000,true).total,2250)
 assert.equal(day('2026-12-29T18:30:00Z'),'2026-12-30')
 assert.equal(phoneNumber('+91 90000 00000'),'9000000000')
})
test('QR encoder accepts an escaped UPI payment request',()=>{
 let qr=new QRCode(0,0)
 qr.addData('upi://pay?pa=test%40bank&pn=Shop&am=450.00&cu=INR')
 qr.make()
 assert.ok(qr.getModuleCount()>20)
})

import {customerReceipt, linkDigest} from './receipt.js'
test('customer copy includes the current receipt only',async()=>{
 const s=setup()
 apply(s,{kind:'credit',amount:15000,customer:'test'})
 const e=apply(s,{...bill,note:'Internal only'})
 const receipt=customerReceipt(e)
 assert.equal(receipt.due,25000)
 assert.equal(e.balance,40000)
 assert.equal(receipt.lines[0].kn,products[0].kn)
 for(const field of ['note','name','phone','customer','balance','sms','seq'])assert.ok(!(field in receipt))
 assert.ok(!('sku' in receipt.lines[0]))
 const a=crypto.randomUUID()
 assert.equal(await linkDigest(a),await linkDigest(a))
 assert.notEqual(await linkDigest(a),await linkDigest(crypto.randomUUID()))
})
import {upgradeShop,byWeight,findCode} from './market.js'
import {panIndex,panTerms} from './pan-masala.js'
test('upgrades fresh and saved shops once, preserving custom prices, stock and categories',()=>{
 const s=setup()
 assert.equal(s.products.length,200)
 assert.equal(s.products.filter(p=>p.cat===panIndex(s.categories)).length,35)
 assert.equal(new Set(s.products.map(p=>p.sku)).size,200)
 assert.ok(s.products.every(p=>p.kn&&p.en))
 const old={categories:s.categories.slice(0,10).concat([['Custom','ಸ್ವಂತ']]),products:structuredClone(products),customers:[{balance:925}],next:32}
 old.products.push({sku:'701',cat:10,en:'Unrelated',unit:'Pack'})
 const v=findCode(old.products,'143');v.price=9560;v.stock=4
 upgradeShop(old);upgradeShop(old)
 assert.equal(old.products.length,201)
 assert.equal(v.price,9560);assert.equal(v.stock,4)
 assert.equal(v.kn,'ವಿಮಲ್ ಸಣ್ಣ');assert.equal(v.cat,11)
 assert.equal(old.next,32);assert.equal(old.customers[0].balance,925)
 assert.equal(findCode(old.products,'701').en,'Unrelated')
 assert.equal(findCode(old.products,'PM-701').en,'Vimal')
 assert.ok(panTerms(findCode(old.products,'127')).includes('manikchand'))
})
test('cash tender and MRP savings include the bill discount',()=>{
 const s=setup()
 const p=findCode(s.products,'201')
 apply(s,{kind:'product',old:p.sku,product:{...p,mrp:35000,barcode:'00000123'}})
 assert.equal(findCode(s.products,'00000123').sku,'201')
 const e=apply(s,{...bill,mode:'cash',tendered:50000})
 assert.equal(e.change,5000);assert.equal(e.saved,4500);assert.equal(e.total,45000)
 assert.throws(()=>apply(setup(),{...bill,mode:'cash',tendered:900}),/cash/)
 assert.throws(()=>apply(s,{kind:'product',old:'202',product:{...p,sku:'202',barcode:'00000123'}}),/duplicate/)
})
test('held cart has no effect on stock or balance until sale',()=>{
 const s=setup()
 apply(s,{kind:'hold',cart:bill,id:'h'})
 assert.equal(s.holds.length,1);assert.equal(s.customers[0].balance,0)
 assert.equal(s.products[0].stock,40)
 apply(s,{kind:'resume',hold:'h'})
 assert.equal(s.holds.length,0)
 assert.throws(()=>apply(s,{kind:'resume',hold:'h'}),/changed/)
 assert.equal(apply(s,bill).due,25000)
})
test('unpriced pouches cannot be billed, bulk prices and gram amounts work',()=>{
 const s=setup()
 const p=findCode(s.products,'701')
 assert.equal(p.stock,0);assert.equal(p.price,0)
 assert.throws(()=>apply(s,{...bill,lines:[{sku:'701',qty:1,rate:500,half:false}]}),/changed/)
 apply(s,{kind:'rates',items:[{sku:'701',price:500,stock:10}]})
 const onion=findCode(s.products,'607')
 assert.ok(byWeight(onion))
 const e=apply(s,{...bill,mode:'cash',discount:0,lines:[{sku:'607',qty:.25,rate:onion.price,half:false},{sku:'701',qty:2,rate:500,half:false}]})
 assert.equal(e.total,1875);assert.equal(onion.stock,19.75);assert.equal(p.stock,8)
})

import {unitGrams,sizes,rateFor,stockAfter,weightKey,label} from './weight.js'
const portion=(p,grams,qty=1)=>({sku:p.sku,half:false,rate:rateFor(p,{grams}),grams,qty})
const cashSale=(s,lines)=>apply(s,{...bill,mode:'cash',discount:0,lines})
test('all gram and kg items have four choices, including Kannada and custom units',()=>{
 const s=setup()
 assert.deepEqual(sizes,[250,500,750,1000])
 const weighed=s.products.filter(p=>/ (kg|g)$/.test(p.unit))
 assert.ok(weighed.length>80)
 for(const p of weighed){
  assert.equal(unitGrams(p),parseInt(p.unit)*(p.unit.endsWith('kg')?1000:1))
  for(const grams of sizes)assert.ok(rateFor({...p,price:10000},{grams})>0)
 }
 for(const unit of ['kg','ಕೆಜಿ','೧ ಕೆಜಿ','1000 ಗ್ರಾಂ','1000gm','1 kilogram','1KG'])assert.equal(unitGrams({unit}),1000)
 for(const unit of ['Pack','ml','1 L','1 pc','750 ml'])assert.equal(byWeight({unit}),false)
 assert.equal(label(750,true),'750 ಗ್ರಾಂ')
 assert.equal(label(1000,true),'1 ಕೆಜಿ')
})
test('mixed portions on a 5 kg bag preserve count, MRP, stock and receipt weights',()=>{
 const s=setup(), p=findCode(s.products,'201')
 p.mrp=35000
 const lines=sizes.map(g=>portion(p,g,g===250?2:1))
 assert.equal(new Set(lines.map(weightKey)).size,4)
 assert.deepEqual(lines.map(l=>l.rate),[1600,3200,4800,6400])
 const e=cashSale(s,lines)
 assert.equal(e.total,17600)
 assert.equal(e.saved,1650)
 assert.equal(p.stock,39.45)
 assert.deepEqual(customerReceipt(e).lines.map(l=>l.unit),['250 g','500 g','750 g','1 kg'])
})
test('supports half pricing and portions larger than the price unit',()=>{
 const s=setup(), dal=findCode(s.products,'202'), small=findCode(s.products,'609')
 assert.deepEqual(sizes.map(grams=>rateFor(dal,{grams})),[3625,7500,10875,14500])
 const before=small.stock
 const e=cashSale(s,[portion(small,250)])
 assert.equal(e.total,9000)
 assert.equal(small.stock,before-2.5)
})
test('rejects stale prices, fake weight units, sub-gram portions, fractional counts and insufficient stock',()=>{
 const s=setup(),p=findCode(s.products,'201'), l=portion(p,250)
 for(const bad of [{rate:1},{half:true},{grams:1.5},{grams:0},{sku:'301'},{qty:1.5}]){
  assert.throws(()=>cashSale(s,[{...l,...bad}]))
 }
 p.stock=.1
 assert.throws(()=>cashSale(s,[portion(p,750)]),/stock/)
})
test('repeated sales do not round away stock for small or non-divisible pack sizes',()=>{
 for(const [unit,stock,g,n] of [['52 g',125,250,26],['5 kg',1,1,5000],['70 g',50,500,7]]){
  const p={unit,stock}
  for(let i=0;i<n;i++)p.stock=stockAfter(p,{qty:1,grams:g})
  assert.equal(p.stock,0)
 }
})
