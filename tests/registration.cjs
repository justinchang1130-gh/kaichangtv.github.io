const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const sample=['✅ 1/5 (二) 1930-2100 HEELS Basic','✅ 1/9 (六) 1800-2000 HEELS (Beg/Int)']
const [notes,options]=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2])):[
sample.map((v,i)=>v+(i?'':' [已額滿]')+'\n地點: Studio\nTaipei\n費用: $500/堂').join('\n'),sample.slice(1)]
const items=[
 ['SECTION_HEADER',notes],['TEXT','你的名字'],['TEXT','聯絡方式'],
 ['CHECKBOX','報名課程'],['SECTION_HEADER','Kai 的匯款資訊\nPayment instructions appear here from Google Forms.'],
 ['TEXT','匯款資訊'],['TEXT','有其他想說的話嗎? 🤔']
].map(([type,title],i)=>{
 const item={getType:()=>type,getId:()=>i,getTitle:()=>title,getHelpText:()=>'',createResponse:v=>v}
 if(type!=='SECTION_HEADER')item.isRequired=()=>i!==6
 if(i===3)item.getChoices=()=>options.map(v=>({getValue:()=>v}))
 for(const key of ['asSectionHeaderItem','asTextItem','asCheckboxItem'])item[key]=()=>item
 return item
})
const cache=new Map()
let submitted=0
const fake={isAcceptingResponses:()=>true,collectsEmail:()=>false,hasLimitOneResponsePerUser:()=>false,isQuiz:()=>false,
 getItems:()=>items,getItemById:i=>items[i],getDescription:()=> 'Taipei · Registration preview',getTitle:()=> 'KAI CHANG CHOREOGRAPHY',
 createResponse:()=>({withItemResponse(){},submit(){submitted++;return {getId:()=>1}}})}
const context={Date:class extends Date{static now(){return Date.parse('2027-01-01T10:00:00Z')}},
 Utilities:{DigestAlgorithm:{},computeDigest:(_,s)=>s,base64EncodeWebSafe:s=>Buffer.from(s).toString('base64')},
 LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})}}
vm.runInNewContext(fs.readFileSync('google/Registration.gs','utf8'),context)
context.source_=()=>fake
context.json_=v=>v
const data=context.doGet()
assert.deepEqual(Array.from(data.classes,c=>c.sold),[true,false])
assert.equal(data.items.find(i=>i.id==='3').options.length,1)
const value=data.classes[1].value
const post=(answers,version=data.version)=>context.doPost({postData:{contents:JSON.stringify({answers,version,id:'a'.repeat(36)})}})
const answers={1:['Preview'],2:['test'],3:[value],5:['test']}
assert.equal(post({}).error,'invalid')
assert.equal(post({...answers,3:[sample[0]]}).error,'changed')
assert.equal(post(answers,'old').error,'changed')
assert.equal(submitted,0)
assert(post(answers).ok&&post(answers).ok)
assert.equal(submitted,1)
fake.isAcceptingResponses=()=>false
assert(context.doGet().closed)
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(data))
console.log('Passed: dates, sold out, required fields, stale version, duplicate and closed form')
