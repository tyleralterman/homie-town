// In the private wrapper, keep the studio's route templates, never the cast.
// Each confirmed profile owns one rig. The programme moves that rig to a mark.
const privateTown=true
let templates=[],lastRoster='',unassignedRigs=new Map()
function setupResidents(){
 if(!privateTown)return
 templates=actors.splice(0)
 partyPeople.length=0
 for(const c of templates){
  c.h?.obj.removeFromParent();c.h?.shadow.removeFromParent()
  delete c.h
 }
}
function lotName(id){
 const p=locations.get(id)
 return p?.streetName||p?.name||''
}
function campusWalk(n,lot){
 const a=district(0),s=lot>=120?(lot<126?-1:1):n%2?1:-1
 const waypoint=(u,v,wait=0,act='walk',name='the quad',angle=0)=>[
  a.x+u*cos(a.yaw)+v*sin(a.yaw),a.z-u*sin(a.yaw)+v*cos(a.yaw),
  wait,act,name,angle+a.yaw,null,a.y+.103]
 const rank=lot>=120?(lot-120)%6:Math.floor(n/2)%6
 const start=rank<3?waypoint(s*[6.45,9.82,12.36][rank],-6.24,4,'wave','College Lane'):
  waypoint(s*11.61,[-4,-.38,2.58][rank-3],5,'idle','College Lane',-s*1.32)
 const delta=.29*Math.sin(n*7)
 const path=rank<3?[waypoint(11.51*s,-6.18)]:[]
 path.push(waypoint((11.49+delta)*s,1.3),waypoint(7.7*s,1.37),waypoint(7.55*s,3.32+delta))
 return routeFor([start,...path,waypoint((1.91+n%4*.815)*s,3.23+delta,5+n%7,n%3?'sip':'read','College University',-s*.84),...path.slice().reverse()],n*5.786)
}
function streetWalk(n){
 // Alternating pavements and endpoints keep overflow independent of the number of actors.
 const s=n%2?-1:1,block=Math.floor(n/2)%3
 const x0=[-26,-8.4,10.3][block],x1=x0+14.55
 const z=(s<0?3.26:5.51)+.244*(Math.floor(n/6)%4)
 const pause=['wave','read','sip','idle'][n%4]
 return routeFor([[x0+.56*(n%6),z,2.51,pause,'Main Street',1.1,null,.21],[x1-.33*(n%8),z,2.26,'idle','Main Street',-1.2,null,.21]],n*6.117)
}
function settleResidents(entries){
 const signature=JSON.stringify(entries)
 if(lastRoster===signature)return
 lastRoster=signature
 if(room||selected||following||picked?.id>=100)reset()
 const next=new Set(entries.map(e=>e.key))
 const fit=e=>JSON.stringify([e.key,e.look,e.features])
 const sizes=new Map(entries.map(e=>[e.key,fit(e)]))
 for(const [k,c] of guestKey)if(!next.has(k)||c.fit!==sizes.get(k)){
  c.h.obj.visible=c.h.shadow.visible=false
  c.h.obj.removeFromParent();c.h.shadow.removeFromParent()
  if(!unassignedRigs.has(c.fit))unassignedRigs.set(c.fit,[])
  unassignedRigs.get(c.fit).push(c.h)
  guestKey.delete(k)
 }
 actors.length=0
 const picker=$('find')
 picker.length=1
 picker.options[0].textContent=entries.length?'Find a friend · '+entries.length:'No labelled friends yet'
 const lots=new Map(),party=templates.filter(c=>c.zone===6)
 let partyCount=0
 for(const e of entries.slice().sort((a,b)=>Number(!!b.role)-Number(!!a.role)||Number(!!b.zones.length)-Number(!!a.zones.length)||a.key.localeCompare(b.key))){
  const look=e.look%30
  let c=guestKey.get(e.key)
  if(!c){
   let h=unassignedRigs.get(fit(e))?.pop()
   if(!h)h={placeholder:true,obj:new T.Group(),shadow:new T.Group()}
   c={h,look,features:e.features,fit:fit(e),privateKey:e.key}
   guestKey.set(e.key,c)
  }
  c.name=e.name;c.id=actors.length;c.offset=0;c.zone=undefined;c.visits=false;c.partyRoute=null
  delete c.greenSlot
  if(e.lot){
   if(!lots.has(e.lot))lots.set(e.lot,[])
   lots.get(e.lot).push(e)
  }
  c.visits=true
  if(e.close){
   const j=partyCount++
   if(j<party.length)c.partyRoute=party[j].script
   else{
    const a=district(6),x=((j-party.length)%8-3.5)*1.17,v=6.79+Math.floor((j-party.length)/8)*1.13
    c.partyRoute=()=>({x:a.x+x*cos(a.yaw)+v*sin(a.yaw),z:a.z-x*sin(a.yaw)+v*cos(a.yaw),y:a.y+.09,a:-.54*Math.sign(x),loc:'the backyard',action:j%2?'chat':'sip'})
   }
  }
  actors.push(c)
 }
 for(const c of actors.slice().sort((a,b)=>a.name.localeCompare(b.name)))picker.add(new Option(c.name,c.id))
 for(const p of locations.values())if(p.id>=100){
  p.streetName??=p.name
  const list=lots.get(p.id)||[],homes=[...new Set(list.map(r=>r.house))]
  p.name=homes.length===1?homes[0]:p.streetName
  p.info=list.length?[homes.length===1?p.streetName:'',...list.map(r=>r.name+(homes.length>1?' · '+r.house:''))].filter(Boolean).join(' · '):p.k===0?'College':''
 }
 beginLives(entries)
 shows.refresh(entries)
 showParty()
}


