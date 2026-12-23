// Keep the section's perimeter and finish specific to its street address.
function roomName(s,i){
 return ({Gallery:['Exhibition','Art library','Painting'],Studio:['Painting','Illustration','Sound studio'],Lookout:['Observation deck'],'Copper House':['Living room','Study','Roof garden']})[s.name]?.[i]||designs[s.floors[i]][0]
}
function sectionProfile(o,id,i,n){
 if(id===9||id===15){
  const copper=id===15,c=copper?'#c15a31':'#fff0bf',r=copper?4.77:4.51
  for(let y of [-.15,3.46]){
   const slab=tube(o,c,0,y,0,r,.22,r,48);slab.scale.z=.578
   const trim=tube(o,metal,0,y+.128,0,r,.048,r,48);trim.scale.z=.578
  }
  for(let j=-9;j<=9;j++){
   let a=j*.192,p=group(o,r*.938*sin(a),0,-r*.535*cos(a));p.rotation.y=-a
   box(p,teal,0,1.71,0,.927,3.28,.174)
   box(p,c,0,1.71,.107,.083,3.36,.09)
   box(p,'#5cac9c',.39,1.78,.138,.62,2.53,.06)
   if(j%3===0)potplant(p,.13,.12,.644,.78)
  }
  if(i===n-1){
   if(copper){ball(o,c,0,3.49,0,3.12,1.325,1.84);tube(o,metal,0,4.872,0,.118,.781)}
   else {ball(o,c,0,3.47,0,4.537,1.282,2.382);ring(o,metal,0,3.924,2.236,.651,.092);ball(o,teal,0,3.929,2.18,.631,.632,.126)}
  }
  if(i===0){for(let s of [-1,1])pendant(o,s*2.08,2.63,.77)}
  if(i===1)shelf(o,0,3.177)
  if(copper&&i===0){box(o,'#de6553',-.82,.403,.34,2.331,.57,1.116);box(o,teal,-.82,.845,-.24,2.324,.84,.238)}
  if(i===2)for(let k=0;k<6;k++)potplant(o,1.22+k*.431,0,-.08,1.33+.45*sin(k*2))
  return true
 }
 if(id>=11&&id<=14){
  const trim=['#235462','#196474','#913843','#a73730'][id-11]
  for(let s of [-1,1])box(o,trim,s*2.342,4.33,-.05,5.3,.21,4.74).rotation.z=-s*.43
  ring(o,metal,0,4.119,1.96,.369,.049)
 }
 return false
}
function trimSection(o,id,i,n){
 const frontages={
  0:['#155154','#1c9787'],1:['#963b36','#238583'],3:['#c47440','#ac2836'],
  4:['#ae4737','#ed9e25'],5:['#172a42','#9e175e'],7:['#932f31','#257b83']
 }
 const spec=frontages[id]
 if(!spec)return
 const [brick,stripe]=spec
 for(let s of [-1,1]){
  box(o,brick,4.51*s,1.71,.088,.241,3.591,4.291)
  box(o,cream,4.52*s,3.38,.093,.319,.17,4.357)
  for(let j=0;j<7;j++)box(o,brick,4.47*s,.266+.486*j,2.276,.341,.46,.18)
 }
 if(i===0&&id!==5)for(let s of [-1,1])for(let j=0;j<6;j++){
  let x=s*(2.363+.356*j)
  box(o,j%2?cream:stripe,x,3.309,2.575,.361,.093,.82).rotation.x=.256
  box(o,j%2?cream:stripe,x,3.131,2.962,.361,.204,.07)
 }
 if(i===n-1){
  if(id===5){
   for(let j=0;j<6;j++){
    const z=j*.846-1.98
    path(o,metal,Array.from({length:27},(_,m)=>[4.616*cos(m*PI/26),3.19+1.457*sin(m*PI/26),z]),.093)
   }
   ring(o,hot('#f74989',1.5),0,3.95,2.26,.448,.056)
  }else{
   box(o,brick,0,3.616,0,9.294,.251,4.663)
   box(o,cream,0,3.77,0,9.359,.094,4.751)
   if([0,1,3].includes(id))for(let j=-2;j<=2;j++)box(o,'#243059',j*.771-.636,4,0,.738,.081,2.052).rotation.x=.177
  }
 }
}


