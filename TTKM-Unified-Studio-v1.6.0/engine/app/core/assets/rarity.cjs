'use strict'
const counts=require('../../../data/assets/repeat-count.json')
const tiers=[[1,'Phổ thông',1],[5,'Ít gặp',1.1],[100,'Hiếm',1.5],[10000,'Cực kỳ hiếm',2],[100000,'Kỳ trân dị bảo',3],[1e7,'Bảo vật quốc gia',5],[1e9,'Chí bảo thiên hạ',8],[1e12,'Thiên hạ kỳ trân',12]]
function rarity(words,price){
 if(words.length!==19||words.some(w=>!/^[1-9]{4}$/.test(w)))throw Error('Sai 19 Cục')
 const groups={}
 words.forEach((w,i)=>(groups[w]??=[]).push(i+1))
 const repeats=Object.entries(groups).filter(x=>x[1].length>1).sort((a,b)=>b[1].length-a[1].length)
 const k=repeats[0]?.[1].length??1
 const odds=counts[0]/counts[k]
 const level=tiers.findLastIndex(t=>odds>=t[0])
 const [,title,factor]=tiers[level]
 return {k,repeats,level,title,factor,odds,exact:k===1||k>=10,collector:price>0?Math.round(price*factor):null}
}
module.exports=rarity
