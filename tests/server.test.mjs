import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {once} from 'node:events'
import {createTown} from '../server.mjs'
import {phoneDemo} from '../town.mjs'
test('Member server with fake SMS transport, sessions and approved list',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'town-test-')),list=join(dir,'numbers')
 const one=phoneDemo(8),two=phoneDemo(9)
 writeFileSync(list,[one,two].join('\n'))
 Object.assign(process.env,{TWILIO_ACCOUNT_SID:'test',TWILIO_AUTH_TOKEN:'mock',TWILIO_SERVICE_SID:'test',TWILIO_VERIFY_SID:'test',TOWN_ALLOWLIST:list})
 const origin='https://example.org',texts=[]
 const server=createTown({origin,path:join(dir,'test.sqlite'),transport:async(url,msg)=>{
  if(url.endsWith('VerificationCheck'))return {status:msg.Code==='654321'?'approved':'pending'}
  texts.push(msg);return {}
 }})
 server.listen(0,'127.0.0.1');await once(server,'listening')
 t.after(()=>{server.close();rmSync(dir,{recursive:true,force:true})})
 const host='http://127.0.0.1:'+server.address().port
 async function call(cookie='',body,site=origin){
  const r=await fetch(host+'/api',{method:body?'POST':'GET',headers:{origin:site,'content-type':'application/json',cookie},body:JSON.stringify(body)})
  return {...await r.json(),cookie:r.headers.get('set-cookie'),status:r.status}
 }
 assert.equal((await call()).people,undefined)
 assert.equal((await call('',{op:'code',phone:one},'https://other.example.org')).status,403)
 await call('',{op:'code',phone:phoneDemo(5)});assert.equal(texts.length,0)
 assert.equal((await call('',{op:'login',phone:one,code:'123456'})).status,401)
 const sign=async(phone,name)=>{
  await call('',{op:'code',phone})
  const auth=await call('',{op:'login',phone,code:'654321'})
  assert.match(auth.cookie,/HttpOnly.*Secure/)
  const cookie=auth.cookie.split(';')[0]
  await call(cookie,{op:'prefs',prefs:{match:true}})
  await call(cookie,{op:'profile',profile:{name,tags:['Tea']}})
  return {cookie,id:auth.me}
 }
 const a=await sign(one,'Puff'),b=await sign(two,'Pear')
 await call(a.cookie,{op:'profile',to:b.id,profile:{name:'Puff',phone:two,id:b.id,privateNotes:'hidden'}})
 const v=await call(b.cookie)
 assert.equal(v.people.find(p=>p.id===b.id).name,'Pear');assert(!JSON.stringify(v).includes('hidden'))
 assert.equal((await call(a.cookie,{op:'profile',profile:{name:'Puff',links:[{url:'javascript:bad'}]}})).status,400)
 await call(a.cookie,{op:'talk',to:b.id,consent:true});assert.equal(texts.length,2)
 await call(b.cookie,{op:'talk',to:a.id,consent:true});assert.equal(texts.length,4)
 assert(texts[2].Body.includes(two));assert(texts[3].Body.includes(one))
 writeFileSync(list,one)
 assert.equal((await call(b.cookie)).me,undefined)
 assert.equal((await call(a.cookie)).people.length,1)
 await call(a.cookie,{op:'logout'});assert.equal((await call(a.cookie)).me,undefined)
})
