// The camera sees a 2 m person as just a few pixels in the overview.
// Keep their route, colours and pick target. Resolve joints only near the camera.
const weakDevice=innerWidth<=640||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4
let budget=weakDevice?720:1640,slow=0,fast=0
function tune(dt){
 if(!dt||document.hidden)return
 slow=dt>.039?slow+1:0;fast=dt<.020?fast+1:0
 if(slow>=5&&budget>640){budget=max(640,Math.floor(budget*.74));resize();slow=fast=0}
 if(fast>150&&budget<(weakDevice?800:1640)){budget=min(weakDevice?800:1640,budget+140);resize();fast=0}
}
const miniMaterial=new T.MeshLambertMaterial()
function instances(geom,capacity){
 const mesh=new T.InstancedMesh(geom,miniMaterial,capacity)
 mesh.frustumCulled=false;mesh.count=0;town.add(mesh)
 const tmp=new T.Object3D(),tint=new T.Color()
 function draw(x,y,z,w,h,d,c,yaw=0,lean=0){
  const i=mesh.count++
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
  tmp.rotation.set(0,yaw,lean,'YXZ')
  tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix)
  mesh.setColorAt(i,tint.set(c))
 }
 function flush(){
  mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
 return {draw,mesh,flush}
}
const heads=instances(new T.SphereGeometry(.5,6,4),1024)
const bodies=instances(new T.BoxGeometry(),1500)
const blocks=instances(new T.BoxGeometry(),2400)
function sketchTown(items){
 blocks.mesh.count=0
 for(const item of items){
  if(!item.style)continue
  const p=addresses.get(item.id),s=item.style
  const h=s.shape==='tower'?3.23:2.16
  const draw=(offset,y,z,w,height,d,c,r=0)=>blocks.draw(p.x+offset*cos(p.yaw)+z*sin(p.yaw),p.y+y,p.depth-offset*sin(p.yaw)+z*cos(p.yaw),w,height,d,c,p.yaw,r)
  draw(0,h/2,0,2.44,h,2.25,s.paint)
  for(const side of [-1,1]){
   draw(.62*side,h+.33,0,1.86,.29,2.7,s.roof,-side*(s.shape==='shop'?0:.6))
   draw(.77*side,1,1.15,.56,.69,.06,'#244652')
  }
  draw(0,.65,1.16,.62,1.32,.08,'#673d35')
 }
 blocks.flush()
}
function beginFrame(){
 const far=view.z<1.23&&!room
 bodies.mesh.count=heads.mesh.count=0
 blocks.mesh.visible=far
 for(const obj of streetLayer.children){
  const [u,v]=obj.userData.centre
  obj.visible=(!far||!!obj.userData.landmark)&&abs(u-view.x)*view.z<.5+view.z*.07&&abs(v-view.y)*view.z<.5+view.z*.14
 }
}
function simpleActor(c,a){
 if(room)return true
 const [u,v]=coords(V(a.x,a.y+1,a.z))
 const seen=abs(u-view.x)*view.z<.54&&abs(v-view.y)*view.z<.57
 c.simple=!room&&c!==selected&&c!==following&&!a.visiting&&(!seen||view.z<1.23)
 if(!c.simple){
  if(c.h.placeholder){
   c.h=person(town,c.look,undefined,c.features)
   dress(c.h,c.features);c.h.dressed=true
  }else if(!c.h.obj.parent)town.add(c.h.obj,c.h.shadow)
  return false
 }
 if(c.h.obj.parent){c.h.obj.removeFromParent();c.h.shadow.removeFromParent()}
 if(!seen)return true
 const f=c.features,x=a.x,z=a.z
 const step=a.action==='walk'?.12*sin(a.dist*4.9):0
 const y=a.y+(a.action==='dance'?.095*sin(t*7):abs(step)*.58)
 bodies.draw(x,y+.48,z,.38,.92,.29,'#354050',a.a,step)
 bodies.draw(x,y+1.18,z,.64,.86,.4,f.shirt,a.a)
 heads.draw(x,y+1.82,z,.57,.61,.57,f.skin)
 heads.draw(x,y+2.01,z,.61,.35,.61,f.locks)
 return true
}
function endFrame(){heads.flush();bodies.flush()}
