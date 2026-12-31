"use client"
import React,{useState as state,useEffect,useRef} from 'react'
import {unitGrams,weightKey,inUnits,rateFor,mrpFor,label as portionLabel} from '../lib/weight.js'
import {byWeight,findCode,savings,lineAmount} from '../lib/market.js'
import {CashPanel,CameraReader,Ticket,Weight} from './CounterTools.jsx'
import { Pause, Play, Camera, ShoppingBasket, Package, BookOpen, ChartNoAxesCombined, Settings, Plus, Minus, Search, ScanBarcode, Star, Wheat, Milk, Cookie, Coffee, SprayCan, Apple, Soup, Heart, Box, Pencil, LayoutGrid, ChevronDown, ChevronRight, Trash2, X, UserRoundPlus, UserRound, Banknote, QrCode, ReceiptText, Check, CircleCheck, Printer, MessageCircle, Copy, Download, RefreshCw, TriangleAlert, NotebookPen, Store, List, Phone, Percent, Wallet, CirclePlus, IndianRupee, Archive, RotateCcw, CheckCheck, Languages, Share2 } from 'lucide-react'
import {amounts,day,money,phoneNumber,ref} from '../lib/shop.js'
import {panIndex,panTerms} from '../lib/pan-masala.js'
import QRCode from '../lib/qr/index.js'
const icons=[Wheat,Milk,Cookie,Coffee,SprayCan,Apple,Soup,Heart,Box,Pencil]
const blank={lines:[],customer:'',discount:'',percent:false,mode:'cash',paid:'',note:''}
const errors={
 holds:['Resume a held bill before holding another.','ಮೊದಲು ಒಂದು ಕಾಯ್ದಿರಿಸಿದ ಬಿಲ್ ತೆರೆಯಿರಿ.'],
 mrp:['Selling price exceeds MRP. Update MRP in Inventory.','ಮಾರಾಟ ಬೆಲೆ MRP ಗಿಂತ ಹೆಚ್ಚು. ದಾಸ್ತಾನಿನಲ್ಲಿ MRP ಬದಲಿಸಿ.'],
 cash:['Cash is short. Use Khata for part payment.','ನಗದು ಕಡಿಮೆ. ಭಾಗಶಃ ಪಾವತಿಗೆ ಖಾತೆ ಬಳಸಿ.'],
 auth:['Sign in again to access your shop.','ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.'],
 changed:['The shop changed on another device. Review and try again.','ಇನ್ನೊಂದು ಸಾಧನದಲ್ಲಿ ಬದಲಾವಣೆ ಆಗಿದೆ. ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'],
 stock:['Not enough stock. Check inventory.','ಸಾಕಷ್ಟು ದಾಸ್ತಾನು ಇಲ್ಲ.'],
 amount:['Check the payment against the balance.','ಬಾಕಿ ಮತ್ತು ಪಾವತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.'],
 discount:['Discount must be less than the subtotal.','ರಿಯಾಯಿತಿ ಮೊತ್ತಕ್ಕಿಂತ ಕಡಿಮೆ ಇರಬೇಕು.'],
 invalid:['Please check the details you entered.','ನಮೂದಿಸಿದ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.'],
 duplicate:['This code, number or category already exists.','ಈ ಕೋಡ್, ಸಂಖ್ಯೆ ಅಥವಾ ವರ್ಗ ಈಗಾಗಲೇ ಇದೆ.'],
 customer:['Select a customer for credit.','ಸಾಲಕ್ಕಾಗಿ ಗ್ರಾಹಕರನ್ನು ಆಯ್ಕೆಮಾಡಿ.'],
 phone:['Enter a valid 10-digit mobile number.','ಸರಿಯಾದ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನೀಡಿ.'],
 limit:['Shop storage limit reached. Export your data.','ಸಂಗ್ರಹ ಮಿತಿ ತಲುಪಿದೆ. ಡೇಟಾ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.'],
 network:['Could not confirm. Check your connection and sales before retrying.','ಖಚಿತವಾಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುವ ಮೊದಲು ಸಂಪರ್ಕ ಮತ್ತು ಮಾರಾಟ ಪರಿಶೀಲಿಸಿ.']
}
const paise=x=>Math.round(Number(x||0)*100)
const match=(q,...fields)=>q.toLowerCase().trim().split(/\s+/).every(w=>fields.join(' ').toLowerCase().includes(w))
const when=(date,kn)=>new Date(date).toLocaleString(kn?'kn-IN':'en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})
const key=()=>crypto.randomUUID()
function unit(u,k){return !k?u:u.replace('Bunch','ಕಟ್ಟು').replace('Pouch','ಪೌಚ್').replace('Pack','ಪ್ಯಾಕ್').replace('Sachet','ಸ್ಯಾಶೆ').replace('kg','ಕೆಜಿ').replace(' g',' ಗ್ರಾಂ').replace('ml','ಮಿಲಿ').replace(' L',' ಲೀ').replace(/pcs?/,'ನಗ')}
function download(filename,data){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function csv(filename,rows){
 download(filename+'.csv','\uFEFF'+rows.map(row=>row.map(v=>{let a=String(v??'');return '"'+(/^[=+@\-\t\r]/.test(a)?"'":"")+a.replaceAll('"','""')+'"'}).join(',')).join('\r\n'))
}
async function historyRows(query){
 let rows=[],before=''
 for(;;){
  const r=await fetch('/api/shop?history=1&'+query+'&before='+before)
  if(!r.ok)throw Error('network')
  const {rows:page}=await r.json();rows.push(...page)
  if(page.length<150)return rows
  before=page.at(-1).seq
 }
}
function QR({uri}){
 const q=new QRCode(0,0);q.addData(uri);q.make()
 let d='';q.modules.forEach((row,y)=>row.forEach((on,x)=>{if(on)d+='M'+x+' '+y+'h1v1h-1z'}))
 return <svg className="qr" viewBox={'-4 -4 '+(q.moduleCount+8)+' '+(q.moduleCount+8)} shapeRendering="crispEdges"><path d={d}/></svg>
}
function Basket(){
 return <svg className="art" viewBox="0 0 180 136" fill="none">
 <ellipse cx="89" cy="119" rx="61" ry="6" fill="#e6f2ee"/><circle cx="90" cy="68" r="56" fill="#edf8f4"/>
 <path d="M28 51h10m-5-5v10m107 29h10m-5-5v10M116 9v8m-4-4h8" stroke="#53b899" strokeWidth="2.5" strokeLinecap="round"/><circle cx="46" cy="93" r="3" fill="#f7ba48"/><circle cx="143" cy="39" r="3.5" fill="#ffc758"/>
 <g strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round"><g transform="rotate(13 110 57)"><rect x="97" y="32" width="22" height="52" rx="5" fill="#fff" stroke="#529b89"/><rect x="100" y="26" width="16" height="8" rx="2" fill="#9bdbc9" stroke="#529b89"/><path d="M98 49h20v16H98z" fill="#ffd477"/></g>
 <path d="M72 73C54 57 41 35 53 28Q66 20 80 56L86 70" fill="#ffdb8c" stroke="#dfa045"/><path d="M66 32l-7 8m14 2-7 8m13 2-7 8" stroke="#dfa045"/>
 <path d="M88 65Q66 49 82 43Q85 23 97 43Q109 44 95 64M114 71Q112 48 133 48Q133 68 114 71Z" fill="#77c7a4" stroke="#399a7b"/>
 <path d="M45 69h90l-10 41q-1 6-8 6H63q-7 0-8-6z" stroke="#27866e" fill="#b6e7d8"/><rect x="40" y="61" width="100" height="12" rx="5" fill="#69c5a9" stroke="#27866e"/>
 <path d="M69 84l3 20m18-20v20m21-20-3 20" stroke="#489e87" strokeWidth="6"/>
 <path d="M64 66l20-33m32 33L96 33" stroke="#237c65" strokeWidth="7"/>
 <path d="M64 66l20-33m32 33L96 33" stroke="white" strokeWidth="3"/></g></svg>
}
function Photo({p}){const Icon=icons[p.cat]||Package;return p.img!=null?<img className="photo" alt="" src={'/goods/'+p.img+'.webp'}/>:<span className={'fallback hue'+p.cat%4}><Icon/></span>}
function Dialog({title,close,children}){
 const el=useRef(null)
 useEffect(()=>{let d=el.current;d.showModal();return()=>d.close()},[])
 return <dialog ref={el} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===el.current)close()}}><div className="modal"><div className="row between head"><h2>{title}</h2><button className="icon" aria-label="Close" onClick={close}><X/></button></div>{children}</div></dialog>
}
function Input({label,...props}){return <label className="field">{label}<input {...props}/></label>}
function SearchBox({value,set,placeholder,onEnter,barcode,onScan,searchRef}){
 return <div className="search row"><Search/><input ref={searchRef} type="search" aria-label={placeholder} value={value} placeholder={placeholder} onChange={e=>set(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();onEnter?.()}}}/>{barcode&&<button className="icon scan" title={barcode} onClick={onScan||onEnter}><ScanBarcode/></button>}</div>
}
export default function Shop({signInPath}){
 const [cash,setCash]=state(''), [camera,setCamera]=state(false), [code,setCode]=state('')
 const searchRef=useRef(null)
 const [rateQuery,setRateQuery]=state('')
 const [rateRows,setRateRows]=state([])
 const [login,setLogin]=state(false), [collect,setCollect]=state('')
 const identity=useRef('')
 const link=collect?window.location.origin+'/receipt#'+collect:''
 const [data,D]=state(null),[kn,K]=state(false),[tab,T]=state(0),[modal,M]=state(''),[cart,C]=state(blank),[show,S]=state(false),[q,Q]=state(''),[cat,A]=state(-1),[fav,F]=state([]),[list,L]=state(false),[notice,N]=state(''),[busy,B]=state(false),[offline,O]=state(false),[product,P]=state(null),[edit,E]=state(null),[account,H]=state(''),[filter,V]=state('all'),[date,G]=state(''),[rows,R]=state(null),[receipt,U]=state(null),[lang,Y]=state('en'),[lookup,J]=state(''),[entry,I]=state('credit'),[origin,W]=state(''),[notify,Z]=state(true),[retry,again]=state(0)
 const lock=useRef(false),timer=useRef(null),rev=useRef(-1),draft=useRef(''),editRev=useRef(-1)
 const t=(a,b)=>kn?b:a, tx=a=>a[+kn], name=p=>kn?p.kn:p.en
 const flash=v=>{N(v);clearTimeout(timer.current);timer.current=setTimeout(()=>N(''),4000)}
 const error=code=>flash(tx(errors[code]||errors.network))
 function update(result){
  if(!result.s)return
  if(identity.current&&result.shopId!==identity.current){location.reload();return}
  if(!identity.current){
   identity.current=result.shopId
   try{const saved=JSON.parse(sessionStorage['draft-'+result.shopId]||'null');if(saved){C(saved.cart);draft.current=saved.id}}catch{}
  }
  if(result.rev>=rev.current){rev.current=result.rev;D(result)}
 }
 async function sync(){
  if(lock.current)return
  try{const r=await fetch('/api/shop?rev='+rev.current,{cache:'no-store',headers:{'X-Shop-ID':identity.current}})
   if(r.status===401){setLogin(true);return}
   if(!r.ok)throw Error()
   setLogin(false)
   const result=await r.json();if(!lock.current)update(result);O(false)
  }catch{O(true)}
 }
 useEffect(()=>{
  try{K(localStorage.kn==='1');F(JSON.parse(localStorage.favourites||'[]'));L(localStorage.layout==='list')}catch{}
  G(day());sync()
  const refresh=()=>{if(!document.hidden)sync()}
  const id=setInterval(refresh,15000);window.addEventListener('focus',refresh)
  return()=>{clearInterval(id);window.removeEventListener('focus',refresh)}
 },[])
 useEffect(()=>{document.documentElement.lang=kn?'kn':'en'},[kn])
 useEffect(()=>{
  if(!data||(tab!==3&&!(tab===2&&account)))return
  let live=true;R(null)
  historyRows(tab===2?'customer='+account:'day='+date).then(a=>{if(live)R(a)}).catch(()=>{if(live)R(false)})
  return()=>{live=false}
 },[tab,account,date,data?.rev,retry])
 useEffect(()=>{
  if(!data||login||tab!==0||modal||busy)return
  function shortcut(e){
   if(e.key==='F2'){e.preventDefault();S(false);requestAnimationFrame(()=>{searchRef.current?.focus();searchRef.current?.select()})}
   if(e.key==='F9'){e.preventDefault();checkout()}
   if(e.key==='F8'){e.preventDefault();if(cart.lines.length)hold();else open('held')}
  }
  document.addEventListener('keydown',shortcut)
  return ()=>document.removeEventListener('keydown',shortcut)
 })
 function change(changes,reset=false){
  const next=reset?blank:{...cart,...changes};draft.current=key()
  C(next);try{sessionStorage['draft-'+identity.current]=JSON.stringify({cart:next,id:draft.current})}catch{}
 }
 function go(i){T(i);Q('');A(-1);H('');V('all');S(false);M('');N('')}
 function open(m){N('');editRev.current=rev.current;M(m)}
 function close(){if(!lock.current){N('');M('');if(modal==='receipt'&&window.innerWidth>780)requestAnimationFrame(()=>searchRef.current?.focus())}}
 async function save(b,done,id=key()){
  if(lock.current)return false
  lock.current=true;B(true);N('')
  try{
   const r=await fetch('/api/shop',{method:'POST',headers:{'Content-Type':'application/json','X-Shop':'counter','X-Shop-ID':identity.current},body:JSON.stringify({...b,id,rev:editRev.current})})
   if(r.status===401){setLogin(true);return false}
   const result=await r.json()
   update(result)
   if(!r.ok){error(result.error);if(result.error==='changed')M('');return}
   O(false);M('');done?.(result.event,id,result.s);return true
  }catch{error('network')}finally{lock.current=false;B(false)}
 }
 if(login)return <main className="guest"><section className="panel login">
 <img src="/favicon.svg" width="60" alt=""/><h1>Dad’s Groceries</h1>
 <p>Sign in with the same ChatGPT account on your phone and laptop to open your bills and khata.</p>
 <p lang="kn">ಬಿಲ್ ಮತ್ತು ಖಾತೆ ಪುಸ್ತಕ ನೋಡಲು ಮೊಬೈಲ್ ಮತ್ತು ಲ್ಯಾಪ್‌ಟಾಪ್‌ನಲ್ಲಿ ಒಂದೇ ChatGPT ಖಾತೆಯಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ.</p>
 <a className="primary wide" href={signInPath} target="_top">Sign in · ಸೈನ್ ಇನ್ ಮಾಡಿ</a>
 </section></main>
 if(!data)return <div className="loading stack"><img src="/favicon.svg" width="52" alt=""/>{offline?<><p>{t('Reconnect to load your shop.','ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ.')}</p><button onClick={sync}><RefreshCw/>{t('Try again','ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ')}</button></>:t('Opening your shop…','ಅಂಗಡಿ ತೆರೆಯಲಾಗುತ್ತಿದೆ…')}</div>
 const s=data.s,products=s.products,customers=s.customers,customer=customers.find(x=>x.id===cart.customer),person=customers.find(x=>x.id===account)
 const labels=[t('Billing','ಬಿಲ್ಲಿಂಗ್'),t('Inventory','ದಾಸ್ತಾನು'),t('Khata Book','ಖಾತೆ ಪುಸ್ತಕ'),t('Sales','ಮಾರಾಟ')]
 const modes={cash:t('Cash','ನಗದು'),upi:'UPI',credit:t('Khata','ಖಾತೆ')}
 const kinds={sale:t('Bill','ಬಿಲ್'),credit:t('Credit given','ಸಾಲ ನೀಡಿದ್ದು'),payment:t('Payment received','ಹಣ ಸ್ವೀಕರಿಸಿದ್ದು'),note:t('Note','ಟಿಪ್ಪಣಿ'),expense:t('Expense','ಖರ್ಚು')}
 const find=sku=>products.find(p=>p.sku===sku)
 const {lines,mode}=cart,totals=amounts(lines,paise(cart.discount),cart.percent)
 const saved=savings(lines.map(l=>({...l,mrp:mrpFor(find(l.sku),l)})),totals.off)
 const total=totals.total,due=mode==='credit'?total-paise(cart.paid):0
 const used=(p,skip=null)=>lines.filter(l=>l!==skip&&l.sku===p.sku).reduce((a,l)=>a+inUnits(p,l),0)
 const available=(p,skip)=>Math.max(0,Math.round((p.stock-used(p,skip))*unitGrams(p)*1e6)/1e6)
 function setLine(p,half,qty,grams,replace=null){
  if(!p||p.hidden)return error('changed')
  if(!p.price)return editProduct(p)
  const line={sku:p.sku,half,qty,...(grams?{grams}:{})}
  const rate=rateFor(p,line)
  if((half||grams)&&!Number.isInteger(qty))return error('invalid')
  const next=lines.filter(l=>l!==replace)
  const index=next.findIndex(l=>weightKey(l)===weightKey(line))
  if(replace&&index>=0)line.qty+=next[index].qty
  if(qty>0){
   if(!rate||index>=0&&next[index].rate!==rate)return error('changed')
   next[index<0?next.length:index]={...line,rate}
   if(next.filter(l=>l.sku===p.sku).reduce((a,l)=>a+inUnits(p,l),0)>p.stock+1e-8)return error('stock')
  }else if(index>=0)next.splice(index,1)
  change({lines:next});M('')
 }
 function hold(){
  if(!lines.length||busy)return
  editRev.current=rev.current
  save({kind:'hold',cart},()=>{change({},true);Q('');S(false);flash(t('Bill held · stock unchanged','ಬಿಲ್ ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ · ದಾಸ್ತಾನು ಬದಲಾಗಿಲ್ಲ'))})
 }
 function resume(h){
  if(lines.length||cart.customer||cart.note||cart.discount)return flash(t('Hold or clear the current bill first.','ಮೊದಲು ಈಗಿನ ಬಿಲ್ ಕಾಯ್ದಿರಿಸಿ ಅಥವಾ ತೆರವುಗೊಳಿಸಿ.'))
  save({kind:'resume',hold:h.id},()=>{change(h.cart);Q('');S(true);flash(t('Bill resumed','ಬಿಲ್ ಮತ್ತೆ ತೆರೆಯಲಾಗಿದೆ'))})
 }
 function enterCode(raw,search=false){
  const input=raw.trim()
  if(!input)return openScanner()
  const p=findCode(active,input)||(search&&!/^\d+$/.test(input)&&filtered.length===1?filtered[0]:null)
  if(!p){setCode(input);setCamera(false);open('sku');flash(t('Code not linked. Enter it under Inventory or add a product.','ಕೋಡ್ ಸಿಗಲಿಲ್ಲ. ದಾಸ್ತಾನಿನಲ್ಲಿ ಸೇರಿಸಿ.'));return}
  if(!p.price){Q('');return editProduct(p)}
  if(!p.stock)return error('stock')
  if(byWeight(p)&&(p.stock<1||search&&!findCode(active,input)))weigh(p)
  else add(p)
  Q('');setCode('')
 }
 function openScanner(){setCode(q);setCamera(false);open('sku')}
 function weigh(p,l=null){P(p);E(l);open('weight')}
 function saveWeight(grams,count){
  setLine(product,false,count,grams,edit)
 }
 const add=(p,half=false)=>setLine(p,half,1+(lines.find(l=>l.sku===p.sku&&l.half===half&&!l.grams)?.qty||0))
 function editPortion(p,l){
  P(p);E(l);open(byWeight(p)?'weight':'qty')
 }
 function checkout(){
  if(!lines.length)return
  if(total<=0||paise(cart.discount)<0)return error('discount')
  if(mode==='credit'&&!customer){J('');return open('select')}
  if(due<0||due>total)return error('amount')
  if(lines.some(l=>{const p=find(l.sku);return !p||p.hidden||l.rate!==rateFor(p,l)}))return error('changed')
  if(lines.some(l=>used(find(l.sku))>find(l.sku).stock+1e-8))return error('stock')
  setCash('');Y(kn?'kn':'en');Z(true);setCollect('');open('review')
 }
 async function finish(){
  if(lock.current)return
  if(mode==='cash'&&cash!==''&&paise(cash)<total)return error('cash')
  const openChat=!!customer?.phone&&notify&&!data.sms[lang]
  const win=openChat?window.open('about:blank','_blank'):null
  if(win)win.opener=null
  const success=await save({...cart,kind:'sale',lang,tendered:mode==='cash'&&cash!==''?paise(cash):undefined,collect:collect||undefined,notify:notify&&!!customer?.phone,paid:paise(cart.paid),discount:paise(cart.discount)},e=>{
   change({},true);S(false);Q('');U(e);M('receipt')
   if(win&&!win.closed&&e.phone&&!e.sms){
    try{win.location.replace('https://wa.me/91'+e.phone+'?text='+encodeURIComponent(receiptText(e,lang==='kn')))}catch{win.close()}
   }
  },draft.current||key())
  if(!success&&win&&!win.closed)win.close()
 }
 function newCustomer(c,from){E(c);W(from);open('customer')}
 function editProduct(p,barcode=''){setCode(barcode);P(p);open('product')}
 function editEntry(k){I(k);open('entry')}
 const active=products.filter(p=>!p.hidden)
 const panCat=panIndex(s.categories)
 const panProducts=active.filter(p=>p.cat===panCat)
 function openRates(){setRateQuery('');setRateRows(cat===panCat?panProducts:active.filter(p=>cat<0||p.cat===cat));open('rates')}
 function saveRates(values){
  const items=[]
  for(const [i,p] of rateRows.entries()){
   const entered=values['price'+i], count=values['stock'+i]
   if(!entered&&!count)continue
   const price=paise(entered),stock=Number(count||0)
   if(!price){flash(name(p)+' · '+t('Enter a price','ಬೆಲೆ ನಮೂದಿಸಿ'));return}
   if(p.price!==price||p.stock!==stock)items.push({sku:p.sku,price,stock})
  }
  if(!items.length){close();return}
  save({kind:'rates',items},()=>flash(t('Updated products','ತಿದ್ದಿದ ವಸ್ತುಗಳು')+' · '+items.length))
 }
 const ratesButton=<button className="outline" disabled={!active.some(p=>cat<0||p.cat===cat)} onClick={openRates}><Pencil/>{t('Prices & stock','ಬೆಲೆ ಮತ್ತು ದಾಸ್ತಾನು')}</button>
 const filtered=products.filter(p=>(tab===1?filter==='hidden'?p.hidden:!p.hidden&&(filter==='all'||filter==='low'&&p.price>0&&p.stock<=5||filter==='unset'&&!p.price||filter==='sample'&&p.sample):!p.hidden)&&(cat===-1||cat===-2&&fav.includes(p.sku)||p.cat===cat)&&match(q,p.sku,p.en,p.kn,p.unit,p.barcode||'',p.cat===panCat?panTerms(p):''))
 const customerList=(q)=>customers.filter(c=>match(q,c.name,c.phone))
 const debt=customers.reduce((a,c)=>a+c.balance,0)
 const searchText=t('Scan barcode or search products','ಬಾರ್‌ಕೋಡ್ ಅಥವಾ ವಸ್ತು ಹುಡುಕಿ')
 const customerText=t('Search by name or mobile number','ಹೆಸರು ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಹುಡುಕಿ')
 const nothing=<div className="empty"><Search/>{t('No matches found','ಯಾವುದೂ ಸಿಗಲಿಲ್ಲ')}</div>
 const sendButton=(label=t('Save','ಉಳಿಸಿ'))=><button disabled={busy} className="primary wide" type="submit">{busy?t('Saving…','ಉಳಿಸಲಾಗುತ್ತಿದೆ…'):label}</button>
 const form=fn=>e=>{e.preventDefault();fn(Object.fromEntries(new FormData(e.currentTarget)))}
 const catSelect=<select value={cat} onChange={e=>A(+e.target.value)} aria-label={t('Category','ವರ್ಗ')}><option value="-1">{t('All items','ಎಲ್ಲಾ ವಸ್ತುಗಳು')}</option>{s.categories.map((a,i)=><option key={i} value={i}>{tx(a)}</option>)}</select>
 const addProduct=<button className="outline" onClick={()=>editProduct(null)}><Plus/>{t('Add product','ವಸ್ತು ಸೇರಿಸಿ')}</button>
 const addCustomer=<button className="outline" onClick={()=>newCustomer(null,'book')}><UserRoundPlus/>{t('Add customer','ಗ್ರಾಹಕ ಸೇರಿಸಿ')}</button>
 const accountRow=(c,select)=><button className="line" key={c.id} onClick={()=>select(c)}><span className="avatar"><UserRound/></span><span className="grow"><b>{c.name}</b><small>{c.phone}</small></span><b className={c.balance?'orange':'green'}>{money(c.balance)}</b><ChevronRight/></button>
 const history=rows===null?<p>{t('Loading…','ಲೋಡ್ ಆಗುತ್ತಿದೆ…')}</p>:rows===false?<button onClick={()=>again(retry+1)}><RefreshCw/>{t('Retry','ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ')}</button>:!rows.length?<div className="empty"><NotebookPen/>{t('No entries yet','ಇನ್ನೂ ದಾಖಲೆಗಳಿಲ್ಲ')}</div>:rows.map(e=>{
 const sale=e.kind==='sale'
 const content=<><span className="avatar">{sale?<ReceiptText/>:e.kind==='payment'?<Banknote/>:<NotebookPen/>}</span><span className="grow"><b>{sale?kinds.sale+' #'+ref(e.num)+' · '+modes[e.mode]:kinds[e.kind]}</b>{e.name&&tab===3&&<div>{e.name}</div>}{e.note&&<div className="note">{e.note}</div>}<small>{when(e.time,kn)}</small></span><span className="right"><b className={e.kind==='payment'?'green':e.kind==='credit'||e.kind==='expense'?'orange':''}>{sale?money(e.total):e.amount?money(e.amount):''}</b>{e.due>0&&<small className="orange">{t('Due','ಬಾಕಿ')} {money(e.due)}</small>}{tab===2&&e.balance!=null&&<small>{t('Balance','ಬಾಕಿ')} {money(e.balance)}</small>}</span>{sale&&<ChevronRight/>}</>
 return sale?<button key={e.seq} className="line" onClick={()=>{setCollect('');U(e);Y(e.lang);open('receipt')}}>{content}</button>:<div key={e.seq} className="line">{content}</div>
 })
 const sum=(kind,field='amount',mode)=>rows?rows.reduce((a,r)=>a+(r.kind===kind&&(!mode||r.mode===mode)?r[field]:0),0):0
 const switcher=<div className="toggle">{['English','ಕನ್ನಡ'].map((v,i)=><button className={kn===!!i?'on':''} key={v} onClick={()=>{K(!!i);localStorage.kn=i}}>{v}</button>)}</div>
 const dialog=(title,body)=><Dialog title={title} close={close}>{body}{notice&&<div role="alert" className="alert">{notice}</div>}</Dialog>

 const receiptText=(e,k)=>{
  const a=(x,y)=>k?y:x
  return [e.shop,e.address,e.contact,a('Bill','ಬಿಲ್')+' #'+ref(e.num)+' · '+when(e.time,k),e.name,
   ...e.lines.map(l=>(k?l.kn:l.en)+' ('+(l.half?'½ × ':'')+unit(l.unit,k)+') '+l.qty+' × '+money(l.rate)+' = '+money(lineAmount(l.rate,l.qty))),
   e.off?a('Discount','ರಿಯಾಯಿತಿ')+' −'+money(e.off):'',a('Total','ಒಟ್ಟು')+' '+money(e.total,true),a('Paid','ಪಾವತಿ')+' '+money(e.paid,true)+' · '+(e.mode==='upi'?'UPI':e.mode==='credit'?a('Khata','ಖಾತೆ'):a('Cash','ನಗದು')),e.change?a('Cash received','ಪಡೆದ ನಗದು')+' '+money(e.tendered)+' · '+a('Change','ಚಿಲ್ಲರೆ')+' '+money(e.change):'',e.saved?a('You saved','ನಿಮ್ಮ ಉಳಿತಾಯ')+' '+money(e.saved):'',e.due?a('Due on bill','ಈ ಬಿಲ್ ಬಾಕಿ')+' '+money(e.due):'',e.balance>0?a('Khata balance at billing','ಬಿಲ್ ಸಮಯದ ಒಟ್ಟು ಬಾಕಿ')+' '+money(e.balance):'',a('Thank you!','ಧನ್ಯವಾದಗಳು!')].filter(Boolean).join('\n')
 }
 const share=(text,phone)=><div className="row wrap share">
  <a className="primary" href={'https://wa.me/'+(phone?'91'+phone:'')+'?text='+encodeURIComponent(text)} target="_blank" rel="noopener noreferrer"><MessageCircle/>WhatsApp</a>
  <a className="outline" href={'sms:'+(phone?'+91'+phone:'')+(typeof navigator!=='undefined'&&/iPhone|iPad/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(text)}><Phone/>SMS</a>
  <button className="outline" onClick={async()=>{try{await navigator.clipboard.writeText(text);flash(t('Copied','ನಕಲಿಸಲಾಗಿದೆ'))}catch{window.prompt(t('Copy','ನಕಲಿಸಿ'),text)}}}><Copy/>{t('Copy','ನಕಲಿಸಿ')}</button>
 </div>
 const receiptLang=<div className="row between"><b>{t('Receipt language','ಬಿಲ್ ಭಾಷೆ')}</b><div className="toggle"><button className={lang==='en'?'on':''} onClick={()=>Y('en')}>English</button><button className={lang==='kn'?'on':''} onClick={()=>Y('kn')}>ಕನ್ನಡ</button></div></div>
 const auto=data.sms[lang]&&customer?.phone
 const receiptQR=collect?<div className="collect">
   <b>{t('Scan to get this bill','ಬಿಲ್ ಪಡೆಯಲು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ')}</b>
   <QR uri={link}/>
   <p>{t('Anyone with this code can see this receipt for 15 minutes after checkout.','ಈ ಕೋಡ್ ಇದ್ದವರು ಬಿಲ್ ಮಾಡಿದ ನಂತರ 15 ನಿಮಿಷ ರಸೀದಿ ನೋಡಬಹುದು.')}</p>
   <a className="text" href={link} target="_blank" rel="noreferrer">{t('Open customer view','ಗ್ರಾಹಕರ ಪರದೆ ತೆರೆಯಿರಿ')}</a>
 </div>:null
 
 const nav=<nav>{[ShoppingBasket,Package,BookOpen,ChartNoAxesCombined].map((Icon,i)=><button key={i} className={tab===i?'active':''} onClick={()=>go(i)}><Icon/>{labels[i]}</button>)}</nav>
 const qtyBtn=(l,p)=><div className="qty row"><button aria-label="Minus" onClick={()=>setLine(p,l.half,l.qty-1,l.grams)}><Minus/></button><button className="number" onClick={()=>editPortion(p,l)}>{l.qty}</button><button aria-label="Plus" onClick={()=>setLine(p,l.half,l.qty+1,l.grams)}><Plus/></button></div>
 return <>
 <header><div className="brand row"><img src="/favicon.svg" alt=""/><strong>{kn&&s.name==='Dad’s Groceries'?'ಡ್ಯಾಡ್ಸ್ ಕಿರಾಣಿ':s.name}</strong></div>{nav}<div className="row tools">{switcher}<button title={t('Settings','ಸೆಟ್ಟಿಂಗ್‌ಗಳು')} className="icon settings" onClick={()=>open('settings')}><Settings/></button></div></header>
 {offline&&<button className="offline" onClick={sync}><RefreshCw/>{t('Offline · Reconnect to save','ಸಂಪರ್ಕವಿಲ್ಲ · ಪುನಃ ಸಂಪರ್ಕಿಸಿ')}</button>}
 {notice&&!modal&&<div className="toast" role="alert">{notice}</div>}
 {tab===0?<main className={'pos'+(show?' opened':'')}>
 <section className="catalog">
 <div className="row between heading"><h1>{t('Products','ವಸ್ತುಗಳು')} <span className="count">{filtered.length}</span></h1><div className="row">{addProduct}<div className="toggle views">{[LayoutGrid,List].map((Icon,i)=><button key={i} title={i?t('List','ಪಟ್ಟಿ'):t('Grid','ಗ್ರಿಡ್')} className={list===!!i?'on':''} onClick={()=>{L(!!i);localStorage.layout=i?'list':'grid'}}><Icon/></button>)}</div></div></div>
 <SearchBox searchRef={searchRef} placeholder={searchText} value={q} set={Q} barcode={t('Scan barcode','ಬಾರ್‌ಕೋಡ್ ಸ್ಕ್ಯಾನ್')} onScan={openScanner} onEnter={()=>enterCode(q,true)}/>
 <div className="cats">{[-1,panCat,-2,0,1,2].map(i=>{const Icon=i===-1?LayoutGrid:i===-2?Star:i===panCat?Package:icons[i];return <button key={i} className={cat===i?'selected':''} onClick={()=>{A(i);Q('')}}><Icon/>{i===-1?t('All items','ಎಲ್ಲಾ ವಸ್ತುಗಳು'):i===-2?t('Favourites','ಮೆಚ್ಚಿನ'):tx(s.categories[i])}</button>})}<button onClick={()=>open('categories')} className={cat>2&&cat!==panCat?'selected':''}>{cat>2&&cat!==panCat?tx(s.categories[cat]):t('More','ಇನ್ನಷ್ಟು')}<ChevronDown/></button></div>
 {cat===panCat&&<div className="row between panbar"><p>{t('Tap an unpriced item to set it up.','ಬೆಲೆ ಸೇರಿಸಲು ವಸ್ತುವನ್ನು ಒತ್ತಿ.')}</p>{ratesButton}</div>}
 <div className="scroll" key={cat+q}><div className={list?'list':'grid'}>{filtered.map(p=>{
  const n=used(p),star=fav.includes(p.sku)
  return <article key={p.sku} className={'card'+(n?' chosen':'')+(p.stock===0?' out':'')+(byWeight(p)&&p.stock>0?' weighted':'')}>
  <button className="pick" disabled={!p.stock&&!!p.price} onClick={()=>!p.price?editProduct(p):byWeight(p)?weigh(p):p.stock>=1?add(p):p.half&&p.stock>=.5?add(p,true):(P(p),E(null),open('qty'))}>
  {p.cat===panCat&&p.img==null?<span className={'packCode color'+(p.sku.charCodeAt(p.sku.length-1)%4)}><Package/>#{p.sku}</span>:<Photo p={p}/>}<span className="info"><b>{name(p)}</b><small>{unit(p.unit,kn)}</small></span>
  {p.price?<span className="cost">{money(p.price)}{p.mrp>p.price&&<del>{money(p.mrp)}</del>}</span>:<span className="setprice">{t('Set price','ಬೆಲೆ ಸೇರಿಸಿ')}</span>}
  {!p.price?<span className="plus"><Pencil/></span>:p.stock>0?<span className="plus"><Plus/></span>:<small className="orange">{t('Sold out','ಖಾಲಿ')}</small>}</button>
  <button className={'star'+(star?' starred':'')} title={t('Favourite','ಮೆಚ್ಚಿನ')} aria-pressed={star} onClick={()=>{const next=star?fav.filter(x=>x!==p.sku):[...fav,p.sku];F(next);localStorage.favourites=JSON.stringify(next)}}><Star/></button>
  {p.price>0&&p.stock>0&&byWeight(p)&&<button className="weigh" aria-label={t('Weigh ','ತೂಕ ')+name(p)} onClick={()=>weigh(p)}>{t('Weight','ತೂಕ')}</button>}
  {n>0&&<span className="badge">{byWeight(p)?portionLabel(Math.round(n*unitGrams(p)*1000)/1000,kn):+n.toFixed(3)}</span>}
  </article>
 })}</div>{!filtered.length&&(cat===-2&&!q?<div className="empty"><Star/>{t('Tap the star on a product to keep it here.','ಮೆಚ್ಚಿನ ವಸ್ತುವಿನ ನಕ್ಷತ್ರ ಒತ್ತಿರಿ.')}</div>:nothing)}</div>
 </section>
 <aside>
 <div className="row between billhead"><h2><ReceiptText/>{t('Current bill','ಈಗಿನ ಬಿಲ್')} <span className="billno">#{ref(s.next)}</span></h2><div className="row"><button className="icon" title={t('Clear bill','ಬಿಲ್ ತೆರವುಗೊಳಿಸಿ')} disabled={!lines.length&&!customer&&!cart.note&&!cart.discount} onClick={()=>open('clear')}><Trash2/></button><button className="mobile icon" aria-label={t('Back to products','ವಸ್ತುಗಳಿಗೆ ಹಿಂತಿರುಗಿ')} onClick={()=>S(false)}><X/></button></div></div>
 <button className="customer" onClick={()=>{J('');open('select')}}>{customer?<UserRound/>:<UserRoundPlus/>}<span className="grow">{customer?customer.name:t('Add customer','ಗ್ರಾಹಕ ಸೇರಿಸಿ')}{customer&&<small>{customer.phone} · {t('Due','ಬಾಕಿ')} {money(customer.balance)}</small>}</span>{customer?<ChevronRight/>:<Plus/>}</button>
 <div className="row tilltools">
 <span className="grow">{lines.length} {t(lines.length===1?'item':'items','ವಸ್ತುಗಳು')}</span>
 <button title="F8" disabled={busy||!lines.length} onClick={hold}><Pause/>{t('Hold','ಕಾಯ್ದಿರಿಸಿ')}</button>
 <button disabled={busy} onClick={()=>open('held')}><Play/>{t('Held','ಬಾಕಿ ಬಿಲ್')} ({s.holds.length})</button>
 </div>
 <div className="items">{!lines.length?<div className="empty cartempty"><Basket/><b>{t('Your bill is empty','ಬಿಲ್ ಖಾಲಿಯಾಗಿದೆ')}</b><span>{t('Tap a product to add it here','ವಸ್ತುವನ್ನು ಸೇರಿಸಲು ಅದರ ಮೇಲೆ ಒತ್ತಿರಿ')}</span></div>:lines.map(l=>{
  const p=find(l.sku)
  if(!p||p.hidden||l.rate!==rateFor(p,l))return <button key={weightKey(l)} className="line orange" onClick={()=>change({lines:lines.filter(a=>a!==l)})}>{l.sku} · {t('Product changed. Remove','ವಸ್ತು ಬದಲಾಗಿದೆ. ತೆಗೆದುಹಾಕಿ')} <X/></button>
  return <div key={weightKey(l)} className="item"><Photo p={p}/><div className="grow"><div className="row between"><b>{name(p)}</b><b>{money(lineAmount(l.rate,l.qty))}</b></div><div className="row between"><button className="unit" onClick={()=>editPortion(p,l)}>{l.half?'½ × ':''}{l.grams?portionLabel(l.grams,kn):unit(p.unit,kn)} · {money(l.rate)}<ChevronDown/></button>{qtyBtn(l,p)}</div></div><button aria-label="Remove" className="remove" onClick={()=>setLine(p,l.half,0,l.grams)}><X/></button></div>
 })}</div>
 <section className="summary">
 <div className="row between"><span>{t('Subtotal','ಉಪಮೊತ್ತ')}{saved>0&&<small className="green">{t('Savings','ಉಳಿತಾಯ')} {money(saved)}</small>}</span><b>{money(totals.subtotal,true)}</b></div>
 <div className="row between"><span>{t('Discount','ರಿಯಾಯಿತಿ')}</span><div className="discount"><button title={t('Switch ₹ / %','₹ / % ಬದಲಿಸಿ')} onClick={()=>change({percent:!cart.percent,discount:''})}>{cart.percent?'%':'₹'}<ChevronDown/></button><input aria-label="Discount" type="number" min="0" step=".01" placeholder="0" value={cart.discount} onChange={e=>change({discount:e.target.value})}/></div></div>
 <div className="row between total"><b>{t('Total','ಒಟ್ಟು')}</b><strong>{money(total,true)}</strong></div>
 <div className="payments">{[Banknote,QrCode,BookOpen].map((Icon,i)=>{let m=['cash','upi','credit'][i];return <button key={m} onClick={()=>change({mode:m})} className={mode===m?'chosen':''}><Icon/>{modes[m]}</button>})}</div>
 {mode==='credit'&&<div className="row between"><label>{t('Paid now (₹)','ಈಗ ಪಾವತಿ (₹)')}</label><input className="paid" aria-label={t("Paid now","ಈಗ ಪಾವತಿ")} type="number" min="0" placeholder="0" value={cart.paid} onChange={e=>change({paid:e.target.value})}/></div>}
 <button title="F9" className="primary complete" disabled={busy||!lines.length||offline} onClick={checkout}><CircleCheck/>{t('Complete bill','ಬಿಲ್ ಪೂರ್ಣಗೊಳಿಸಿ')}{lines.length>0&&<b>{money(total,true)}</b>}</button>
 </section></aside>
 {!show&&<button className="mobile bar primary" onClick={()=>S(true)}><ShoppingBasket/>{t('View bill','ಬಿಲ್ ನೋಡಿ')} ({lines.length})<b>{money(total,true)}</b></button>}
 </main>:<main className="page">
 {tab===1&&<>
 <div className="row between wrap"><h1>{labels[1]} <span className="count">{active.length}</span></h1><div className="row wrap">{addProduct}{cat!==panCat&&ratesButton}<button className="outline" onClick={()=>open('category')}><Plus/>{t('Category','ವರ್ಗ')}</button><button className="outline" onClick={()=>csv('Inventory',[['SKU','Barcode','Product','Kannada','Unit','Price INR','MRP INR','Half INR','Stock','Category','Sample','Archived'],...products.map(p=>[p.sku,p.barcode,p.en,p.kn,p.unit,p.price/100,p.mrp?p.mrp/100:'',p.half/100,p.stock,s.categories[p.cat][0],!!p.sample,!!p.hidden])])}><Download/>CSV</button></div></div>
 <div className="row wrap filters"><SearchBox value={q} set={Q} placeholder={searchText}/>{catSelect}<select value={filter} onChange={e=>V(e.target.value)}><option value="all">{t('All stock','ಎಲ್ಲಾ ದಾಸ್ತಾನು')}</option><option value="low">{t('Low stock','ಕಡಿಮೆ ದಾಸ್ತಾನು')} ({active.filter(p=>p.price>0&&p.stock<=5).length})</option><option value="unset">{t('Needs price','ಬೆಲೆ ಬೇಕು')} ({active.filter(p=>!p.price).length})</option><option value="sample">{t('Sample items','ಮಾದರಿ ವಸ್ತುಗಳು')}</option><option value="hidden">{t('Archived','ಮರೆಮಾಡಿದ')}</option></select></div>
 {cat===panCat&&<div className="row between panbar"><b>{tx(s.categories[panCat])}</b>{ratesButton}</div>}
 {cat!==panCat&&active.some(p=>p.sample)&&<p>{t('Check prices and stock before selling. Sample items have estimated values. Edit and save to confirm.','ಮಾರಾಟದ ಮೊದಲು ಬೆಲೆ ಮತ್ತು ದಾಸ್ತಾನು ಪರಿಶೀಲಿಸಿ. ಮಾದರಿ ವಿವರಗಳನ್ನು ತಿದ್ದಿ ಉಳಿಸಿ.')}</p>}
 <section className="panel">{!filtered.length&&nothing}{filtered.map(p=><div className="line" key={p.sku}><Photo p={p}/><div className="grow"><b>{name(p)}</b><small>#{p.sku} · {unit(p.unit,kn)} {p.barcode?' · '+p.barcode:''} {p.sample&&<span className="orange"> · {t('Sample','ಮಾದರಿ')}</span>}</small></div><div className="right"><b>{p.price?money(p.price):t('Set price','ಬೆಲೆ ಸೇರಿಸಿ')}</b><small className={p.stock<=5?'orange':''}>{byWeight(p)?portionLabel(Math.round(p.stock*unitGrams(p)*1000)/1000,kn):p.stock} {t('in stock','ಲಭ್ಯ')}</small></div>{!p.hidden&&<button className="icon" aria-label="Edit" onClick={()=>editProduct(p)}><Pencil/></button>}<button className="icon" title={t('Archive / restore','ಮರೆಮಾಡಿ / ಮರಳಿ ತನ್ನಿ')} onClick={()=>{P(p);open('archive')}}>{p.hidden?<RotateCcw/>:<Archive/>}</button></div>)}</section>
 </>}
 {tab===2&&(!person?<><div className="row between wrap"><h1>{labels[2]}</h1>{addCustomer}</div><div className="metrics"><div>{t('Total outstanding','ಒಟ್ಟು ಬಾಕಿ')}<strong>{money(debt)}</strong></div><div>{t('Customers with dues','ಬಾಕಿ ಇರುವವರು')}<strong>{customers.filter(c=>c.balance).length}</strong></div></div><SearchBox placeholder={customerText} value={q} set={Q}/><section className="panel">{!customers.length?<div className="empty"><BookOpen/><b>{t('Start your khata book','ಖಾತೆ ಪುಸ್ತಕ ಆರಂಭಿಸಿ')}</b>{t('Add a customer to record credit, repayments and notes.','ಸಾಲ, ಪಾವತಿ ಮತ್ತು ಟಿಪ್ಪಣಿ ಬರೆಯಲು ಗ್ರಾಹಕರನ್ನು ಸೇರಿಸಿ.')}</div>:customerList(q).length?customerList(q).map(c=>accountRow(c,c=>H(c.id))):nothing}</section></>:<>
 <button className="text" onClick={()=>H('')}><BookOpen/>{t('All customers','ಎಲ್ಲಾ ಗ್ರಾಹಕರು')}</button>
 <div className="panel profile"><div className="row between"><div className="grow"><h2>{person.name}<button className="icon" onClick={()=>newCustomer(person,'book')}><Pencil/></button></h2>{person.phone}</div><div className="right">{t('Balance due','ಬಾಕಿ')}<h2>{money(person.balance)}</h2></div></div>
 <div className="row wrap">{['credit','payment','note'].map((k,i)=><button key={k} className={i===1?'primary':'outline'} onClick={()=>editEntry(k)}><Plus/>{kinds[k]}</button>)}{person.balance>0&&<button className="outline" onClick={()=>open('remind')}><MessageCircle/>{t('Reminder','ಜ್ಞಾಪನೆ')}</button>}</div></div>
 <section className="panel">{history}</section></>)}
 {tab===3&&<>
 <div className="row between wrap"><h1>{t('Sales & expenses','ಮಾರಾಟ ಮತ್ತು ಖರ್ಚು')}</h1><div className="row wrap"><input aria-label="Date" type="date" value={date} onChange={e=>G(e.target.value)}/><button className="outline" onClick={()=>G(day())}>{t('Today','ಇಂದು')}</button><button className="outline" onClick={()=>editEntry('expense')}><Plus/>{kinds.expense}</button>
 <button className="outline" disabled={!rows} onClick={()=>csv('Sales-'+date,[['Time','Type','Bill','Name','Amount INR','Paid INR','Due INR','Mode','Note'],...rows.map(e=>[e.time,e.kind,e.num,e.name,(e.total??e.amount)/100,(e.paid||0)/100,(e.due||0)/100,e.mode,e.note])])}><Download/>CSV</button></div></div>
 {rows&&<><div className="metrics">{[[t('Sales','ಮಾರಾಟ'),sum('sale','total')],[t('Received on bills','ಬಿಲ್ ಪಾವತಿ'),sum('sale','paid')],[t('New bill credit','ಬಿಲ್ ಸಾಲ'),sum('sale','due')],[t('Khata payments','ಖಾತೆ ಪಾವತಿ'),sum('payment')],[t('Expenses','ಖರ್ಚು'),sum('expense')]].map(([label,v])=><div key={label}>{label}<strong>{money(v)}</strong></div>)}</div>
 <p>{t('Cash','ನಗದು')} {money(sum('sale','paid','cash'))} · UPI {money(sum('sale','paid','upi'))} · {t('Part payments','ಭಾಗಶಃ ಪಾವತಿ')} {money(sum('sale','paid','credit'))}</p></>}
 <section className="panel">{history}</section></>}
 </main>}

 {modal==='select'&&dialog(t('Choose customer','ಗ್ರಾಹಕ ಆಯ್ಕೆ'),<>
 <SearchBox placeholder={customerText} value={lookup} set={J}/>
 <button className="outline" onClick={()=>newCustomer(null,'sale')}><UserRoundPlus/>{t('New customer','ಹೊಸ ಗ್ರಾಹಕ')}</button>
 {customer&&<button className="text" onClick={()=>{change({customer:''});close()}}>{t('Remove from bill','ಬಿಲ್‌ನಿಂದ ತೆಗೆದುಹಾಕಿ')}</button>}
 <div>{customerList(lookup).map(c=>accountRow(c,c=>{change({customer:c.id});close()}))}</div></>)}
 {modal==='customer'&&dialog(t('Customer details','ಗ್ರಾಹಕರ ವಿವರ'),<form onSubmit={form(v=>{
  let phone=phoneNumber(v.phone)
  if(phone&&!/^[6-9]\d{9}$/.test(phone))return error('phone')
  save({kind:'customer',customer:edit?.id||'',name:v.name,phone},(_,id)=>{if(origin==='sale')change({customer:id});else H(edit?.id||id)})
 })}><Input label={t('Name','ಹೆಸರು')} name="name" required maxLength={80} defaultValue={edit?.name||(!/^[+\d ]+$/.test(lookup)&&origin==='sale'?lookup:'')}/><Input label={t('Mobile for receipt (optional)','ರಸೀದಿಗೆ ಮೊಬೈಲ್ (ಐಚ್ಛಿಕ)')} name="phone" type="tel" placeholder="+91" defaultValue={edit?.phone||(/^[+\d ]+$/.test(lookup)&&origin==='sale'?lookup:'')}/>{sendButton()}</form>)}
 {modal==='entry'&&dialog(kinds[entry],<form onSubmit={form(v=>save({kind:entry,note:v.note,...(entry!=='note'?{amount:paise(v.amount)}:{}),customer:account}))}>{person&&<b>{person.name} · {money(person.balance)}</b>}{entry!=='note'&&<Input label={t('Amount (₹)','ಮೊತ್ತ (₹)')} type="number" name="amount" required min=".01" step=".01" max={entry==='payment'?person.balance/100:100000000}/>}<label className="field">{t('Note','ಟಿಪ್ಪಣಿ')}<textarea name="note" maxLength="800" required={['expense','note'].includes(entry)} rows="5"/></label>{sendButton()}</form>)}
 {modal==='remind'&&person&&dialog(t('Balance reminder','ಬಾಕಿ ಜ್ಞಾಪನೆ'),(()=>{const text=t('Hello '+person.name+', your outstanding balance at '+s.name+' is '+money(person.balance)+'. Thank you.','ನಮಸ್ಕಾರ '+person.name+', '+s.name+' ನಲ್ಲಿ ನಿಮ್ಮ ಬಾಕಿ '+money(person.balance)+'. ಧನ್ಯವಾದಗಳು.');return <><p>{text}</p>{share(text,person.phone)}</>})())}
 {modal==='rates'&&dialog(t('Prices & stock','ಬೆಲೆ ಮತ್ತು ದಾಸ್ತಾನು'),<form onSubmit={form(saveRates)}>
 <p>{t('Enter the selling price and stock for each unit you carry. Leave unused rows blank.','ನಿಮ್ಮಲ್ಲಿರುವ ಪ್ರತಿ ವಸ್ತುವಿನ ಮಾರಾಟ ಬೆಲೆ ಮತ್ತು ದಾಸ್ತಾನು ನಮೂದಿಸಿ. ಉಳಿದ ಸಾಲು ಖಾಲಿ ಬಿಡಿ.')}</p>
 <SearchBox value={rateQuery} set={setRateQuery} placeholder={searchText}/>
 <div className="rateTable">
 <div className="rateRow rateHead"><b>{t('Product','ವಸ್ತು')}</b><b>{t('Price ₹','ಬೆಲೆ ₹')}</b><b>{t('Stock','ದಾಸ್ತಾನು')}</b></div>
 {rateRows.map((p,i)=><div className="rateRow" style={match(rateQuery,p.sku,p.en,p.kn,p.unit,p.barcode||'')?undefined:{display:'none'}} key={p.sku}>
 <div><b>{name(p)}</b><small>#{p.sku} · {unit(p.unit,kn)}</small></div>
 <input aria-label={name(p)+' '+unit(p.unit,kn)+' '+t('Price','ಬೆಲೆ')} placeholder="—" type="number" inputMode="decimal" step=".01" min=".01" max="100000000" name={'price'+i} defaultValue={p.price?p.price/100:''} required={!!p.price}/>
 <input aria-label={name(p)+' '+unit(p.unit,kn)+' '+t('Stock','ದಾಸ್ತಾನು')} placeholder="0" type="number" inputMode="decimal" step="any" min="0" max="1000000" name={'stock'+i} defaultValue={p.price?p.stock:''} required={!!p.price}/>
 </div>)}</div>{sendButton(t('Save changes','ಬದಲಾವಣೆ ಉಳಿಸಿ'))}</form>)}
 {modal==='product'&&dialog(product?t('Edit product','ವಸ್ತು ತಿದ್ದಿ'):t('Add product','ವಸ್ತು ಸೇರಿಸಿ'),<form onSubmit={form(v=>save({kind:'product',old:product?.sku||'',product:{...v,mrp:paise(v.mrp),kn:v.kn.trim()||v.en,price:paise(v.price),half:paise(v.half),cat:+v.cat,stock:+v.stock}},()=>flash(t('Product saved','ವಸ್ತು ಉಳಿಸಲಾಗಿದೆ'))))}>
 <div className="fields"><Input label={t('English name','ಇಂಗ್ಲಿಷ್ ಹೆಸರು')} name="en" defaultValue={product?.en} required/><Input label="ಕನ್ನಡ ಹೆಸರು" name="kn" defaultValue={product?.kn}/><Input label={t('Item code (SKU)','ವಸ್ತು ಕೋಡ್')} name="sku" defaultValue={product?.sku} required maxLength="40"/><label className="field">{t('Category','ವರ್ಗ')}<select name="cat" defaultValue={product?.cat??(cat>=0?cat:0)}>{s.categories.map((c,i)=><option key={i} value={i}>{tx(c)}</option>)}</select></label><Input label={t('Barcode (optional)','ಬಾರ್‌ಕೋಡ್ (ಐಚ್ಛಿಕ)')} name="barcode" maxLength="64" defaultValue={product?.barcode||code}/><Input label={t('MRP (₹, optional)','MRP (₹, ಐಚ್ಛಿಕ)')} name="mrp" type="number" min="0" step=".01" defaultValue={product?.mrp?product.mrp/100:''}/><Input label={t('Pack / unit','ಪ್ಯಾಕ್ / ಘಟಕ')} name="unit" placeholder="1 kg" defaultValue={product?.unit} required/><Input label={t('Stock','ದಾಸ್ತಾನು')} name="stock" type="number" min="0" step="any" required defaultValue={product?.stock}/><Input label={t('Price (₹)','ಬೆಲೆ (₹)')} type="number" name="price" min=".01" step=".01" defaultValue={product?.price?product.price/100:''} required/><Input label={t('Half pack (₹, optional)','ಅರ್ಧ ಪ್ಯಾಕ್ (₹)')} name="half" type="number" min="0" step=".01" defaultValue={product?.half?product.half/100:''}/></div>{sendButton()}</form>)}
 {modal==='category'&&dialog(t('New category','ಹೊಸ ವರ್ಗ'),<form onSubmit={form(v=>save({kind:'category',...v}))}><Input label="English" name="en" required/><Input label="ಕನ್ನಡ" name="kn" required/>{sendButton()}</form>)}
 {modal==='categories'&&dialog(t('Categories','ವರ್ಗಗಳು'),<div>{s.categories.map((c,i)=><button className="line" key={i} onClick={()=>{A(i);Q('');close()}}>{tx(c)} <span className="grow"/>{active.filter(p=>p.cat===i).length}</button>)}</div>)}
 {modal==='archive'&&dialog(name(product),<button className="primary" disabled={busy} onClick={()=>save({kind:'archive',sku:product.sku})}>{product.hidden?t('Restore product','ವಸ್ತು ಮರಳಿ ತನ್ನಿ'):t('Archive product','ವಸ್ತು ಮರೆಮಾಡಿ')}</button>)}
 {modal==='clear'&&dialog(t('Clear this bill?','ಈ ಬಿಲ್ ತೆರವುಗೊಳಿಸಬೇಕೇ?'),<button className="primary" onClick={()=>{change({},true);close()}}>{t('Clear bill','ಬಿಲ್ ತೆರವುಗೊಳಿಸಿ')}</button>)}
 {modal==='qty'&&dialog(name(product),<form onSubmit={form(v=>{
  if(v.size==='full'&&+v.qty===0.5&&product.half){v.qty='1';v.size='half'}
  if(edit&&edit.half!==(v.size==='half')){
   let half=v.size==='half',qty=+v.qty
   if(half&&!Number.isInteger(qty))return error('invalid')
   if(used(product)-edit.qty*(edit.half?.5:1)+qty*(half?.5:1)>product.stock+1e-8)return error('stock')
   const other=lines.find(l=>l.sku===product.sku&&l.half===half)
   change({lines:[...lines.filter(l=>l.sku!==product.sku),{sku:product.sku,qty:qty+(other?.qty||0),half,rate:half?product.half:product.price}]});close()
  }else setLine(product,v.size==='half',+v.qty)
 })}><p>{t('Available','ಲಭ್ಯ')} · {product.stock} × {unit(product.unit,kn)}</p>
 <select name="size" defaultValue={edit?.half?'half':'full'}><option value="full">{unit(product.unit,kn)} · {money(product.price)}</option>{product.half>0&&<option value="half">{t('Half pack','ಅರ್ಧ ಪ್ಯಾಕ್')} · {money(product.half)}</option>}</select><Input label={t('Quantity (0.25 = quarter)','ಪ್ರಮಾಣ (0.25 = ಕಾಲು)')} name="qty" type="number" required min=".001" step=".001" defaultValue={edit?.qty||product.stock}/>{sendButton()}</form>)}
 {modal==='held'&&dialog(t('Held bills','ಕಾಯ್ದಿರಿಸಿದ ಬಿಲ್‌ಗಳು'),<>
 {s.holds.length===0?<p>{t('Use Hold to pause the current bill while you serve another customer.','ಇನ್ನೊಬ್ಬ ಗ್ರಾಹಕರಿಗೆ ಬಿಲ್ ಮಾಡಲು ಈಗಿನ ಬಿಲ್ ಕಾಯ್ದಿರಿಸಿ.')}</p>:s.holds.map(h=><button key={h.id} className="line" onClick={()=>resume(h)} disabled={busy}>
 <Play/><span className="grow"><b>{customers.find(c=>c.id===h.cart.customer)?.name||t('Walk-in customer','ಸಾಮಾನ್ಯ ಗ್ರಾಹಕ')}</b><small>{when(h.time,kn)} · {h.cart.lines.length} {t(h.cart.lines.length===1?'item':'items','ವಸ್ತುಗಳು')}</small></span>
 <b>{money(amounts(h.cart.lines,paise(h.cart.discount),h.cart.percent).total)}</b></button>)}
 </>)}
 {modal==='weight'&&dialog(name(product),<Weight p={product} line={edit} t={t} onSave={saveWeight} available={available(product,edit)} kn={kn}/>)}
 {modal==='sku'&&dialog(t('Scan barcode','ಬಾರ್‌ಕೋಡ್ ಸ್ಕ್ಯಾನ್'),<>
 <form onSubmit={form(v=>enterCode(v.sku))}><Input label={t('Barcode or item code','ಬಾರ್‌ಕೋಡ್ ಅಥವಾ ವಸ್ತು ಕೋಡ್')} name="sku" value={code} onChange={e=>setCode(e.target.value)} autoFocus required/>{sendButton(t('Add to bill','ಬಿಲ್‌ಗೆ ಸೇರಿಸಿ'))}</form>
 {camera?<CameraReader t={t} onCode={value=>{setCode(value);enterCode(value)}}/>:<button className="outline" onClick={()=>setCamera(true)}><Camera/>{t('Use camera','ಕ್ಯಾಮೆರಾ ಬಳಸಿ')}</button>}
 {code&&!findCode(active,code)&&<button className="text" onClick={()=>editProduct(null,code)}><Plus/>{t('New product with this barcode','ಈ ಬಾರ್‌ಕೋಡ್‌ನೊಂದಿಗೆ ಹೊಸ ವಸ್ತು')}</button>}
 <p>{t('For a USB scanner, focus search with F2. Each scan ending with Enter adds one unit. F8 holds a bill. F9 opens checkout.','USB ಸ್ಕ್ಯಾನರ್‌ಗೆ F2 ಒತ್ತಿ. ಪ್ರತಿ ಕೋಡ್ ನಂತರ Enter ಒತ್ತಿ. F8 ಬಿಲ್ ಕಾಯ್ದಿರಿಸಲು, F9 ಬಿಲ್ ಪೂರ್ಣಗೊಳಿಸಲು.')}</p></>)}

 {modal==='settings'&&dialog(t('Shop settings','ಅಂಗಡಿ ಸೆಟ್ಟಿಂಗ್‌ಗಳು'),<>
 <form onSubmit={form(v=>save({kind:'settings',settings:{...v,phone:phoneNumber(v.phone)}},()=>flash(t('Settings saved','ಉಳಿಸಲಾಗಿದೆ'))))}>
 <Input label={t('Shop name','ಅಂಗಡಿ ಹೆಸರು')} name="name" defaultValue={s.name} required/><Input label={t('Address','ವಿಳಾಸ')} name="address" defaultValue={s.address}/><div className="fields"><Input label={t('Shop mobile','ಮೊಬೈಲ್ ಸಂಖ್ಯೆ')} type="tel" name="phone" defaultValue={s.phone}/><Input label={t('UPI ID for QR','QR ಗೆ UPI ಐಡಿ')} name="upi" placeholder="shop@bank" defaultValue={s.upi}/></div>{sendButton()}</form>
 <details><summary>{t('Automatic SMS','ಸ್ವಯಂಚಾಲಿತ SMS')} · {data.sms.en||data.sms.kn?t('Configured','ಸಿದ್ಧ'):t('Setup needed','ಸಿದ್ಧತೆ ಅಗತ್ಯ')}</summary>
 <p>{t('To send a bill summary automatically, configure these private site variables with your MSG91 key and approved template IDs. Use the variables bill, total, paid and due in your templates.','ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಬಿಲ್ ವಿವರ ಕಳುಹಿಸಲು MSG91 ಕೀ ಮತ್ತು ಅನುಮೋದಿತ ಟೆಂಪ್ಲೇಟ್ ಐಡಿಗಳನ್ನು ಖಾಸಗಿ ಸೈಟ್ ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಸೇರಿಸಿ. ಟೆಂಪ್ಲೇಟ್‌ನಲ್ಲಿ bill, total, paid, due ಬಳಸಿ.')}</p><code>MSG91_SHOP_ID = {data.shopId}<br/>MSG91_AUTHKEY<br/>MSG91_TEMPLATE_EN<br/>MSG91_TEMPLATE_KN</code></details>
 <button className="outline" onClick={async()=>{try{download('Shop-'+day()+'.json',JSON.stringify({shop:s,records:await historyRows('')}))}catch{error('network')}}}><Download/>{t('Download all records','ಎಲ್ಲಾ ದಾಖಲೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ')}</button></>)}
 {modal==='review'&&dialog(t('Confirm bill','ಬಿಲ್ ದೃಢೀಕರಿಸಿ'),<>
 <div className="row between"><b className="grow">{customer?.name||t('Walk-in customer','ಸಾಮಾನ್ಯ ಗ್ರಾಹಕ')}</b><span>{customer?.phone}</span></div>
 <div className="review">{lines.map(l=><div className="row between" key={weightKey(l)}><span>{find(l.sku)&&name(find(l.sku))} · {l.grams?portionLabel(l.grams,kn):(l.half?'½ × ':'')+unit(find(l.sku)?.unit||'',kn)} × {l.qty}</span>{money(lineAmount(l.rate,l.qty))}</div>)}{totals.off>0&&<p>{t('Discount','ರಿಯಾಯಿತಿ')} −{money(totals.off)}</p>}</div>
 <div className="row between"><h2>{modes[mode]}</h2><h2>{money(total,true)}</h2></div>
 {saved>0&&<b className="green">{t('Total savings','ಒಟ್ಟು ಉಳಿತಾಯ')} {money(saved,true)}</b>}
 {mode==='cash'&&<CashPanel total={total} cash={cash} setCash={setCash} t={t}/>}
 {mode==='credit'&&<b className="orange">{t('Add to khata','ಖಾತೆಗೆ ಸೇರಿಸಿ')} · {money(due)}</b>}
 {mode==='upi'&&<>{s.upi?<><QR uri={'upi://pay?pa='+encodeURIComponent(s.upi)+'&pn='+encodeURIComponent(s.name)+'&am='+(total/100).toFixed(2)+'&cu=INR'}/><b className="center">{s.upi}</b></>:<p>{t('Use your shop QR or set a UPI ID in Settings.','ನಿಮ್ಮ QR ಬಳಸಿ ಅಥವಾ ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ UPI ಐಡಿ ಸೇರಿಸಿ.')}</p>}<b className="orange">{t('Check your bank app before confirming payment.','ಹಣ ಬಂದಿದೆಯೇ ಎಂದು ಬ್ಯಾಂಕ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.')}</b></>}
 <Input label={t('Private note (optional)','ಖಾಸಗಿ ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ)')} value={cart.note} maxLength="800" onChange={e=>change({note:e.target.value})}/>
 {receiptLang}
 {auto?<label className="row"><input type="checkbox" checked={notify} onChange={e=>Z(e.target.checked)}/>{t('Send SMS after billing','ಬಿಲ್ ನಂತರ SMS ಕಳುಹಿಸಿ')}</label>:customer?.phone?<><label className="row"><input type="checkbox" checked={notify} onChange={e=>Z(e.target.checked)}/>{t('Open WhatsApp receipt after billing','ಬಿಲ್ ನಂತರ WhatsApp ರಸೀದಿ ತೆರೆಯಿರಿ')}</label><p>{t('Tap Send in WhatsApp to deliver it. Automatic SMS needs setup.','ಕಳುಹಿಸಲು WhatsApp ನಲ್ಲಿ Send ಒತ್ತಿ. ಸ್ವಯಂಚಾಲಿತ SMS ಗೆ ಸಿದ್ಧತೆ ಅಗತ್ಯ.')}</p></>:<button className="text" onClick={()=>{J('');open('select')}}>{t('Choose customer for messaging','ಸಂದೇಶಕ್ಕಾಗಿ ಗ್ರಾಹಕ ಆಯ್ಕೆ ಮಾಡಿ')}</button>}
 {!collect?<button className="outline" disabled={busy} onClick={()=>{setCollect((key()+key()).replaceAll('-',''));if(!auto)Z(false)}}><QrCode/>{t('Show receipt QR','ರಸೀದಿ QR ತೋರಿಸಿ')}</button>:<>
 <p>{t('Ask the customer to scan now. Their receipt appears when you save the bill.','ಈಗ ಸ್ಕ್ಯಾನ್ ಮಾಡಲು ಗ್ರಾಹಕರಿಗೆ ಹೇಳಿ. ಬಿಲ್ ಉಳಿಸಿದಾಗ ರಸೀದಿ ಕಾಣಿಸುತ್ತದೆ.')}</p>
 {receiptQR}
 <button className="text" disabled={busy} onClick={()=>setCollect('')}>{t('Cancel receipt QR','ರಸೀದಿ QR ರದ್ದು ಮಾಡಿ')}</button></>}
 <button className="primary wide" disabled={busy||(mode==='cash'&&cash!==''&&paise(cash)<total)} onClick={finish}><Check/>{busy?t('Saving…','ಉಳಿಸಲಾಗುತ್ತಿದೆ…'):mode==='credit'?t('Confirm & save','ದೃಢೀಕರಿಸಿ ಉಳಿಸಿ'):t('Payment received','ಹಣ ಸ್ವೀಕರಿಸಲಾಗಿದೆ')}</button></>)}
 {modal==='receipt'&&receipt&&dialog(t('Bill saved','ಬಿಲ್ ಉಳಿಸಲಾಗಿದೆ'),<>
 {receiptQR}{receiptLang}<Ticket bill={receipt} kn={lang==='kn'} unit={unit} when={when}/>
 {receipt.sms&&<b className={receipt.sms==='accepted'?'green':'orange'}>{receipt.sms==='accepted'?t('SMS accepted by provider','SMS ಸೇವೆ ಸ್ವೀಕರಿಸಿದೆ'):receipt.sms==='failed'?t('SMS failed. Share manually.','SMS ವಿಫಲವಾಗಿದೆ. ನೀವೇ ಕಳುಹಿಸಿ.'):t('SMS delivery unconfirmed','SMS ಸ್ಥಿತಿ ಖಚಿತವಿಲ್ಲ')}</b>}
 <p>{t('Share receipt','ರಸೀದಿ ಕಳುಹಿಸಿ')} {receipt.phone}</p>{share(receiptText(receipt,lang==='kn'),receipt.phone)}
 <div className="row"><button className="outline grow" onClick={()=>window.print()}><Printer/>{t('Print / PDF','ಪ್ರಿಂಟ್ / PDF')}</button><button className="primary grow" onClick={close}>{t('Done','ಮುಗಿದಿದೆ')}</button></div></>)}
 </>
}

