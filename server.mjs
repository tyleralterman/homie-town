import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {randomBytes,createHash} from 'node:crypto'
import {readFileSync,createReadStream,mkdirSync} from 'node:fs'
import {homedir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {newTown,phoneDemo,enrol,snapshot,check,change,spontaneous,message} from './town.mjs'
const env=process.env
const limit=1024*260
const hash=v=>createHash('sha256').update(v).digest('hex')
const files={'/':'web/index.html','/app.js':'web/app.js','/theme.css':'web/theme.css','/map.html':'web/map.html','/map.js':'dist/map.js','/studio.js':'dist/studio.js'}
const mime={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp',png:'image/png'}
function digits(v){const n=String(v).replace(/[ ()-]/g,'');return /^\d{10}$/.test(n)?'+1'+n:n}
async function provider(url,form){
 const auth=Buffer.from(env.TWILIO_ACCOUNT_SID+':'+env.TWILIO_AUTH_TOKEN).toString('base64')
 const r=await fetch('https://'+url,{method:'POST',headers:{Authorization:'Basic '+auth},body:new URLSearchParams(form),signal:AbortSignal.timeout(10000)})
 check(r.ok,'Text service unavailable or code expired. Try again.',503)
 return r.json()
}
export function createTown({demo=false,port=4207,path,origin,transport=provider}={}){
 process.umask(0o077)
 const url=demo?'http://127.0.0.1:'+port:origin
 if(!demo){
  check(/^https:\/\//.test(url)&&new URL(url).origin===url,'Set TOWN_ORIGIN to your HTTPS origin.')
  for(const k of ['TWILIO_ACCOUNT_SID','TWILIO_AUTH_TOKEN','TWILIO_VERIFY_SID','TWILIO_SERVICE_SID','TOWN_ALLOWLIST'])check(env[k],'Missing '+k)
 }
 const allow=()=>demo?Array.from({length:6},(_,i)=>phoneDemo(i)):readFileSync(env.TOWN_ALLOWLIST,'utf8').split(/\s+/).filter(x=>/^\+[1-9]\d{7,14}$/.test(x))
 const db=new DatabaseSync(path||':memory:')
 db.exec('CREATE TABLE IF NOT EXISTS state(id INTEGER PRIMARY KEY,json TEXT);CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,member TEXT,expires INTEGER);CREATE TABLE IF NOT EXISTS limits(id TEXT PRIMARY KEY,n INTEGER,expires INTEGER)')
 const save=s=>db.prepare('INSERT OR REPLACE INTO state VALUES(1,?)').run(JSON.stringify(s))
 let state=JSON.parse(db.prepare('SELECT json FROM state').get()?.json||'null')||newTown(demo)
 const access=()=>{
  const phones=allow()
  for(const m of state.members)m.disabled=!phones.includes(m.phone)
  return phones
 }
 function rate(key,n,period){
  if(demo)return
  db.prepare('DELETE FROM limits WHERE expires<?').run(Date.now())
  const count=db.prepare('INSERT INTO limits VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET n=n+1 RETURNING n').get(hash(key),Date.now()+period).n
  check(count<=n,'Try again a little later.',429)
 }
 const verify='verify.twilio.com/v2/Services/'+env.TWILIO_VERIFY_SID+'/'
 async function deliver(events){
  if(demo)return
  for(const e of events)try{
   access()
   const msg=message(state,e,url)
   if(!msg)continue
   rate('sms'+msg.to,30,3600000)
   await transport('api.twilio.com/2010-04-01/Accounts/'+env.TWILIO_ACCOUNT_SID+'/Messages.json',{To:msg.to,MessagingServiceSid:env.TWILIO_SERVICE_SID,Body:msg.body})
  }catch{console.warn('SMS not confirmed. The notice remains in town.')}
 }
 const tick=setInterval(()=>{access();const next=structuredClone(state),events=spontaneous(next,Date.now());if(next.version!==state.version){save(next);state=next;void deliver(events)}},3600000).unref()
 const server=createServer(async(req,res)=>{
  const key=req.url.split('?')[0],send=(v,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(v))}
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'")
  try{
   if(demo)check(req.headers.host===new URL(url).host,'Local preview only',403)
   const file=Object.hasOwn(files,key)?files[key]:/^\/small-(bg[0-5]\.webp|depth\.png)$/.test(key)?'dist'+key:/^\/terrain\/(bg[0-5]\.webp|ids\.png|depth\.png)$/.test(key)?key.slice(1):null
   if(file&&req.method==='GET'){
    res.setHeader('Content-Type',mime[file.split('.').pop()])
    if(key.startsWith('/terrain/')||key.startsWith('/small-'))res.setHeader('Cache-Control','public, max-age=86400')
    createReadStream(file).on('error',()=>{res.statusCode=404;res.end()}).pipe(res);return
   }
   const token=hash((req.headers.cookie||'').match(/(?:^|; *)ht=([a-f0-9]{64})/)?.[1]||'')
   const session=db.prepare('SELECT member FROM sessions WHERE token=? AND expires>?').get(token,Date.now())
   const phones=access()
   let m=state.members.find(x=>!x.disabled&&x.id===session?.member)
   const view=()=>({demo,...(m?snapshot(state,m):{})})
   if(req.method==='GET'&&key==='/api')return send(view())
   if(req.method==='GET'&&key.startsWith('/photo/')){
    const person=state.members.find(x=>!x.disabled&&x.id===key.slice(7))
    check(m&&person?.profile.name&&person.photo,'Missing',404)
    res.writeHead(200,{'Content-Type':'image/jpeg'});return res.end(Buffer.from(person.photo.split(',')[1],'base64'))
   }
   check(key==='/api'&&req.method==='POST','Missing',404)
   check(req.headers.origin===url&&req.headers['content-type']==='application/json','Check site address.',403)
   let size=0,parts=[]
   for await(const chunk of req){size+=chunk.length;check(size<limit,'Choose a smaller picture.',413);parts.push(chunk)}
   const b=JSON.parse(Buffer.concat(parts))
   const cookie=(v,seconds)=>res.setHeader('Set-Cookie','ht='+v+'; HttpOnly; Path=/; SameSite=Lax; Max-Age='+seconds+(demo?'':'; Secure'))
   if(b.op==='logout'){
    db.prepare('DELETE FROM sessions WHERE token=?').run(token);cookie('',0);return send({demo})
   }
   if(b.op==='code'||b.op==='login'){
    const phone=digits(b.phone),start=b.op==='code'
    check(/^\+[1-9]\d{7,14}$/.test(phone),'Enter a phone number with its country code.')
    rate(b.op+phone,start?4:8,600000)
    rate('requests',500,3600000)
    const ok=phones.includes(phone)
    if(start){
     if(ok&&!demo)await transport(verify+'Verifications',{To:phone,Channel:'sms'})
     return send({demo})
    }
    check(ok&&/^\d{6}$/.test(b.code)&&(demo?b.code==='123456':(await transport(verify+'VerificationCheck',{To:phone,Code:b.code})).status==='approved'),'Check your code and approved phone number.',401)
    check(access().includes(phone),'Access unavailable.',403)
    m=enrol(state,phone);save(state)
    const k=randomBytes(32).toString('hex')
    db.prepare('DELETE FROM sessions WHERE expires<? OR token=?').run(Date.now(),token)
    db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(hash(k),m.id,Date.now()+30*86400000)
    cookie(k,30*86400);return send(view())
   }
   check(m,'Please sign in again.',401)
   const next=structuredClone(state),actor=next.members.find(p=>p.id===m.id)
   const events=change(next,actor,b)
   save(next);state=next;m=actor
   send(view());void deliver(events)
  }catch(e){send({error:e.status?e.message:'Couldn’t complete that. Please try again.'},e.status||400)}
 })
 server.on('close',()=>{clearInterval(tick);db.close()})
 return server
}
if(fileURLToPath(import.meta.url)===resolve(process.argv[1])){
 const demo=process.argv.includes('--demo'),port=Number(env.PORT||4207)
 const dir=env.TOWN_DATA||homedir()+'/.homie-town'
 if(!demo)mkdirSync(dir,{mode:0o700,recursive:true})
 const path=demo?':memory:':dir+'/town.sqlite'
 createTown({demo,port,path,origin:env.TOWN_ORIGIN}).listen(port,'127.0.0.1',()=>console.log('Homie Town · '+(demo?'fictional demo':'members')+' · http://127.0.0.1:'+port))
}
