// Titles, relevant labels, preferred NYC hours and the framing for each gathering.
const playbill=[
 ['yoga','Yoga on the grass','yoga|yogi|asana|vinyasa|hatha yoga|yoga teacher',6,11],
 ['practice','Band practice','music|musician|musicians|band|singing|piano|keys|drums|drumming|drummer|music production|guitar|songwriting|making music',11,19],
 ['lantern','Lantern walk','lanterns|walking|walks|night walks|light art|festivals|ritual|hosting',18,5],
 ['poetry','Poetry open mic','poet|poetry|spoken word|writing|storytelling|writers|performance poetry',16,23,'stage'],
 ['breath','Breathwork circle','breathwork|breathwork teacher|breathing|breathwork facilitator',6,12],
 ['sketch','Plein air painters','art|arts|visual arts|artist|visual art|painting|drawing|illustration|sketching|artists',8,17],
 ['jam','Street dance cypher','hip hop|street dance|social dancing|fusion dance|breaking|dance|dancing|freestyle|house dance|dancer',13,22],
 ['kites','Kite festival','kites|kite flying|kite making|outdoors|crafts|making|fun|engineering',9,18],
 ['tea','Tea garden','tea|tea ceremony|hosting|tea party|tea parties|tea tasting|community design|salons|gatherings|hosting|cooking & hosting',10,18],
 ['film','Film night','cinema|film|filmmaking|movies|film night|animation|directing',19,4,'stage'],
 ['drums','Drum circle','drums|drumming|drummer|percussion|drum circle|music|kirtan',14,22],
 ['books','Silent book club','books|reading|writing|essays|substack|literature|book club|fiction|novels|poetry',8,18],
 ['stars','Telescope club','astronomy|stars|space|science|physics|stargazing|telescopes|experiments',19,5],
 ['still','Morning stillness','meditation|meditator|mindfulness|meditating|zen|vipassana',5,10],
 ['circus','Juggling school','circus|juggling|flow arts|acrobatics|clowning|poi',10,18],
 ['concert','Shell concert','making music|music|concerts|concert|singing|performing|singer|band|live music|musician|piano',17,23,'stage'],
 ['flow','Ribbon dance','dance|dancing|5rhythms|five rhythms|5 rhythms|gaga|flow arts|ecstatic dance|zouk|tango|bachata|salsa|movement|improv dance|contact improv|contact improvisation|butoh',9,20],
 ['picnic','Picnic','hosting|picnics|picnic|food|cooking|potluck|supper clubs|shared meals|cooking & hosting|baking|outdoors|barbecue|gardening',10,17,'wide']
].map(([id,title,labels,start,end,frame])=>({id,title,labels:labels.split('|'),start,end,frame}))
function activityMatches(labels){
 const list=new Set(labels.map(l=>l.toLowerCase().trim().replace(/[-_]+/g,' ').replace(/\s+/g,' ')))
 return playbill.filter(e=>e.labels.some(l=>list.has(l))).map(e=>e.id)
}
function programmeRotation(){
 const key='homietown.green.v1',ids=playbill.map(e=>e.id)
 let recent=[],turn=0
 try{
  const s=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(s?.recent))recent=[...new Set(s.recent.filter(id=>ids.includes(id)))]
  if(Number.isSafeInteger(s?.turn))turn=s.turn
 }catch{}
 function next(){
  const hour=Number(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'2-digit',hourCycle:'h23'}).format(new Date()))
  const remaining=playbill.filter(e=>!recent.includes(e.id))
  const pool=remaining.length?remaining:playbill.filter(e=>!recent.slice(-5).includes(e.id))
  const options=pool.flatMap(e=>{
   const preferred=e.start<e.end?hour>=e.start&&hour<=e.end:hour>=e.start||hour<=e.end
   return Array(preferred?5:1).fill(e.id)
  })
  return options[Math.floor(Math.random()*options.length)]
 }
 function visit(id){
  if(recent.length===ids.length)recent=[]
  recent=recent.filter(x=>x!==id);recent.push(id);turn++
  try{localStorage.setItem(key,JSON.stringify({recent,turn}))}catch{}
  return turn
 }
 return {next,visit}
}
// A cast member has one body. An existing visitor temporarily changes their
// routine. A label-only contact borrows a local extra for this gathering.
function greenCasting(seats){
 let attendees=[],previous='',rotation=0
 let dancers=0
 const canDance=p=>p.events.includes('jam')&&guestKey.has(p.key)&&!(partyOn&&p.close)
 const extras=new Map(),borrowed=new Map()
 function toggle(h,on){h.obj.visible=h.shadow.visible=on}
 function assign(id,turn){
  for(const c of actors){
   if(c.standIn){
    toggle(c.h,false);c.h=c.standIn.h;c.name=c.standIn.name;delete c.standIn
   }
   delete c.greenSlot;delete c.offGreen
  }
  borrowed.clear()
  const pool=privateTown&&id==='jam'?attendees.filter(canDance):attendees.filter(p=>p.events.includes(id)&&!(privateTown&&partyOn&&p.close))
  const order=seats.slice(),count=Math.min(8,pool.length)
  dancers=privateTown?count:2
  // A weighted draw without replacement. Only approved, current interests qualify.
  const priority=new Map(pool.map(p=>[p,-Math.log(Math.max(1e-8,Math.random()))/(p.weights?.[id]||1)]))
  pool.sort((a,b)=>priority.get(a)-priority.get(b))
  if(privateTown&&['practice','concert','poetry'].includes(id)){
   const players=pool.filter(e=>e.performer||e.leads.includes(id))
   if(players.length)pool.splice(0,pool.length,...players,...pool.filter(e=>!players.includes(e)))
  }
  // Keep specialised roles with a qualified character or a fictional extra.
  const typed={breath:'breathwork teacher',yoga:'yoga teacher',practice:'drums',concert:'singing',poetry:'poetry'}
  const lead=typed[id]?pool.findIndex(c=>c.leads.includes(id)):-1
  if(lead>=0)pool.unshift(pool.splice(lead,1)[0])
  let start=typed[id]&&lead<0&&!['concert','practice','poetry'].includes(id)?1:0
  const slots={
   concert:[0,1,2,6,10,11,12,13,14,15,16],practice:[0,1,2,3,4,5,6,7,8],
   poetry:[0,1,2,3,4,5,6,7,8],film:[0,1,2,3,4,5,6,7],
   jam:[16,17,18,19,20,21,22,23],picnic:[1,2,3,4,5,6,7,8]
  }[id]||[0,1,2,3,4,5,6,7,8]
  if(privateTown){
   const booked=new Set()
   for(let j=0;j<count;j++){
    const c=guestKey.get(pool[j].key)
    if(c){c.greenSlot=slots[j+start];booked.add(c)}
   }
   // Spectators use spare audience marks. Never fabricate a performer.
   const friends=actors.filter(c=>!booked.has(c)&&!(partyOn&&c.partyRoute)&&c.zone==null)
   const n=Math.min(Math.floor(actors.length/6),friends.length,4)
   const free=id==='jam'?[1,9,5,13]:seats.map((_,j)=>j).filter(j=>!slots.includes(j)&&j>=3)
   for(let j=0;j<Math.min(n,free.length);j++)friends[(j+turn)%friends.length].greenSlot=free[j]
   return
  }
  const n=turn%order.length
  order.push(...order.splice(0,n))
  order.forEach((c,i)=>c.greenSlot=i)
  for(let j=0;j<count;j++){
   const p=pool[j],slot=slots[j+start],c=order[slot]
   let visitor=guestKey.get(p.key)
   if(visitor){visitor.greenSlot=slot;c.offGreen=true;continue}
   const look=p.look%30
   let index=look
   while(extras.has(index)&&[...borrowed.values()].some(other=>other.h===extras.get(index)))index+=30
   let rig=extras.get(index)
   if(!rig){rig=person(town,look);extras.set(index,rig)}

   c.standIn={h:c.h,name:c.name}
   toggle(c.h,false);c.h=rig;c.name=p.name
   borrowed.set(p.key,c)
  }
  for(let opt of $('find').options){
   if(opt.value==='')continue
   let c=actors[+opt.value]
   if(c?.showGuest){opt.textContent=c.name;opt.disabled=opt.hidden=!!c.offGreen}
  }
 }
 function refresh(list,id,turn){
  const signature=JSON.stringify(list)
  if(signature===previous&&rotation===turn)return
  attendees=list;previous=signature;rotation=turn
  assign(id,turn)
 }
 return {canStage:id=>!privateTown||attendees.some(e=>e.events.includes(id)&&guestKey.has(e.key)&&!(partyOn&&e.close)),get dancers(){return dancers},canJam:()=>!privateTown||attendees.some(canDance),refresh,cast(id,turn){rotation=turn;assign(id,turn)},lookup:k=>borrowed.get(k)}
}


