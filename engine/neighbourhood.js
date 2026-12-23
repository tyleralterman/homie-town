const surveyMap=survey(), streetLayer=group(typeof town==="undefined"?root:town), addresses=new Map()
let sceneVisit=null, localKey, lastLayout, tickers=[]
function addPiece(parent,id,x=0,y=0,z=0){
 const item=pieces.find(a=>a.id===id)
 if(!item)return
 const p=group(parent,x,y,z)
 for(const [type,color,a,b,c,w,h,d] of item.parts)
  type==='box'?box(p,color,a,b,c,w,h,d):ball(p,color,a,b,c,w/2,h/2,d/2)
 return p
}
function cottage(p,style){
 const {paint,roof,shape,garden}=style
 const w=3.25,h=shape==='tower'?4.3:2.88
 const trim='#fff1c8'
 box(p,paint,0,h/2,0,w,h,3)
 if(shape==='dome')ball(p,roof,0,h,0,1.91,1.65,1.87)
 else if(shape==='shop'){
  box(p,roof,0,h,0,3.64,.35,3.33)
  for(let i=-5;i<=5;i++){
   box(p,i%2?roof:trim,i*.31,2.35,1.94,.32,.16,1.1).rotation.x=.22
   ball(p,i%2?roof:trim,i*.31,2.18,2.47,.16,.21,.1)
  }
 }else{
  for(const side of [-1,1]){
   box(p,roof,side*.83,h+.55,0,2.35,.21,3.57).rotation.z=-side*.65
   for(let j=0;j<7;j++){const n=1-(j+.5)/7;box(p,paint,side*(1-n)*1.63,h+n*.61,0,.24,n*1.22,3)}
  }
  box(p,'#914945',1,h+1,-.64,.41,1.6,.45)
 }
 for(const dir of [-1,1])for(let i=0;i<(h>4?2:1);i++){
  const x=1.04*dir,y=1.32+i*1.69
  box(p,trim,x,y,1.54,.89,1.1,.11)
  box(p,'#275260',x,y,1.61,.71,.91,.06)
  box(p,trim,x,y,1.66,.05,.9,.06);box(p,trim,x,y,1.66,.72,.05,.06)
  box(p,roof,x,y-.55,1.65,1,.12,.23)
 }
 box(p,trim,0,1,1.55,.99,2,.18);box(p,'#724341',0,.95,1.68,.81,1.9,.12)
 ball(p,'#ffd477',.27,.88,1.78,.08)
 box(p,trim,0,.08,1.95,1.24,.17,.65)
 addPiece(p,garden,-1.16,0,2.16)?.scale.setScalar(.68)
}
function dress(rig,s){
 if(s.glasses)for(const sign of [-1,1])ring(rig.head,'#372637',sign*.095,-.022,.196,.086,.013)
 addPiece(rig.head,s.pin)
}
function beginLives(entries){
 for(const [i,e] of entries.entries()){
  const actor=guestKey.get(e.key)
  actor.script=i<6?streetWalk(i):neighbourhoodWalk(i)
  if(!actor.h.placeholder&&!actor.h.dressed){dress(actor.h,e.features);actor.h.dressed=true}
 }
}
function frontage(u,v){
 let best,dist=Infinity
 for(const point of addresses.values()){
  const d=((point.u-u)*61.5)**2+((point.v-v)*41)**2
  if(d<dist&&d<4.6){best=point;dist=d}
 }
 return best
}
function layout(items){
 streetLayer.clear();addresses.clear();tickers=[]
 for(const item of items){
  const lot=surveyMap.plots[item.plot]
  if(!lot)throw Error('Unknown plot '+item.plot)
  const [x,z]=xy(lot.u,lot.d),y=landY(x,z)+.055
  const g=group(streetLayer,x,y,z);g.rotation.y=lot.face;g.scale.setScalar(.75)
  tube(g,'#83a266',0,-.12,0,2.52,.36,2.46,16)
  const built=places.find(o=>o.id===item.id)
  if(built){
   g.userData.landmark=true
   const tick=built.build({root:g,group,box,ball,tube,ring,T})
   const bounds=new T.Box3().setFromObject(g,true)
   if(bounds.max.y-y>6||bounds.max.x-x>2.4||x-bounds.min.x>2.4||bounds.max.z-z>2.4||z-bounds.min.z>2.4)throw Error('Venue outside plot')
   if(tick)tickers.push({id:item.id,tick})
  }else cottage(g,item.style)
  if(item.gift){
   const b=group(g,.99,.03,2.03)
   box(b,'#d43c56',0,.37,0,.66,.74,.69);box(b,'#ffdc67',0,.39,0,.15,.81,.73)
   for(const s of [-1,1])ball(b,'#ffca65',s*.14,.82,0,.19,.1,.12)
  }
  const [u,v]=coords(V(x,y+1.43,z))
  g.userData.centre=[u,v];g.updateMatrixWorld(true);g.matrixAutoUpdate=false
  addresses.set(item.id,{visit:item.id,act:({Read:"read",Wave:"wave","Sip tea":"sip"})[item.action],u,v,z:5.7,name:item.name,x,depth:z,y,yaw:lot.face,id:2000+item.plot})
 }
 sketchTown(items)
}
window.populateTown=(profiles,spots,self)=>{
 localKey=self
 const key=JSON.stringify([profiles,spots])
 if(lastLayout===key)return
 lastLayout=key
 settleResidents(profiles.map(p=>({key:p.id,name:p.name,look:p.style.look,features:p.style,zones:[],events:activityMatches(p.tags),leads:[]})))
 layout([...profiles.map(p=>({...p,name:p.house||p.name+'’s house'})),...spots])
}
window.findDoor=id=>{const p=addresses.get(id);if(p){focusPlace({...p,visit:null});return true}return false}
window.exploreDoor=id=>{const p=addresses.get(id);if(p)focusPlace(p)}
function closeScene(){
 if(!sceneVisit)return
 sceneVisit.props?.removeFromParent();sceneVisit=null
 window.sceneEnded?.()
}
window.meetUp=(id,mode='meet',design='lanterns')=>{
 reset()
 const a=guestKey.get(localKey),b=guestKey.get(id)
 if(!a)return
 const point=addresses.get(id)
 const {u,d,yaw}=greenPlan,[x,z]=xy(u,d)
 if(mode==='place'&&point){
  zoom(point.u,point.v+.009,5.65)
  const m=places.find(q=>q.id===id)
  sceneVisit={a,id,mode,start:t,x:point.x+1.98*sin(point.yaw),z:point.depth+1.98*cos(point.yaw),y:point.y,yaw:point.yaw,act:point.act||m?.activity||"dance"}
 }else if(b){
  const [u0,v0]=coords(V(x,1.48,z));zoom(u0,v0,4.86)
  const props=group(town,x,.772,z);props.rotation.y=yaw
  addPiece(props,design)
  const bits=group(props)
  if(mode!=='meet'&&!reduced)for(let i=0;i<35;i++)box(bits,['#dd3657','#ffa945','#84fae0'][i%3],0,0,0,.09,.17,.04)
  sceneVisit={a:mode==='received'?b:a,b:mode==='received'?a:b,id,mode:mode==='received'?'prank':mode,start:t,x,z,y:.772,yaw,props,bits}
 }
}
function playScene(time){
 const s=sceneVisit
 for(const {id,tick} of tickers)tick(reduced?0:time,s?.id===id&&!reduced?time-s.start:0)
 if(!s)return
 for(const c of actors){
  if(c===s.a||c===s.b||!c.state)continue
  if(Math.hypot(c.state.x-s.x,c.state.z-s.z)<5){c.state=null;c.h.obj.visible=c.h.shadow.visible=false}
 }
 const dt=reduced?4:time-s.start
 for(const [i,c] of [s.a,s.b].entries()){
  if(!c)continue
  const f=curve(dt/2),dx=!s.b?(s.act==='walk'?(f-.5)*3:0):i?.96:-.96-2.8*(1-f)
  const pop=i&&s.mode==='prank'&&dt>2&&dt<2.6?.34*sin((dt-2)*PI/.6):0
  c.state={x:s.x+dx*cos(s.yaw),y:s.y+pop,z:s.z-dx*sin(s.yaw),a:s.yaw+(s.act==='walk'?PI/2:0)+(s.b?(i?-1:1)*PI/2:0),dist:f*2.8,action:(s.act==='walk'&&dt>2?'wave':s.act)||(!i&&f<1?'walk':dt<2.8?'wave':s.mode==='meet'?'chat':'dance'),loc:'Town Green',visiting:true}
 }
 s.bits?.children.forEach((obj,i)=>{
  const u=dt-2,a=i*2.4
  obj.visible=u>0&&u<1.36
  obj.position.set(.96+1.4*u*cos(a),1.92+u*(2+i%5)-4.6*u*u,u*sin(a))
  obj.rotation.set(a+u*6,i,u*8)
 })
}
window.replayLife=body=>{
 reset()
 const a=guestKey.get(localKey)
 const [x,z]=xy(greenPlan.u,greenPlan.d)
 const [u,v]=coords(V(x,1,z));zoom(u,v,5)
 sceneVisit={a,id:localKey,mode:'moment',start:t,x,z,y:.772,yaw:greenPlan.yaw,act:body.startsWith('read')?'read':body.includes('tea')?'sip':body.includes('stroll')?'walk':'dance'}
}
