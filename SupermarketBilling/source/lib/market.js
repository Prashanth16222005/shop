import {upgradeCatalogue} from './pan-masala.js'
const additions=[
 [0,'Basmati Rice','ಬಾಸ್ಮತಿ ಅಕ್ಕಿ','1 kg'],
 [0,'Jowar Flour','ಜೋಳದ ಹಿಟ್ಟು','1 kg'],
 [0,'Brown Rice','ಕಂದು ಅಕ್ಕಿ','1 kg'],
 [0,'Masoor Dal','ಮಸೂರ ಬೇಳೆ','1 kg'],
 [0,'Rajma','ರಾಜ್ಮಾ','1 kg'],
 [0,'Green Gram','ಹೆಸರು ಕಾಳು','1 kg'],
 [0,'White Peas','ಬಿಳಿ ಬಟಾಣಿ','1 kg'],
 [0,'Sabudana','ಸಬ್ಬಕ್ಕಿ','500 g'],
 [0,'Cashews','ಗೋಡಂಬಿ','100 g'],
 [0,'Almonds','ಬಾದಾಮಿ','100 g'],
 [0,'Raisins','ಒಣದ್ರಾಕ್ಷಿ','100 g'],
 [0,'Dates','ಖರ್ಜೂರ','250 g'],
 [0,'Oats','ಓಟ್ಸ್','500 g'],
 [0,'Corn Flakes','ಕಾರ್ನ್ ಫ್ಲೇಕ್ಸ್','250 g'],
 [0,'Honey','ಜೇನುತುಪ್ಪ','250 g'],
 [0,'Sesame Oil','ಎಳ್ಳೆಣ್ಣೆ','1 L'],
 [0,'Idli Rava','ಇಡ್ಲಿ ರವೆ','1 kg'],
 [1,'Cheese Slices','ಚೀಸ್ ಸ್ಲೈಸ್','100 g'],
 [1,'Milk Powder','ಹಾಲಿನ ಪುಡಿ','500 g'],
 [1,'Brown Bread','ಬ್ರೌನ್ ಬ್ರೆಡ್','400 g'],
 [1,'Pav Buns','ಪಾವ್ ಬನ್','6 pcs'],
 [1,'Idli Dosa Batter','ಇಡ್ಲಿ ದೋಸೆ ಹಿಟ್ಟು','1 kg'],
 [1,'Ice Cream','ಐಸ್ ಕ್ರೀಮ್','500 ml'],
 [2,'Banana Chips','ಬಾಳೆ ಚಿಪ್ಸ್','100 g'],
 [2,'Peanut Chikki','ಕಡಲೆ ಮಿಠಾಯಿ','1 pc'],
 [2,'Murukku','ಚಕ್ಕುಲಿ','200 g'],
 [2,'Popcorn','ಪಾಪ್ ಕಾರ್ನ್','100 g'],
 [2,'Cream Biscuits','ಕ್ರೀಮ್ ಬಿಸ್ಕತ್ತು','100 g'],
 [2,'Cake','ಕೇಕ್','250 g'],
 [3,'Orange Juice','ಕಿತ್ತಳೆ ರಸ','1 L'],
 [3,'Cola','ಕೋಲಾ','750 ml'],
 [3,'Soda Water','ಸೋಡಾ ನೀರು','600 ml'],
 [3,'Green Tea','ಹಸಿರು ಚಹಾ','25 pcs'],
 [4,'Laundry Bar','ಬಟ್ಟೆ ಸೋಪು','200 g'],
 [4,'Toilet Cleaner','ಶೌಚಾಲಯ ಕ್ಲೀನರ್','500 ml'],
 [4,'Tissue Paper','ಟಿಶ್ಯೂ ಪೇಪರ್','Pack'],
 [4,'Garbage Bags','ಕಸದ ಚೀಲಗಳು','Pack'],
 [4,'Scrub Pad','ಸ್ಕ್ರಬ್ ಪ್ಯಾಡ್','1 pc'],
 [4,'Broom','ಪೊರಕೆ','1 pc'],
 [5,'Apple','ಸೇಬು','1 kg'],
 [5,'Orange','ಕಿತ್ತಳೆ','1 kg'],
 [5,'Grapes','ದ್ರಾಕ್ಷಿ','1 kg'],
 [5,'Carrot','ಕ್ಯಾರೆಟ್','1 kg'],
 [5,'Beans','ಹುರಳಿಕಾಯಿ','1 kg'],
 [5,'Cucumber','ಸೌತೆಕಾಯಿ','1 kg'],
 [5,'Brinjal','ಬದನೆಕಾಯಿ','1 kg'],
 [5,'Cabbage','ಎಲೆಕೋಸು','1 kg'],
 [5,'Capsicum','ದೊಣ್ಣೆ ಮೆಣಸಿನಕಾಯಿ','1 kg'],
 [5,'Okra','ಬೆಂಡೆಕಾಯಿ','1 kg'],
 [5,'Coriander Leaves','ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು','Bunch'],
 [6,'Cardamom','ಏಲಕ್ಕಿ','25 g'],
 [6,'Cloves','ಲವಂಗ','25 g'],
 [7,'Baby Diapers','ಮಗುವಿನ ಡೈಪರ್','Pack']
]
export function upgradeShop(shop){
 upgradeCatalogue(shop)
 if(shop.marketVersion===1)return shop
 const used = new Set(shop.products.flatMap(p=>[p.sku.toLowerCase(),p.barcode]))
 additions.forEach(([cat,en,kn,unit],i)=>{
  if(shop.products.some(p=>p.en.toLowerCase()===en.toLowerCase() && p.unit===unit))return
  let sku=String(801+i)
  while(used.has(sku.toLowerCase()))sku='M-'+sku
  used.add(sku)
  shop.products.push({sku,en,kn,unit,cat,price:0,half:0,stock:0,img:null})
 })
 shop.marketVersion=1
 shop.holds??=[]
 return shop
}
export {byWeight} from './weight.js'
export const findCode=(products,value)=>products.find(p=>!p.hidden&&value.trim()&&[p.sku,p.barcode].some(v=>v&&v.toLowerCase()===value.trim().toLowerCase()))
export function lineAmount(rate,qty){
 return Math.round(rate*Math.round(qty*1000)/1000)
}
export function savings(lines,off){
 return off+lines.reduce((a,l)=>a+Math.max(0,lineAmount(l.mrp||l.rate,l.qty)-lineAmount(l.rate,l.qty)),0)
}
