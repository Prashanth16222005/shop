'use client'
import React,{useEffect,useState,useRef} from 'react'
import {ScanBarcode} from 'lucide-react'
import {money,ref} from '../lib/shop.js'
import {unitGrams,rateFor,inUnits,label,sizes} from '../lib/weight.js'
import {lineAmount} from '../lib/market.js'

export function CameraReader({t,onCode}){
 const video=useRef(null), callback=useRef(onCode)
 callback.current=onCode
 const [status,show]=useState('loading')
 useEffect(()=>{
  let cancelled=false,stream,timer
  function stop(){stream?.getTracks().forEach(track=>track.stop())}
  async function start(){
   if(!('BarcodeDetector' in window)||!navigator.mediaDevices?.getUserMedia){show('unavailable');return}
   try{
    const detector=new window.BarcodeDetector()
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})
    if(cancelled)return stop()
    video.current.srcObject=stream
    await video.current.play()
    show('ready')
    async function capture(){
     if(cancelled)return
     try{
      const [code]=await detector.detect(video.current)
      if(!cancelled&&code?.rawValue){
       stop()
       show('done')
       callback.current(code.rawValue.trim())
       return
      }
     }catch{if(!cancelled){show('unavailable');stop()}return}
     if(!cancelled)timer=setTimeout(capture,240)
    }
    capture()
   }catch{stop();if(!cancelled)show('unavailable')}
  }
  start()
  return ()=>{cancelled=true;clearTimeout(timer);stop()}
 },[])
 return status==='unavailable'?<p>{t('Camera scanning unavailable. Enter the code or use a USB scanner.','ಕ್ಯಾಮೆರಾ ಲಭ್ಯವಿಲ್ಲ. ಕೋಡ್ ನಮೂದಿಸಿ ಅಥವಾ USB ಸ್ಕ್ಯಾನರ್ ಬಳಸಿ.')}</p>:status==='done'?null:<div className="lens"><video ref={video} muted playsInline/><span><ScanBarcode/>{t('Centre the barcode','ಬಾರ್‌ಕೋಡ್ ಮಧ್ಯದಲ್ಲಿರಲಿ')}</span></div>
}

export function CashPanel({total,cash,setCash,t}){
 const value=cash===''?total:Math.round(+cash*100)
 const suggestions=[...new Set([1000,5000,10000,20000,50000,100000].map(step=>Math.ceil(total/step)*step).filter(v=>v>total))].slice(0,4)
 return <section className="till">
 <div className="row between"><label htmlFor="tender">{t('Cash received (₹)','ಸ್ವೀಕರಿಸಿದ ನಗದು (₹)')}</label><input id="tender" type="number" step=".01" min="0" inputMode="decimal" value={cash} placeholder={(total/100).toFixed(2)} onChange={e=>setCash(e.target.value)}/></div>
 <div className="row wrap"><button onClick={()=>setCash('')}>{t('Exact','ಸರಿಯಾದ ಮೊತ್ತ')}</button>{suggestions.map(v=><button key={v} onClick={()=>setCash(String(v/100))}>{money(v)}</button>)}</div>
 <div className={'row between '+(value<total?'orange':'green')}><b>{value<total?t('Still due','ಇನ್ನೂ ಬಾಕಿ'):t('Return change','ಮರಳಿಸಬೇಕಾದ ಚಿಲ್ಲರೆ')}</b><strong>{money(Math.abs(value-total),true)}</strong></div>
 </section>
}

export function Weight({p,line,t,onSave,available,kn}){
 const base=unitGrams(p), count=line?.grams?line.qty:1
 const max=Math.min(1e6,Math.floor(available/count+1e-6))
 const initial=line?line.grams||Math.round(inUnits(p,line)*base):Math.min(base,max)
 const [value,setValue]=useState(String(initial))
 const grams=Number(value), rate=rateFor(p,{grams})
 const valid=grams<=max&&rate>0
 const options=[...sizes]
 const special=p.half&&p.half*2!==p.price&&base%2===0
 return <form className="weightForm" onSubmit={e=>{e.preventDefault();if(valid)onSave(grams,count)}}>
 <div className="row between wrap"><b>{money(p.price)} / {label(base,kn)}</b><span>{label(available,kn)} {t('available','ಲಭ್ಯ')}</span></div>
 <div className="weights">{options.map(g=>{
  const amount=rateFor(p,{grams:g})
  return <button type="button" key={g} aria-pressed={grams===g} disabled={g>max||!amount} onClick={()=>setValue(String(g))}>
   <b>{label(g,kn)}</b><span>{money(amount)}</span></button>
 })}</div>
 <div className="row wrap otherSizes">{[...new Set([base,...(special?[base/2]:[]),100,2000])].filter(g=>Number.isInteger(g)&&!options.includes(g)).map(g=><button type="button" className="outline" key={g} aria-pressed={grams===g} disabled={g>max} onClick={()=>setValue(String(g))}>{label(g,kn)}</button>)}</div>
 <label className="field">{t('Weight in grams','ತೂಕ ಗ್ರಾಂಗಳಲ್ಲಿ')}<input type="number" name="grams" min="1" max={Math.max(1,max)} required step="1" inputMode="numeric" value={value} onFocus={e=>e.target.select()} onChange={e=>setValue(e.target.value)}/></label>
 <div className="row between wrap"><span>{count>1?count+' × ':''}{label(grams,kn)} {special&&grams*2===base?t('· Half-pack rate','· ಅರ್ಧ ಪ್ಯಾಕ್ ದರ'):''}</span><strong>{money(rate*count,true)}</strong></div>
 {(grams>max||max<1)&&<b className="orange">{t('Not enough stock','ದಾಸ್ತಾನು ಸಾಕಾಗುವುದಿಲ್ಲ')}</b>}
 <button disabled={!valid} className="primary wide">{line?t('Update weight','ತೂಕ ಬದಲಿಸಿ'):t('Add to bill','ಬಿಲ್‌ಗೆ ಸೇರಿಸಿ')}</button></form>
}
export function Ticket({bill:b,kn,when,unit}){
 const t=(x,y)=>kn?y:x
 return <section className="ticket" lang={kn?'kn':'en'}>
 <div className="center"><strong>{b.shop}</strong>{b.address&&<div>{b.address}</div>}{b.contact&&<div>{b.contact}</div>}</div>
 <div className="row between wrap"><b>{t('Bill','ಬಿಲ್')} #{ref(b.num)}</b><span>{when(b.time,kn)}</span></div>
 {b.name&&<b>{b.name}</b>}
 <table><thead><tr><th>{t('Item','ವಸ್ತು')}</th><th>{t('Qty','ಪ್ರಮಾಣ')}</th><th>{t('Rate','ದರ')}</th><th>{t('Amount','ಮೊತ್ತ')}</th></tr></thead><tbody>{b.lines.map((l,i)=><tr key={i}><td>{kn?l.kn:l.en}<small>{l.half?'½ × ':''}{unit(l.unit,kn)}</small></td><td>{l.qty}</td><td>{money(l.rate)}</td><td>{money(lineAmount(l.rate,l.qty))}</td></tr>)}</tbody></table>
 <div className="row between">{t('Subtotal','ಉಪಮೊತ್ತ')}<b>{money(b.subtotal,true)}</b></div>
 {b.off>0&&<div className="row between">{t('Discount','ರಿಯಾಯಿತಿ')}<b>−{money(b.off)}</b></div>}
 <div className="row between total"><b>{t('Total','ಒಟ್ಟು')}</b><strong>{money(b.total,true)}</strong></div>
 <div className="row between">{b.mode==='upi'?'UPI':b.mode==='cash'?t('Cash paid','ನಗದು ಪಾವತಿ'):t('Paid now','ಈಗ ಪಾವತಿ')}<b>{money(b.paid,true)}</b></div>
 {b.change>0&&<><div className="row between">{t('Cash received','ಪಡೆದ ನಗದು')}<b>{money(b.tendered)}</b></div><div className="row between">{t('Change','ಚಿಲ್ಲರೆ')}<b>{money(b.change,true)}</b></div></>}
 {b.due>0&&<div className="row between">{t('Due on this bill','ಈ ಬಿಲ್ ಬಾಕಿ')}<b>{money(b.due)}</b></div>}
 {b.balance>0&&<div className="row between">{t('Khata at billing','ಬಿಲ್ ಸಮಯದ ಖಾತೆ ಬಾಕಿ')}<b>{money(b.balance)}</b></div>}
 {(b.saved??b.off)>0&&<b className="center green">{t('You saved','ನಿಮ್ಮ ಉಳಿತಾಯ')} {money(b.saved??b.off)}</b>}
 <div className="center">{t('Thank you!','ಧನ್ಯವಾದಗಳು!')}</div>
 </section>
}
