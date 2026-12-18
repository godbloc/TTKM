'use strict'
const {assetScore}=require('../../public/equipment-price.js')
const reg={profiles:require('./profiles.cjs'),appraisals:require('./appraisal.cjs').table}
const types=require('./catalog.cjs').types
module.exports=function score(typeId,mechanism){
 const type=types.find(t=>t.id===typeId)
 if(!type)throw Error('Không có loại này')
 return assetScore(reg,{...type,typeId,mechanism})
}
