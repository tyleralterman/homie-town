const ornaments=(()=>{
 let rotor,cars=[],arms=[]
 function init(){
  const a=district(7),base=groupRot(town,a.x,a.y,a.z,a.yaw),pier=groupRot(base,-2.568,4.467,-3.383,.212)
  rotor=group(pier)
  const lit=hot('#ffe680',2.4)
  for(let s of [-1,1]){
   ring(rotor,'#b83442',0,0,s*.338,3.52,.113);ring(rotor,cream,0,0,s*.332,3.219,.055)
   for(let j of [-1,1])line(pier,teal,[0,0,.627*s],[j*2.106,-4.413,s*.627],.132,.164)
  }
  for(let j=0;j<12;j++){
   const t=j*PI/6,x=3.528*cos(t),y=3.528*sin(t),c=['#ed384e','#15aa9c','#ed7e19','#1b3552'][j%4]
   line(rotor,cream,[0,0,0],[x,y,0],.051)
   const car=group(rotor,x,y,0);cars.push(car)
   for(let k of [-1,1])line(car,c,[0,0,.361*k],[0,-.73,.361*k],.043)
   box(car,c,0,-.828,0,.937,.478,.921,.12)
   box(car,metal,0,-.632,0,.965,.086,.974,.031)
   ball(car,lit,0,0,.473,.117)
   ball(rotor,lit,3.501*cos(t+.26),3.501*sin(t+.26),.364,.068)
  }
  ball(rotor,metal,0,0,.667,.652,.652,.148)
  ball(rotor,lit,0,0,.814,.451,.451,.139)
  const arm=group(town,15.056,5.013,-17.295)
  for(let i=0;i<3;i++){let q=group(arm);q.rotation.set(.628,i*PI/3,.728);ring(q,metal,0,0,0,1.332,.042);arms.push(q)}
  ball(arm,lit,0,0,0,.324)
 }
 function step(t){
  rotor.rotation.z=t*.137
  for(const c of cars)c.rotation.z=-rotor.rotation.z
  arms.forEach((q,j)=>q.rotation.y=j*PI/3+t*.422)
 }
 return {init,step}
})()
function groupRot(p,x,y,z,r){const g=group(p,x,y,z);g.rotation.y=r;return g}


