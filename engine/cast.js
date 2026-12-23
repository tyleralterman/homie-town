// Door positions are in metres. Hit areas use the reference framing, 1040 x 693.
let shops=[
 ['Cherrytree',105,301,43,73,-25.02,-.07,'coffee','library',2],
 ['Books',185,300,42,82,-20.18,.04,'library','study',3],
 ['Solar Café',258,350,37,39,-15.4,-.38,'coffee','',1],
 ['Bakery',368,334,44,65,-9.26,.05,'bake','coffee',2],
 ['Gallery',732,343,44,80,12.5,.03,'studio','dance',3],
 ['Records',814,365,43,71,17.62,.38,'records','dance',2],
 ['Ember Glass',901,405,49,38,23.1,.85,'studio','',1],
 ['Studio',1004,366,45,78,29.37,0,'studio','study',3],
 ['Orangery',422,213,61,64,-8.126,-12,'green','',1],
 ['Lookout',931,249,69,63,22.936,-12.2,'study','library',2],
 ['Apricot Hour',177,472,65,48,-18.43,15.55,'coffee','',1],
 ['Rowan Cottage',751,501,39,33,15.93,13,'home','study',2],
 ['Ivy Cottage',872,495,38,39,23.3,12.9,'home','library',2],
 ['Pear Cottage',738,554,51,51,15.68,19.38,'home','study',2],
 ['Linden Cottage',862,582,48,38,23.75,21.49,'home','library',2],
 ['Copper House',905,539,30,44,25.26,16.64,'green','home',2]
].map(([name,x,y,w,h,a,z,l,u,n],id)=>({name,x,y,w,h,a,z,floors:[l,u,'home'].slice(0,n),id}))
let openAir=[['Lantern Grove',234,166],['Sun Steps',678,241],['Sun Court',464,363],['Tidal Observatory',805,203],['Bandstand',417,469],['Great Lawn',298,522],['Orchard table',316,229],['Sculpture court',844,274],['Porch green',813,544]]
const actors=[],roster='Nell Sol Kit Ana Elio Lin Mo Pia Ash Remy August Rae Jo Rio Nellie Theo Mina Lou Jin Bri Cal Giya Alex Jules Terry Lee Max Robin Inez Sky Ellis Luz Leo Nico Lux Tavi Sylvie Briar Cedar Kai Noa Tom Etta Shea Uma Teo Wes Issa Tam Mae Olly Fay Jade Rui Yara Dara Simone Oren Wren Beau Lark Noé Elle Amal Izzy Yan Lois Ari Ella Tess Indy Reed Cass Sage Willow Brielle'.split(' ')
let pid=0
function add(id,script,hat=hats[id]){
 let h=privateTown?null:person(town,id,hat)
 let c={h,id:pid,name:roster[pid++],script}
 actors.push(c);return c
}
const words={listening:'Listening',dance:'Dancing',read:'Reading',wave:'Waving hello',listen:'Flipping through records',sit:'Having coffee',sip:'Sipping coffee',bow:'Taking a quiet moment',hug:'Sharing a hug',chat:'Chatting',picnic:'Having a picnic',walk:'Walking',idle:'Taking a breather'}
function standing(id,x,y,z,a,action,loc,hat){
 return add(id,t=>({x,y,z,a,action:Array.isArray(action)?action[Math.floor((t+id*2)/5)%action.length]:action,loc}),hat)
}
function routeFor(seq,phase){
 let pieces=[],prev=seq.at(-1),len=0
 for(let point of seq){
  let [x,z,wait,action,loc,dir=0,room,y=.287]=point
  let [u,v,,,,,,w=.287]=prev,d=Math.hypot(x-u,z-v)
  if(d>.001){
   let a=Math.atan2(x-u,z-v)
   pieces.push([d/1.56,r=>({x:mix(u,x,r),z:mix(v,z,r),y:mix(w,y,r),a,action:'walk',loc:'to '+loc,dist:r*d})]);len+=d/1.56
  }
  if(wait){pieces.push([wait,r=>({x,y,z,a:dir,action,loc,room})]);len+=wait}
  prev=point
 }
 return t=>{
  let r=(t+phase)%len
  for(let [seconds,fn] of pieces){if(r<seconds)return fn(r/seconds);r-=seconds}
 }
}
const pathNode=(x,z,loc,y=.19)=>[x,z,0,'walk',loc,0,null,y]
function doorway(id,duration,act){
 let s=shops[id],side=({3:-10.11,4:13.32,5:16.96})[id]??s.a
 return [pathNode(side,2.2,s.name,.29),pathNode(side,s.z+.32,s.name,.22),[s.a,s.z-.56,duration,act,s.name,.113,id,.22],pathNode(side,s.z+.32,'Main Street',.22),pathNode(side,2.236,'Main Street',.287)]
}
function populate(){
 let dance=[-13.54,14.71,11,'dance','Town Green',.61,undefined,.794],lawn=pathNode(-10,13.4,'Town Green',.79)
 add(0,routeFor([dance,lawn,pathNode(-10.35,7.011,'the bakery',.29),pathNode(-10.36,3.89,'the bakery'),...doorway(3,6,'sip'),pathNode(-10.36,3.89,'Town Green'),pathNode(-10.35,7.011,'Town Green',.29),lawn],1))
 add(11,routeFor([[-3.811,.058,12,'bow','Sun Court',.23],pathNode(-3.6,3.88,'the café'),pathNode(-14.96,3.88,'the café'),[-14.96,1.957,6,'sip','Solar Café',.64],pathNode(-14.96,3.814,'Sun Court'),pathNode(-3.6,3.814,'Sun Court')],1),'brim')
 add(16,routeFor([[ -20.28,1.15,6,'read','Books',-.23],pathNode(-20.17,3.67,'Cherrytree'),pathNode(-25.02,3.67,'Cherrytree'),...doorway(0,10,'sit'),pathNode(-25.02,4.07,'Books'),pathNode(-20.36,4.07,'Books'),...doorway(1,7,'read')],5.65))
 // Two friends approach from opposite ends of the same stretch, embrace, then stop to talk.
 for(let k of [-1,1])add(k<0?3:4,t=>{
  let u=t%25,dx= u<5?mix(7,.317,u/5):u<7.65?.317:u<8.72?mix(.317,.85,curve((u-7.65)/1.07)):u<16?.85:u<21?mix(.85,7,(u-16)/5):7
  let action=u<5?'walk':u<7.65?'hug':u<8.72?'idle':u<16?'chat':u<21?'walk':'wave'
  return {x:2.18+k*dx,y:.194,z:4.82+.051*k,a:-k*1.571+(u>16&&u<21?PI:0),action,loc:'Main Street',dist:dx*(u>16?1:-1)+10}
 })
 for(let [id,start,end,z,shift] of [[6,-27,-8,5.66,3],[9,8.93,27,3.616,11],[24,-17.67,-.44,3.156,5],[7,10.49,24.31,5.46,2],[25,-7.38,12.17,6.06,13]]){
  let y=z>6.4?.29:.192
  add(id,routeFor([[end,z,2.8,'wave','Main Street',.24,null,y],[start,z,2.1,'idle','Main Street',1.28,null,y]],shift))
 }
 add(15,routeFor([[16.934,1.287,5,'listen','Records',.112],pathNode(16.934,3.1,'the gallery'),pathNode(12.505,3.1,'the gallery'),...doorway(4,5,'chat'),pathNode(12.51,4.217,'Records'),pathNode(17.64,4.217,'Records'),...doorway(5,8,'listen')],2))
 standing(8,-25.923,.283,1.382,.928,['sip','chat'],'Cherrytree')
 standing(22,-24.49,.283,1.662,-1.09,['chat','sip'],'Cherrytree')
 standing(26,-19.895,2.39,-15.863,.198,'bow','Lantern Grove')
 standing(18,-6.374,1.88,-13.932,-.59,['sip','idle'],'the orangery')
 standing(12,7.85,1.988,-13.45,.163,'bow','Sun Steps')
 standing(19,15.77,2.038,-16.243,-.46,'dance','the observatory')
 standing(13,22.43,1.95,-13.29,.454,'read','the lookout')
 shows.seat(25,0)
 shows.seat(17,1)
 shows.seat(10,2)
 shows.seat(21,3)
 shows.seat(14,4)
 standing(2,-18.52,.814,14.997,-.66,'sip','Apricot Hour')
 standing(19,21.839,.353,.319,.539,'read','Ember Glass')
 shows.seat(23,5)
 shows.seat(28,6)
 for(let k of [-1,1])add(k===1?27:20,t=>{
  let u=(t/17+(k===1?.27:.74))%1,r=u<.5?u*2:2-u*2,a=k>0?[-.31,1.69,-9.32]:[5.86,.865,12.38],b=k>0?[8.03,1.666,-8.45]:[13.41,.89,12.17]
  return {x:mix(a[0],b[0],r),y:mix(a[1],b[1],r)+sin(r*PI)*(k>0?.289:.426),z:mix(a[2],b[2],r),a:u<.5?1.51:-1.64,dist:u*16,action:'walk',loc:k>0?'the orchard':'the river walk'}
 })
 add(1,routeFor([[18.27,14.38,4,'read','Porch green',.06,null,.78],[20,11.53,0,'','the market',0,null,.77],[21.362,7.05,3,'wave','the market',-.43,null,.294],[20,11.53,0,'','Porch green',0,null,.77]],2))
}
// Resolve social actions after *all* routes and event seats have been sampled.
// This way an absent neighbour, a change of floor, or a trip to the green
// affects both the caption and the pose in the very same frame.
const companyRules={
 chat:{range:2.48,with:['chat','listening','idle','sip','wave']},
 listening:{range:2.48,with:['chat','teach']},
 hug:{range:.84,with:['hug']},
 teach:{range:4.6,with:['idle','listening','chat','sip']},
 wave:{range:4.3,with:['idle','wave','sip','walk','chat','picnic']}
}
// Reading, writing, meditation, prayer and other independent actions keep
// their own poses. A programme can also be practised solo.
function quietAction(a){
 if(a.action==='teach')return 'read'
 if(a.action==='hug')return 'idle'
 if(/River|boathouse|lookout|river walk/i.test(a.loc))return 'view'
 if(/writing|studio|books|library|university|fractal/i.test(a.loc))return 'read'
 if(/coffee|bakery|café|cherrytree|backyard/i.test(a.loc))return 'sip'
 if(/spirituality|lantern grove|sun steps/i.test(a.loc))return 'bow'
 return 'idle'
}
function resolveCompany(cast,time){
 const waiting=[],paired=new Set()
 for(const person of cast){
  const a=person.state
  if(!a)continue
  delete a.partnerId
  if(Object.hasOwn(companyRules,a.action))waiting.push(person)
  if(a.action==='carry'||a.action==='breath'||a.action==='cheer'){
   const other=cast.some(q=>q!==person&&q.state&&q.greenSlot!=null&&q.state.loc===a.loc&&
    (a.action==='cheer'?['dance','sing','recite','keys','drums'].includes(q.state.action):a.action===q.state.action))
   if(!other){
    if(a.action==='cheer')a.action='idle'
    else a.caption=a.action==='carry'?'Walking':'Practising breathwork'
   }
  }
 }
 function neighbour(p,rule){
  const a=p.state
  let best=null,distance=rule.range**2
  for(const q of cast){
   if(p===q||paired.has(q))continue
   const b=q.state
   if(!b||!rule.with.includes(b.action)||(a.room??null)!==(b.room??null)||(a.floor??0)!==(b.floor??0)||Math.abs(a.y-b.y)>.32)continue
   if(a.loc!==b.loc&&!(a.action==='wave'&&b.action==='walk'&&a.room==null))continue
   const d=(a.x-b.x)**2+(a.z-b.z)**2
   if(d<.16||d>distance)continue
   distance=d;best=q
  }
  return best
 }
 function face(a,b){a.a=Math.atan2(b.x-a.x,b.z-a.z)}
 for(const action of ['hug','teach','chat','wave']){
  for(const p of waiting){
   const a=p.state
   if(paired.has(p)||a.action!==action)continue
   const q=neighbour(p,companyRules[action])
   if(!q)continue
   const b=q.state
   paired.add(p);face(a,b);a.partnerId=q.id
   if(action==='wave'&&b.action!=='wave')continue
   paired.add(q);face(b,a);b.partnerId=p.id
   if(action==='teach')b.action='listening'
   if(action==='chat'){
    const answer=(Math.floor(time/3.7)+(p.id||0))%2===1
    a.action=answer?'listening':'chat'
    b.action=answer?'chat':'listening'
   }
  }
 }
 for(const p of waiting)if(!paired.has(p))p.state.action=quietAction(p.state)
}
function animateTown(t){
 beginFrame()
 for(const c of actors){
  if(c.offGreen||c.invited&&!partyOn){
   c.state=null;c.h.obj.visible=c.h.shadow.visible=false
   continue
  }
  const route=c.greenSlot!=null?shows.state(c.greenSlot):partyOn&&c.partyRoute?c.partyRoute(t):c.script(t)
  c.state={...route}
 }
 resolveCompany(actors,t);playScene(t)
 for(const c of actors){
  const a=c.state
  if(!a)continue
  c.h.obj.visible=c.h.shadow.visible=a.room==null
  if(c.h.obj.visible&&!simpleActor(c,a))moveLocal(c,a,t)
 }
 endFrame()
}

// Resolve names only for the open card, from this frame's live participants.
// A shared interest or an address does not by itself imply an interaction.
function socialLines(c,cast){
 const a=c.state,lines=[]
 const add=(label,list)=>{if(list.length)lines.push({label,list})}
 if(!a)return lines
 if(a.parts){
  add('With',cast.filter(q=>a.parts.includes(q.id)&&q.state?.parts?.includes(c.id)))
  return lines
 }
 if(a.partnerId!=null){
  const q=cast.find(x=>x.id===a.partnerId&&x!==c&&x.state)
  if(q)add(({kiss:'Kissing',smitten:'Falling for',chat:'Chatting with',listening:'Listening to',hug:'Hugging',teach:'Teaching',wave:'Waving to'})[a.action]||'With',[q])
  return lines
 }
 const near=cast.filter(q=>{
  const b=q.state
  return q!==c&&b&&a.loc===b.loc&&(a.room??null)===(b.room??null)&&(a.floor??0)===(b.floor??0)&&
   Math.abs(a.y-b.y)<.32&&Math.hypot(a.x-b.x,a.z-b.z)<=3.45
 })
 const group=a.programme?cast.filter(q=>q!==c&&q.state?.programme===a.programme):[]
 const others=(...modes)=>group.filter(q=>modes.includes(q.state.action))
 const mode=a.programme,act=a.action
 if(act==='dance'){
  if(mode==='jam'){
   add('Dancing with',others('dance'))
   add('Cheering',others('cheer'))
  }else if(mode==='concert'&&c.greenSlot===2)add('On stage with',others('sing','keys'))
  else add('Dancing with',near.filter(q=>q.state.action==='dance'&&q.state.programme===mode&&(mode!=='concert'||q.greenSlot!==2)))
 }else if(act==='cheer')add('Cheering for',others('dance','sing','recite','keys','drums'))
 else if(['sing','keys','drums'].includes(act))add('Playing with',others('keys','sing','drums').concat(mode==='concert'?others('dance').filter(q=>q.greenSlot===2):[]))
 else if(act==='sit'&&mode==='tea')add('At the table with',others('sit').filter(q=>Math.floor(c.greenSlot/3)===Math.floor(q.greenSlot/3)))
 else if(act==='audience')add('Watching',others('keys','sing','drums','recite'))
 else if(act==='recite')add('Reading to',others('audience'))
 else if(act==='picnic')add('Picnicking with',near.filter(q=>['picnic','sip','read'].includes(q.state.action)&&q.state.programme===mode))
 else if(['flow','yoga','carry','breath'].includes(act))add(({flow:'Ribbon dancing with',yoga:'Practising with',carry:'Walking with',breath:'Breathing with'})[act],others(act))
 return lines
}







