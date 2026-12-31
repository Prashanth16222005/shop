'use client'

import { useEffect, useState } from 'react'
import { CircleCheck, Printer, ReceiptText } from 'lucide-react'
import { money, ref } from '../../lib/shop.js'

export default function Receipt() {
  const [bill,setBill]=useState(null)
  const [kn,setKn]=useState(false)
  const [status,setStatus]=useState('waiting')
  const [retry,setRetry]=useState(0)
  const t=(en,ka)=>kn?ka:en
  useEffect(()=>{
    const token=location.hash.slice(1)
    if(!/^[a-f0-9]{64}$/.test(token)){setStatus('missing');return}
    const start=Date.now()
    let timer, cancelled=false
    async function receive(){
      if(cancelled)return
      if(Date.now()-start>15*60*1000){setStatus('expired');return}
      try{
        const response=await fetch('/api/collect',{
          method:'POST',cache:'no-store',headers:{'X-Receipt':'collect'},
          body:token,signal:AbortSignal.timeout(9000)
        })
        if(!response.ok)throw Error()
        const {bill}=await response.json()
        if(cancelled)return
        if(bill){
          setBill(bill)
          setKn(bill.lang==='kn')
          setStatus('ready')
          return
        }
        setStatus(Date.now()-start>60000?'slow':'waiting')
      }catch{if(!cancelled)setStatus('offline')}
      if(!cancelled)timer=setTimeout(receive,document.hidden?8000:2500)
    }
    receive()
    return ()=>{cancelled=true;clearTimeout(timer)}
  },[retry])

  return <main className="guest" lang={kn?'kn':'en'}>
    <section className="panel slip">
      <div className="row between sliphead">
        <img src="/favicon.svg" width="44" alt=""/>
        <div className="toggle"><button className={kn?'':'on'} onClick={()=>setKn(false)}>English</button><button className={kn?'on':''} onClick={()=>setKn(true)}>ಕನ್ನಡ</button></div>
      </div>
      {!bill?<div className="empty" role="status">
        <ReceiptText/>
        <h2>{status==='missing'||status==='expired'?t('Scan a new receipt code','ಹೊಸ ರಸೀದಿ ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ'):status==='offline'?t('Reconnecting…','ಮತ್ತೆ ಸಂಪರ್ಕಿಸಲಾಗುತ್ತಿದೆ…'):t('Waiting for your bill','ಬಿಲ್‌ಗಾಗಿ ಕಾಯಲಾಗುತ್ತಿದೆ')}</h2>
        <p>{status==='missing'||status==='expired'?t('Ask the shopkeeper for your receipt.','ಅಂಗಡಿಯವರಿಂದ ರಸೀದಿ ಕೇಳಿ.'):status==='slow'?t('Check with the shopkeeper if the bill was saved. Codes expire after 15 minutes.','ಬಿಲ್ ಉಳಿಸಲಾಗಿದೆಯೇ ಎಂದು ವಿಚಾರಿಸಿ. ಕೋಡ್ 15 ನಿಮಿಷ ಮಾತ್ರ ಮಾನ್ಯ.'):t('Keep this page open. Your receipt will appear here automatically after checkout.','ಈ ಪುಟ ತೆರೆದಿಡಿ. ಬಿಲ್ ಪೂರ್ಣಗೊಂಡಾಗ ರಸೀದಿ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.')}</p>
        {status==='offline'&&<button className="outline" onClick={()=>setRetry(retry+1)}>{t('Try again','ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ')}</button>}
      </div>:<>
        <div className="center">
          <h1>{bill.shop}</h1>
          {bill.address&&<p>{bill.address}</p>}{bill.contact&&<p>{bill.contact}</p>}
        </div>
        <div className="row between wrap"><b>{t('Bill','ಬಿಲ್')} #{ref(bill.num)}</b><small>{new Date(bill.time).toLocaleString(kn?'kn-IN':'en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})}</small></div>
        <div className="receiptlines">
          {bill.lines.map((l,i)=><div key={i} className="row between">
            <div className="grow"><b>{kn?l.kn:l.en}</b><small>{l.half?'½ × ':''}{kn?l.unit.replace('kg','ಕೆಜಿ').replace(' g',' ಗ್ರಾಂ'):l.unit} · {l.qty} × {money(l.rate)}</small></div>
            <b>{money(Math.round(l.qty*l.rate))}</b>
          </div>)}
        </div>
        {bill.off>0&&<><div className="row between">{t('Subtotal','ಉಪಮೊತ್ತ')}<b>{money(bill.subtotal)}</b></div><div className="row between">{t('Discount','ರಿಯಾಯಿತಿ')}<b>−{money(bill.off)}</b></div></>}
        <div className="row between total">{t('Total','ಒಟ್ಟು')}<strong>{money(bill.total,true)}</strong></div>
        <div className="row between green"><span className="row"><CircleCheck/>{t('Paid','ಪಾವತಿ')} · {bill.mode==='cash'?t('Cash','ನಗದು'):bill.mode==='upi'?'UPI':t('Khata','ಖಾತೆ')}</span><b>{money(bill.paid,true)}</b></div>
        {bill.change>0&&<><div className="row between">{t('Cash received','ಪಡೆದ ನಗದು')}<b>{money(bill.tendered)}</b></div><div className="row between">{t('Change','ಚಿಲ್ಲರೆ')}<b>{money(bill.change,true)}</b></div></>}
        {bill.saved>0&&<div className="row between green">{t('You saved','ನಿಮ್ಮ ಉಳಿತಾಯ')}<b>{money(bill.saved,true)}</b></div>}
        {bill.due>0&&<div className="row between orange">{t('Due on this bill','ಈ ಬಿಲ್ ಬಾಕಿ')}<b>{money(bill.due,true)}</b></div>}
        <b className="center">{t('Thank you for shopping with us!','ಖರೀದಿಗೆ ಧನ್ಯವಾದಗಳು!')}</b>
        <button className="primary wide" onClick={()=>window.print()}><Printer/>{t('Print or save PDF','ಪ್ರಿಂಟ್ ಅಥವಾ PDF ಉಳಿಸಿ')}</button>
      </>}
    </section>
  </main>
}
