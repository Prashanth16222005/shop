// Old shop snapshots have a variable number of custom categories.
// Identify the new category by name, never by a fixed index.
export const panLabel = ['Pan Masala', 'ಪಾನ್ ಮಸಾಲಾ']
const normal = s => String(s).toLowerCase().replace(/[^a-z0-9]/g,'')
const brandKey = s => normal(s).replace(/paanmasala|panmasala/g,'')
export const panIndex = categories => categories.findIndex(([en,kn]) =>
  ['panmasala','paanmasala'].includes(normal(en)) || kn === panLabel[1])

const existing = [
  ['143','Vimal(small)','Vimal Small','ವಿಮಲ್','ವಿಮಲ್ ಸಣ್ಣ'],
  ['121','Vimal(big)','Vimal Big','ವಿಮಲ್','ವಿಮಲ್ ದೊಡ್ಡ'],
  ['144','Super','Super','ಸೂಪರ್','ಸೂಪರ್'],
  ['127','Rmd Small','RMD Small','ಆರ್‌ಎಂಡಿ ಸಣ್ಣ','ಆರ್‌ಎಂಡಿ ಸಣ್ಣ'],
  ['128','Rmd Big','RMD Big','ಆರ್‌ಎಂಡಿ ದೊಡ್ಡ','ಆರ್‌ಎಂಡಿ ದೊಡ್ಡ']
]

// Units are editable placeholders. No assumed price, stock or packet weight.
export const panItems = [
  ['701','Vimal','ವಿಮಲ್','Pouch'],
  ['702','Super','ಸೂಪರ್','Pouch'],
  ['703','RMD','ಆರ್‌ಎಂಡಿ','Pouch'],
  ['704','Rajnigandha','ರಜನಿಗಂಧಾ'],
  ['705','Kamla Pasand','ಕಮಲಾ ಪಸಂದ್'],
  ['706','Rajshree','ರಾಜಶ್ರೀ'],
  ['707','Pan Parag','ಪಾನ್ ಪರಾಗ್'],
  ['708','Pan Bahar','ಪಾನ್ ಬಹಾರ್'],
  ['709','Pan Vilas','ಪಾನ್ ವಿಲಾಸ್'],
  ['710','Shikhar','ಶಿಖರ್'],
  ['711','Shudh Plus','ಶುದ್ಧ್ ಪ್ಲಸ್'],
  ['712','Raj Niwas','ರಾಜ್ ನಿವಾಸ'],
  ['713','Signature','ಸಿಗ್ನೇಚರ್'],
  ['714','Supreme Pan Parag','ಸುಪ್ರೀಮ್ ಪಾನ್ ಪರಾಗ್'],
  ['715','Bahubali','ಬಾಹುಬಲಿ'],
  ['716','Madhu','ಮಧು'],
  ['717','Raunak','ರೌನಕ್'],
  ['718','Sir Gold','ಸರ್ ಗೋಲ್ಡ್'],
  ['719','Tansen','ತಾನ್‌ಸೇನ್'],
  ['720','Aashiqui','ಆಶಿಕಿ'],
  ['721','Goa No. 1 A+','ಗೋವಾ ನಂ. 1 ಎ+'],
  ['722','Tiranga First','ತಿರಂಗಾ ಫಸ್ಟ್'],
  ['723','RR','ಆರ್‌ಆರ್'],
  ['724','Hira','ಹೀರಾ'],
  ['725','Shanti','ಶಾಂತಿ'],
  ['726','Paras','ಪಾರಸ್'],
  ['727','Pan Vilas Silver Daze','ಪಾನ್ ವಿಲಾಸ್ ಸಿಲ್ವರ್ ಡೇಝ್'],
  ['728','Rajnigandha Kesar','ರಜನಿಗಂಧಾ ಕೇಸರ್'],
  ['729','Baba','ಬಾಬಾ'],
  ['730','Tulsi','ತುಳಸಿ']
]

export function upgradeCatalogue(shop){
  if (shop.panVersion >= 1) return shop
  let cat = panIndex(shop.categories)
  if (cat < 0) cat = shop.categories.push([...panLabel]) - 1
  for (const [sku,old,en,oldKn,kn] of existing){
    const p = shop.products.find(p => p.sku === sku && normal(p.en) === normal(old))
    if (!p) continue
    if (p.cat === 8) p.cat = cat
    if (p.en === old) p.en = en
    if (p.kn === oldKn) p.kn = kn
  }
  const taken = new Set(shop.products.map(p => p.sku.toLowerCase()))
  for (const [code,en,kn,unit='Pack'] of panItems){
    const current = shop.products.find(p =>
      brandKey(p.en) === brandKey(en) && normal(p.unit) === normal(unit))
    if (current) {
      if(current.cat===8) current.cat=cat
      continue
    }
    let sku=code
    while (taken.has(sku.toLowerCase())) sku='PM-'+sku
    taken.add(sku.toLowerCase())
    shop.products.push({sku,en,kn,unit,cat,price:0,half:0,stock:0,img:null})
  }
  shop.panVersion=1
  return shop
}
export function panTerms(p){
  const brand = normal(p.en)
  const alias = brand.startsWith('rmd')?'manikchand r.m.d. ಆರ್ಎಂಡಿ ಆರ್ ಎಂ ಡಿ':
    brand.startsWith('vimal')?'vimal kesari vimal kesar ವಿಮಲ್':
    brand==='rajshree'?'rajshri rajashree':
    brand==='kamlapasand'?'kamala pasand':
    brand==='panparag'?'paan parag':
    brand==='shudhplus'?'shuddh plus':
    brand==='raunak'?'rounak':''
  return ['pan masala paan masala panmasala paanmasala ಪಾನ್ ಮಸಾಲಾ ಪಾನ್ ಮಸಾಲ ಪಾನ್ಮಸಾಲಾ ಪಾನ್‌ಮಸಾಲಾ',brand,alias,
    p.unit==='Pouch'?'single sachet packet ಪೌಚ್ ಸ್ಯಾಶೆ':p.unit==='Pack'?'ಪ್ಯಾಕ್':'',
    brand.endsWith('big')?'large':brand.endsWith('small')?'mini':''].join(' ')
}
