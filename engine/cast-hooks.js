// Local-only visitors with explicit interest matches.
let guestKey=new Map()
function visitorPath(){
 const area=district(0)
 const at=(x,z)=>[area.x+x*cos(area.yaw)+z*sin(area.yaw),area.z-x*sin(area.yaw)+z*cos(area.yaw)]
 const lesson=[...at(-.33,-1.868),40,'teach','College University',.12,null,area.y+.095]
 const pause=[-19.89,-15.863,32,'meditate','Lantern Grove',.223,null,2.39]
 const path=[pathNode(-19.07,-13.195,'the orchard',2.163),pathNode(-18.92,-11.365,'the orchard',1.832),pathNode(-15.116,-9.765,'the orchard',1.819),pathNode(-17.729,-5.765,'Main Street',.35),pathNode(-17.861,2.576,'Main Street',.302)]
 const [x,z]=at(0,8.416)
 for(let j=0;j<=30;j++){
  let u=mix(-18,x,j/30)
  path.push(pathNode(u,centre(u)-2.54,'Main Street',.267))
 }
 for(let u of [[0,8.416],[0,6.32],[-2.38,4.34],[-2.34,-1.432]])path.push(pathNode(...at(...u),'College University',area.y+.09))
 const back=path.slice().reverse().map(a=>a[4]==='College University'?[a[0],a[1],0,'walk','Main Street',0,null,a[7]]:a)
 return routeFor([pause,...path,lesson,...back],3.654)
}
function breathe(h,t){
 h.obj.position.y-=.722*h.obj.scale.y;h.upper.rotation.set(.011+.018*sin(t*1.177),0,0)
 h.head.rotation.set(.178+.036*sin(t*1.117),0,0)
 for(let j=0;j<2;j++){
  let k=j*2-1,l=h.legs[j],{knee,foot}=l.parts
  l.quaternion.setFromUnitVectors(lower,V(k*.69,-.17,.718).normalize())
  knee.quaternion.copy(l.quaternion).invert().multiply(new T.Quaternion().setFromUnitVectors(lower,V(-k*.946,.014,j?.288:.045).normalize()))
  foot.quaternion.copy(knee.quaternion).invert().multiply(l.quaternion.clone().invert()).multiply(new T.Quaternion().setFromAxisAngle(Y,-k*1.52))
  reachArm(h.arms[j],V(k*.289,.036,.266),V(k,-1,-.33))
 }
}
function visitors(){
 words.meditate='Meditating';words.teach='Leading a class'
 window.greenMatch=activityMatches
 window.greenLeads=labels=>{
  const list=labels.map(x=>x.toLowerCase().trim())
  return Object.entries({breath:['breathwork teacher','breathwork facilitator'],yoga:['yoga teacher'],practice:['drums','drumming','drummer'],concert:['singing','singer'],poetry:['poetry','poet','spoken word']}).filter(([k,n])=>n.some(t=>list.includes(t))).map(([k])=>k)
 }
 window.visitLot=id=>{const p=locations.get(id);if(p&&id>=100)focusPlace(p)}
 window.stageVisitors=entries=>{
  if(privateTown){settleResidents(entries);return}
  const regulars=new Map(entries.filter(e=>e.regular).map(e=>[e.key,e]))
  const rename=a=>{
   const opt=[...$('find').options].find(o=>o.value===String(a.id));if(opt)opt.textContent=a.name
  }
  for(const [key,c] of guestKey){
   if(regulars.has(key))continue
   if(selected===c||following===c)reset()
   c.h.obj.removeFromParent();c.h.shadow.removeFromParent()
   Object.assign(c,c.original);delete c.original;delete c.privateKey;delete c.greenSlot
   guestKey.delete(key);rename(c)
  }
  for(const entry of entries){
   entry.name=entry.name.replace(/[<>&]/g,'').slice(0,52)
   const {key,name,look,role,regular}=entry
   if(!regular||!name||!Number.isInteger(look))continue
   if(guestKey.has(key)){const c=guestKey.get(key);c.name=name;rename(c);continue}
   const slots={teacher:[13],dance:[18,0,16],reading:[2,17],coffee:[11,12,23],music:[10],gather:[19,20,21,22,25,26],walk:[5,6,7,8,9,27,28,29],spirituality:[15],fractal:[14],lab:[24]}
   const zone=({dance:5,spirituality:4,reading:2,lab:8,fractal:0})[role]
   const locals=zone==null?[]:actors.filter(c=>c.zone===zone)
   const a=locals.concat((slots[role]||slots.walk).map(i=>actors[i]),actors).find(c=>c&&!c.privateKey&&!c.invited&&!c.showGuest)
   if(!a)continue
   a.original={h:a.h,name:a.name,script:a.script}
   a.privateKey=key;guestKey.set(key,a)
   a.h.obj.visible=a.h.shadow.visible=false
   a.name=name;a.h=person(town,look%30)
   if(role==='teacher')a.script=visitorPath()
   rename(a)
  }
  shows.refresh(entries.filter(e=>e.events.length))
 }
 window.followKey=k=>{let a=guestKey.get(k)||shows.lookup(k);if(a){track(a);return true}return false}
}


