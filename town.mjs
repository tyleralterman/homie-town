import {randomUUID} from 'node:crypto'
import {publicPlaces,freePlots,homePlot} from './places/index.mjs'
import {designs} from './workshop/designs.mjs'
export function check(ok,reason='Invalid request',status=400){
 if(!ok)throw Object.assign(new Error(reason),{status})
}
const text=(v,n=120)=>typeof v==='string'?v.trim().slice(0,n):''
const one=(v,list)=>list.includes(v)?v:list[0]
const hex=(c,f)=>/^#[a-f0-9]{6}$/i.test(text(c))?text(c):f
export function style(s={}){
 const slot=(key,kind)=>designs.some(d=>d.slot===kind&&d.id===s[key])?s[key]:''
 return {look:Number.isInteger(s.look)&&s.look>=0&&s.look<30?s.look:3,
  shirt:hex(s.shirt,'#13756d'),skin:hex(s.skin,'#ce815a'),locks:hex(s.locks,'#442636'),
  paint:hex(s.paint,'#eba56a'),roof:hex(s.roof,'#20746a'),shape:one(s.shape,['cottage','dome','tower','shop']),
  glasses:s.glasses===true,beard:s.beard===true,pin:slot('pin','head'),garden:slot('garden','garden'),
  style:one(s.style,['curls','short','bob','crop','long','straight','ringlets','tight crop','bald'])}
}
function cleanProfile(v){
 const links=(Array.isArray(v.links)?v.links:[]).slice(0,6).filter(l=>l?.url).map(l=>{
  const url=text(l.url,600)
  check(/^https?:\/\//i.test(url)&&URL.canParse(url)&&!new URL(url).username&&!new URL(url).password,'Use a full web address starting with https://')
  return {url,label:text(l.label,40)||new URL(url).hostname,where:one(l.where,['Both','House','Profile'])}
 })
 const tags=[...new Map((Array.isArray(v.tags)?v.tags:[]).map(t=>text(t,32)).filter(Boolean).map(t=>[t.toLowerCase(),t])).values()].slice(0,12)
 return {name:text(v.name,48),tags,bio:text(v.bio,450),dream:text(v.dream,700),news:text(v.news,240),
  status:one(v.status,['','Single','In a relationship','Married','It’s complicated']),dating:v.dating===true&&v.adult===true,
  house:text(v.house,50),service:text(v.service,300),links,theme:one(v.theme,['Meadow','Sunset','Night','Lilac']),extra:text(v.extra,600),style:style(v.style)}
}
export const channels=['talk','match','gift','prank','life','help','intro']
export const phoneDemo=n=>'+120255501'+String(n).padStart(2,'0')
export function newTown(demo){
 const state={members:[],events:[],pairs:{},venues:[],next:0,version:0}
 if(demo){
  for(const [i,[name,tags,dream,house,service]] of [
   ['Juniper Fox','Art,Tea,Meditation','Open a tiny teahouse in an old greenhouse.','Juniper Tea','Drop by for tea and a sketch.'],
   ['Pip Finch','Music,Dance,Tea','Find a drummer for a sunset concert.','Finch Records','Bring a favourite song.'],
   ['Marigold Moon','Art,Gardening,Writing','Illustrate a field guide to wildflowers.','Marigold Press','I draw little maps.'],
   ['Otter Reed','Meditation,Music,Walking','Record a dawn chorus with friends.','Sound Garden','Field recording walks.'],
   ['Kit Cloud','Writing,Dance,Games','Write a two-person mystery.','Cloud House','Tabletop games.']
  ].entries()){
   const m=enrol(state,phoneDemo(i+1))
   m.profile=cleanProfile({name,tags:tags.split(','),dream,house,service,dating:i===1,adult:true,theme:['Meadow','Sunset','Lilac','Night'][i%4],style:{look:i+5,style:['bob','short','long','curls','crop'][i],skin:['#ae613b','#f2ad88','#713c30'][i%3],shirt:['#267874','#ff9a46','#ca5379'][i%3],shape:['shop','dome','tower','cottage'][i%4]}})
  }
 }
 return state
}
export function enrol(state,phone){
 let member=state.members.find(m=>m.phone===phone)
 if(!member){
  check(state.next<172,'The town needs more home plots.',409)
  member={id:randomUUID(),phone,profile:cleanProfile({}),plot:homePlot(state.next++),prefs:{},photo:'',updated:0,lastSeen:0}
  state.members.push(member)
 }
 return member
}
const pairKey=(a,b)=>[a,b].sort().join(':')
const enabled=(s,id)=>s.members.find(m=>m.id===id&&m.profile.name&&!m.disabled)
export function snapshot(s,m){
 const people=s.members.filter(p=>p===m||enabled(s,p.id)).map(p=>{
  const v={...p.profile,id:p.id,plot:p.plot,photo:p.photo?'/photo/'+p.id+'?v='+p.updated:'',updated:p.updated,gift:!!p.gift}
  if(m!==p){
   if(!m.profile.dating)delete v.dating
   const pair=s.pairs[pairKey(m.id,p.id)]
   v.talk=pair?.state==='pending'?(pair.from===m.id?'sent':'received'):pair?.state||''
   if(v.talk==='connected')v.number=p.phone
  }
  return v
 })
 return {version:s.version,me:m.id,people,prefs:m.prefs,lastSeen:m.lastSeen,
  events:s.events.filter(e=>e.to===m.id&&enabled(s,e.from)).slice(-80).reverse(),
  places:[...publicPlaces,...s.venues],plots:freePlots.filter(n=>!s.venues.some(v=>v.plot===n)),
  pieces:designs.map(({id,name,slot})=>({id,name,slot}))}
}
export function change(s,m,b,now=Date.now()){
 const who=id=>enabled(s,id),p=who(b.to),out=[]
 function notify(target,type,from,body='',other=''){
  const e={id:randomUUID(),to:target.id,from:from.id,type,body,other,at:now}
  s.events.push(e)
  if(target.prefs[type])out.push(e)
 }
 check(b&&typeof b==='object')
 if(b.op==='profile'){
  const v=cleanProfile(b.profile||{})
  check(v.name,'Choose a display name.')
  if(b.photo!==undefined){
   check(b.photo===''||typeof b.photo==='string'&&b.photo.length<220000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(b.photo),'Choose a smaller photo.')
   m.photo=b.photo
  }
  m.profile=v;m.updated=now
 }else if(b.op==='prefs'){
  m.prefs=Object.fromEntries(channels.map(k=>[k,b.prefs?.[k]===true]))
 }else if(b.op==='seen'){m.lastSeen=now}
 else{
  check(m.profile.name,'Choose a display name first.')
  if(b.op==='place'){
   check(freePlots.includes(b.plot)&&!s.venues.some(v=>v.plot===b.plot),'This plot has been taken. Choose another.',409)
   check(text(b.name)&&s.venues.filter(v=>v.owner===m.id).length<3,'Name your place. Each member can add three places.')
   s.venues.push({id:randomUUID(),plot:b.plot,owner:m.id,name:text(b.name,50),about:text(b.about,200),style:style(b.style),action:one(b.action,['Dance','Read','Wave','Sip tea'])})
  }else if(b.op==='remove'){
   const i=s.venues.findIndex(v=>v.id===b.id&&v.owner===m.id)
   check(i!==-1,'Only the builder can remove this place.',403);s.venues.splice(i,1)
  }else if(b.op==='open'){m.gift=false}
  else{
   check(p&&p!==m,'Choose someone in town.')
   const key=pairKey(m.id,p.id),pair=s.pairs[key]
   if(b.op==='talk'){
    check(b.consent===true,'Please confirm the number exchange.')
    if(!pair){
     s.pairs[key]={state:'pending',from:m.id}
     notify(p,'talk',m)
    }else if(pair.state==='pending'&&pair.from!==m.id){
     pair.state='connected';notify(p,'match',m);notify(m,'match',p)
    }
   }else if(b.op==='pass'){
    check(pair?.state==='pending')
    pair.state='closed'
   }else{
    check(['prank','help','gift','intro'].includes(b.op))
    const recent=s.events.filter(e=>e.from===m.id&&now-e.at<3600000)
    check(recent.length<30&&!recent.some(e=>e.type===b.op&&e.to===p.id&&now-e.at<60000),'Give them a minute before sending another.',429)
    if(b.op==='intro'){
     const q=who(b.other)
     check(q&&q!==p&&q!==m,'Pick two different friends.')
     notify(p,'intro',m,text(b.body,220),q.id);notify(q,'intro',m,text(b.body,220),p.id)
    }else{
     if(b.op==='gift'){check(!p.gift,'There’s already a present at this door.');p.gift=true}
     if(b.op==='help')check(p.profile.dream&&text(b.body),'Add an offer for their dream.')
     notify(p,b.op,m,text(b.body,300))
    }
   }
  }
 }
 s.version++
 return out
}
// One simulation beat per member per local server day, independent of login.
export function spontaneous(s,now){
 const out=[]
 for(const m of s.members){
  if(m.disabled||!m.profile.name||now-(m.beat||m.updated)<86400000)continue
  m.beat=now
  const body=['danced on the Green','read a book at the gallery','went for a morning walk','stopped for tea'][Math.floor(Math.random()*4)]
  const e={id:randomUUID(),to:m.id,from:m.id,type:'life',body,at:now}
  s.events.push(e);s.version++
  if(m.prefs.life)out.push(e)
 }
 return out
}
export function message(s,event,url){
 const person=enabled(s,event.from),target=enabled(s,event.to)
 if(!person||!target||!target.prefs[event.type])return
 const {type}=event,name=person.profile.name,link=url+'/#person/'+person.id
 const status=s.pairs[pairKey(person.id,target.id)]?.state
 if(type==='match'&&status!=='connected'||type==='talk'&&status!=='pending')return
 const headline=type==='match'?'You both said yes! '+name+' '+person.phone:type==='life'?'Your avatar '+event.body:name+' '+({talk:'would like to talk.',intro:'suggested a connection.',help:'offered help.',gift:'left a present.',prank:'sent a confetti prank.'}[type])
 return {to:target.phone,body:'Homie Town · '+headline+' '+(type==='intro'?url+'/#inbox':link)+' Reply STOP to opt out.'}
}
