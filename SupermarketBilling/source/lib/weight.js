// Stock is stored in the shop's original units. Selected portions have an
// integer count and their own gram weight, so + repeats the same portion.
export const sizes=[250,500,750,1000]
export function unitGrams(p){
 const u=String(p?.unit||'').normalize('NFKC').toLowerCase().trim().replace(/[೦-೯]/g,d=>String(d.charCodeAt(0)-0xCE6))
 const m=u.match(/^(\d*\.?\d+)?\s*(kg|kgs|kilo(?:gram)?s?|ಕೆ\.?\s*ಜಿ|ಕಿಲೋ(?:ಗ್ರಾಂ)?|g|gm|gms|grams?|ಗ್ರಾಂ)\.?$/u)
 if(!m)return 0
 const grams=Number(m[1]||1)*(/^[kಕ]/.test(m[2])?1000:1)
 return Number.isFinite(grams)&&grams>0?grams:0
}
export const byWeight=p=>unitGrams(p)>0
export const label=(grams,kn=false)=>grams>=1000&&grams%1000===0?grams/1000+(kn?' ಕೆಜಿ':' kg'):+grams.toFixed(3)+(kn?' ಗ್ರಾಂ':' g')
export const weightKey=l=>JSON.stringify([l.sku,l.half,l.grams||0])
export const inUnits=(p,l)=>l.grams?l.qty*l.grams/unitGrams(p):l.qty*(l.half?0.5:1)
export function rateFor(p,l){
 if(!p?.price)return 0
 if(l.grams===undefined)return l.half?p.half:p.price
 const size=unitGrams(p)
 if(!size||l.half||!Number.isSafeInteger(l.grams)||l.grams<1||l.grams>1e6)return 0
 if(l.grams*2===size&&p.half)return p.half
 return Math.round(p.price*l.grams/size)
}
export function mrpFor(p,l){
 if(!p?.mrp||l.half)return 0
 const size=unitGrams(p)
 return l.grams&&size?Math.round(p.mrp*l.grams/size):p.mrp
}
export function stockAfter(p,l){
 const size=unitGrams(p)
 if(!size)return Math.round((p.stock-inUnits(p,l))*1000)/1000
 // Round only conversion noise, never round a portion to .001 of a pack.
 const remaining=Math.round((p.stock*size-(l.grams?l.grams*l.qty:inUnits(p,l)*size))*1e6)/1e6
 return remaining/size
}
