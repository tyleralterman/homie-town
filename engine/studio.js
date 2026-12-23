renderer.shadowMap.enabled=false
renderer.setClearColor('#cde1d6')
root.add(new T.HemisphereLight('#fff4e2','#ffdeba',2.3))
put(root,new T.DirectionalLight('#ffeada',2.64),-3,5,4)
const turntable=group(root)
let last,turn=0
window.previewStyle=(s,mode,rotation=turn)=>{
 turn=rotation
 const key=JSON.stringify([mode,s])
 if(key!==last){
  turntable.clear();last=key
  if(mode==='house')cottage(turntable,s)
  else{
   const h=person(turntable,s.look,undefined,s);dress(h,s)
   pose(h,1,'idle',0,0,0,0)
  }
 }
 const house=mode==='house',height=house?(s.shape==='tower'?7:5.9):2.88
 const w=canvas.clientWidth||320,h=canvas.clientHeight||190
 renderer.setSize(Math.round(w*1.6),Math.round(h*1.6),false)
 const half=height*.5
 Object.assign(camera,{left:-half*w/h,right:half*w/h,top:half,bottom:-half})
 const y=house?height*.375:1.14
 camera.position.set(0,y+(house?4:1.4),14);camera.lookAt(0,y,0);camera.updateProjectionMatrix()
 turntable.rotation.y=turn-.32
 renderer.render(root,camera)
}
