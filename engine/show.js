// Positions are in the same frame as the single perimeter path and the deck.
const shows=(()=>{
 const {u,d,h,yaw,deckZ,deckH}=greenPlan,[gx,gz]=xy(u,d)
 const guests=[
  [-.62,1.43,'dance',.55],[-5.64,-5.9,'picnic',1.35],[-4.04,-5.78,'chat',-1.33],
  [5.68,-4.72,'picnic',-.68],[4.27,-4.13,'sip',1.96],
  [-4.77,6.89,'wave',.62],[-3.76,8.08,'chat',-2.46],
  [3.54,7.96,'picnic',-.54],[1.51,8.92,'read',.37],[-1.58,13.77,'picnic',.2],
  [1.38,.83,'dance',-.77],[3.97,2.98,'chat',-.95],[2.68,3.91,'wave',2.14],
  [-2.31,-8.5,'chat',1.11],[-1.15,-7.96,'sip',-1.97],[1.28,-6.47,'read',.59],
  [-5.89,1.93,'read',.25],[.06,15.31,'wave',-2.51]
 ]
 let mode='picnic',band,screen,ctx,tex,lastFrame=-1
 const seats=[],cast=greenCasting(seats),rotation=programmeRotation(),sets=new Map()
 let live,turn=0,programme,elapsed=0,last=0,hiddenAt=0,bonus=[],since=0
 function seat(id,i){
  const c=add(id,()=>state(i))
  seats[i]=c;c.showGuest=true
  return c
 }
 function state(i){
  const {x,z,a,y,m,dist}=live.marks[i]
  return {x:gx+x*cos(yaw)+z*sin(yaw),y:h+y,z:gz-x*sin(yaw)+z*cos(yaw),a:yaw+a,action:m,caption:mode==='tea'&&m==='sit'?'Having tea':undefined,dist,loc:'Town Green',programme:mode}
 }
 function extra(){
  let seen=[]
  try{seen=JSON.parse(localStorage.getItem('homietown.bonus')||'[]')}catch{}
  if(!Array.isArray(seen))seen=[]
  if(!seen.length&&bonus.length)seen=bonus
  let pool=secrets.filter(e=>!seen.includes(e[0]))
  if(!pool.length){pool=secrets.filter(e=>e[0]!==seen.at(-1));seen=[]}
  let k=pool[Math.floor(Math.random()*pool.length)][0]
  bonus=[...seen,k]
  try{localStorage.setItem('homietown.bonus',JSON.stringify(bonus))}catch{}
  return k
 }
 function choose(){
  let count=since
  try{count=Number(localStorage.getItem('homietown.since'))||0}catch{}
  return count>=4||count>=2&&Math.random()<.47?extra():rotation.next()
 }
 function prepare(t){
  elapsed+=Math.max(0,t-last);last=t
  if(elapsed>=108&&!paused&&!mouse&&!document.hidden)programme(choose(),false)
  live.set.visible=!sceneVisit;live.step(mode==='jam'?elapsed:t,cast.dancers)
 }
 function resume(){
  if(hiddenAt&&Date.now()-hiddenAt>900000&&!paused&&!selected&&!room&&!picked)programme(choose(),false)
  hiddenAt=0
 }
 function init(){
  Object.assign(words,{audience:'Watching',float:'Taking it all in',yoga:'Practising yoga',still:'Meditating',breath:'Breathing together',drums:'Playing drums',recite:'Reading poetry',cheer:'Cheering',carry:'Walking together',circus:'Juggling',kites:'Flying a kite',flow:'Ribbon dancing',stars:'Stargazing',sketch:'Painting'})
  Object.assign(words,{film:'Watching a film',keys:'Playing keys',sing:'Singing'})
  for(let [j,n] of 'Marlo Nori Bex Cosmo Yuki Noor Darae Goldie Cleo Asa Rue'.split(' ').entries())seat((j*7+3)%30,j+7).name=n
  const base=groupRot(town,gx,h,gz,yaw),ink='#181537',gold='#f0ac4a'
  band=group(base,0,deckH,deckZ)
  tube(band,ink,0,.75,1.648,.038,1.5)
  tube(band,ink,0,.025,1.648,.232,.035)
  ball(band,gold,0,1.531,1.648,.088,.094,.146)
  const piano=group(band,-2.64,0,.737)
  for(let s of [-1,1])line(piano,ink,[s*.6,0,0],[-s*.6,.958,0],.042)
  box(piano,'#ab3639',0,.962,0,1.82,.197,.484)
  for(let j=-9;j<=9;j++){
   box(piano,cream,j*.087,1.074,0,.081,.044,.406)
   if(![2,6].includes((j+9)%7))box(piano,ink,j*.087+.043,1.113,.071,.038,.039,.226)
  }
  screen=group(base,0,3.17,deckZ+.01)
  box(screen,ink,0,0,-.078,7.68,4.28,.119)
  const cv=document.createElement('canvas');cv.width=640;cv.height=360;ctx=cv.getContext('2d');tex=texture(cv)
  geo(screen,new T.PlaneGeometry(7.41,4.15),new T.MeshBasicMaterial({map:tex,toneMapped:false}),0,0,0)
  const select=$('programme')
  for(const e of playbill)select.add(new Option(e.title,e.id))
  programme=(k,focus)=>{
   if(live&&['concert','practice','poetry'].includes(k)&&!cast.canStage(k))k='picnic'
  if(live&&k==='jam'&&!cast.canJam())k='picnic'
   mode=k;elapsed=0
   let item=playbill.find(e=>e.id===k)
   if(item)turn=rotation.visit(k)
   else turn++
   since=item?since+1:0
   try{localStorage.setItem('homietown.since',item?String(1+(Number(localStorage.getItem('homietown.since'))||0)):'0')}catch{}
   if(live)live.set.visible=false
   if(!sets.has(k)){
    const s=festival(base,k,guests,deckZ,deckH)
    sets.set(k,s)
   }
   live=sets.get(k);live.set.visible=true
   screen.visible=k==='film';band.visible=k==='concert'
   if(select.options.length>playbill.length)select.remove(playbill.length)
   if(!item){let option=new Option('✦ A surprise','special');option.disabled=true;select.add(option)}
   select.value=item?k:'special'
   cast.cast(item?k:secrets.find(e=>e[0]===k)[2],turn)
   if(k==='jam')live.step(0,cast.dancers)
   if(focus){
    frame(36)
    if(!reduced)$('events').animate([{transform:'translateY(3px)',opacity:.6},{transform:'translateY(-2px)'},{transform:'none',opacity:1}],{duration:330})
   }
  }
  select.onchange=()=>programme(select.value,true)
  $('shuffle').onclick=()=>programme(choose(),true)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else resume()})
  programme(choose(),false)
  if(location.search.includes('audit'))window.testProgramme={set:k=>programme(k,true),get:()=>mode,people:()=>seats.map(c=>c.greenSlot),advance:()=>{elapsed=361;prepare(t)},check:()=>{for(let tick of [0,1.67,3,7.16]){live.step(tick);animateTown(tick);for(const c of actors.filter(c=>c.greenSlot!=null&&!c.offGreen)){if(!Number.isFinite(c.h.obj.position.y+c.state.a+c.state.x+c.state.z)||!words[c.state.action])throw Error('pose')}}},extras:secrets.map(e=>e[0])}
 }
 function frame(id){
  const shot=playbill.find(e=>e.id===mode)?.frame
  if(id===37||shot==='stage'&&id===36)zoom(.5-9.6/61.5,.5+13.55/41,2.19)
  else if(id===36&&shot!=='wide')zoom(.5-7.6/61.5,.5+20.93/41,1.627)
  else zoom(.5-7.6/61.5,.5+18.24/41,1.095)
 }
 function step(t){
  if(!screen.visible||Math.floor(t*24)===lastFrame)return
  lastFrame=Math.floor(t*24)
  const g=ctx.createLinearGradient(0,0,0,360)
  for(let [v,c] of [[0,'#1d174b'],[.44,'#87458d'],[.74,'#ff956b'],[1,'#fff5b3']])g.addColorStop(v,c)
  ctx.fillStyle=g;ctx.fillRect(0,0,640,360)
  function oval(x,y,w,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,r,0,0,tau);ctx.fill()}
  for(let i=0;i<75;i++)oval(i*217%640,i*i*37%171,1.6+.68*sin(t*2+i),2,'#fff8ca')
  oval(462,132,74,74,'#fff3ad')
  for(let [j,col] of ['#774179','#472f6c','#172047'].entries()){
   ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,360)
   for(let i=0;i<=640;i+=4){
    let x=i+t*(9+j*13)
    ctx.lineTo(i,218+j*51+32*sin(x*.016+j)+19*cos(x*.034)+9*sin(.098*x))
   }
   ctx.lineTo(640,360);ctx.fill()
  }
  const x=222+106*sin(.36*t),y=119+37*sin(t*.81)
  ctx.fillStyle='#331c53';ctx.fillRect(x-11,y+62,22,17)
  for(let s of [-1,1])ctx.fillRect(x+9*s,y+34,2.8,31)
  oval(x,y,46,52,'#ff643f');oval(x,y,30,52,'#ffda67');oval(x,y,14,52,'#e54259')
  tex.needsUpdate=true
 }
 function updateCast(list){
  const id=secrets.find(e=>e[0]===mode)?.[2]||mode
  if(list)cast.refresh(list,id,turn)
  else cast.cast(id,turn)
  const option=$('programme').querySelector('option[value=jam]')
  option.disabled=!cast.canJam()
  for(const id of ['concert','practice','poetry']){
   const opt=$('programme').querySelector('option[value="'+id+'"]')
   opt.disabled=!cast.canStage(id)
   if(mode===id&&opt.disabled)programme('picnic',false)
  }
  if(mode==='jam'){
   if(option.disabled)programme('picnic',false)
   else live.step(elapsed,cast.dancers)
  }
 }
 return {recast:()=>updateCast(),init,seat,state,prepare,poseGuest:enact,step,frame,lookup:cast.lookup,refresh:updateCast}
})()


