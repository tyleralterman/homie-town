// These scenes never appear in the picker. Only the active performance is visible.
const secrets=[
 ['drift','Painting','kites'],['orbit','Astronomy','stars'],['lilies','Gardening','still'],['procession','Festivals','lantern'],
 ['linen','Crafts','sketch'],['honey','Baking','tea'],['wind','Walking','picnic'],['tide','Dance','flow'],
 ['rain','Music','drums'],['paper','Fiction','books'],['glow','Juggling','circus'],['sprout','Outdoors','kites']
]
function interlude(set,id,place,at,ticks,colors,light){
 const index=secrets.findIndex(q=>q[0]===id)
 if(index<0)return
 const white='#ffedbf',gold='#ffc14b',ink='#302758'
 function oval(p,c,x,y,z,r,h,d){return ball(p,c,x,y,z,r,h,d)}
 function canopy(p,r){
  for(let j=0;j<10;j++){
   const q=groupRot(p,0,0,0,j*tau/10)
   const petal=oval(q,j%2?white:colors[index%6],0,0,r*.43,r*.295,.128*r,.643*r)
   petal.rotation.x=.37
  }
 }
 function paper(p,c){
  for(let s of [-1,1]){
   const wing=group(p)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([0,0,.84,s*.85,.06,-.59,0,.15,-.3],3))
   geo(wing,g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}),0,0,0)
   ticks.push(t=>wing.rotation.z=s*(.43+.42*sin(t*4.7+p.id)))
  }
 }
 for(let i=0;i<18;i++){
  const a=tau*i/18,r=i%2?7.64:5.84,col=colors[i%6]
  let m=place(i,r*sin(a),r*cos(a)*1.46,'cheer',a+PI)
  if(id==='drift'||id==='wind'||id==='tide'||id==='sprout'){
   const p=group(set),s=i*.74
   if(id==='drift'){
    m.m='float'
    oval(p,white,0,0,0,1.081,.336,.789)
    for(let j=0;j<5;j++)oval(p,j===1?col:white,.791*sin(j*2.53),.06,.469*cos(j*2.53),.54,.316,.466)
   }else if(id==='wind'){
    m.m='carry'
    tube(p,ink,0,1.81,0,.038,1.781)
    const q=group(p,0,2.99,0)
    canopy(q,1.188)
    ticks.push(t=>q.rotation.y=t+s)
   }else if(id==='sprout'){
    m.m='float'
    tube(p,'#fff1c9',0,-.321,0,.221,.789,.154)
    oval(p,col,0,.061,0,.943,.444,.943)
    for(let k=0;k<7;k++)oval(p,white,.65*sin(k*tau/7),.364,.65*cos(k*tau/7),.103,.058,.103)
   }else{
    m.m='dance'
    ring(p,hot(col,1.75),0,0,0,.795,.081,true)
   }
   ticks.push(t=>{
    const b=a+t*(id==='wind'?.173:.109)
    m.x=r*sin(b);m.z=r*cos(b)*1.42;m.dist=t*1.47;m.a=b+PI/2
    m.y=id==='wind'?.19:id==='tide'?.42+.21*sin(2*t+i):id==='sprout'?1.347+.493*sin(t*2+i):2.51+1.93*sin(t*.84+s)
    p.position.set(m.x,m.y-(id==='wind'?0:id==='tide'?.12:.379),m.z)
    if(id==='wind')p.position.x+=.334
   })
  }
  if(id==='lilies'){
   m.m='still'
   const q=at(i,.248)
   for(let j=0;j<8;j++){
    let petal=groupRot(q,0,0,0,j*tau/8),b=oval(petal,j%2?'#fc7b99':'#ffb897',0,.142,.881,.403,.161,.81)
    ticks.push(t=>b.rotation.x=-.3-.38*sin(t*.88+i*.5))
   }
   m.y=.475
  }
  if(id==='honey'){
   m.m='sip'
   if(i%3===0){
    const p=groupRot(set,2.71*sin(a),.215,3.03*cos(a),a)
    tube(p,ink,0,.52,0,.089,1.04)
    tube(p,woodColor(),0,1.079,0,1.31,.137)
    for(let j=-2;j<=2;j++){
     const q=group(p,j*.412,1.34,.32*cos(j*3.6))
     oval(q,j%2?gold:'#ab5028',0,0,0,.197,.211,.361)
     for(let s of [-1,1])box(q,white,0,.187,s*.117,.244,.034,.064).rotation.y=.36
    }
   }
  }
  if(id==='linen'&&i<6){
   let p=groupRot(set,(i%2?1:-1)*2.25,0,5.03*(Math.floor(i/2)-1),.182)
   for(let s of [-1,1])tube(p,ink,1.996*s,1.56,0,.047,2.84)
   line(p,gold,[-2,2.98,0],[2,2.98,0],.038)
   for(let j=0;j<3;j++){
    let q=group(p,(j-1)*1.22,2.975,0)
    box(q,colors[(i+j)%6],0,-.87,0,1.106,1.74,.041)
    ring(q,white,0,-.877,.03,.35,.046)
    ticks.push(t=>q.rotation.x=.29*sin(2*t+i+.39*j))
   }
  }
  if(id==='procession'||id==='paper'){
   if(id==='paper')m.m='read'
   const p=group(set)
   if(id==='paper')paper(p,i%4?white:gold)
   else{
    oval(p,col,0,0,0,.672,.477,1.04)
    oval(p,gold,0,0,-1.011,.077,.69,.511)
    for(let k of [-1,1]){
     oval(p,light,k*.41,.08,.71,.16,.148,.153)
     oval(p,white,k*.596,-.031,-.132,.452,.07,.312)
    }
   }
   ticks.push(t=>{
    let v=a+t*.36,q=i%3*1.91+2.48
    p.position.set(q*sin(v),3.81+1.72*sin(t*1.5+i),q*1.36*cos(v))
    p.rotation.set(.23*sin(t+i),v+PI/2,.19*cos(t+i))
   })
  }
  if(id==='orbit'||id==='glow'){
   m.m='cheer'
   const p=groupRot(set,0,3.13,0,a)
   const b=ball(p,hot(col,1.54),0,0,0,id==='glow'?.266:.415)
   if(id==='orbit'&&i%3===1)ring(b,white,0,0,0,1.55,.089,true)
   ticks.push(t=>{
    let a=t*1.67+i*tau/18
    b.position.set(4.41*cos(a),2.16*sin(a*2),0)
    p.rotation.y=t*.352+(id==='glow'?0:i*.73)
   })
  }
  if(id==='rain'){
   m.m='dance'
   for(let j=0;j<3;j++){
    const p=group(set)
    ring(p,hot(col,1.68),0,0,0,.19,.078)
    box(p,light,.156,.328,0,.064,.673,.052)
    ticks.push(t=>{
     let v=(t*.263+i*.371+j*.36)%1
     p.position.set(6.8*sin(a+j*.41)+.52*cos(t+i),.314+v*7,9*cos(a+j*.41))
     p.scale.setScalar(.1+1.32*sin(v*PI));p.rotation.z=.43*cos(t*2+i)
    })
   }
  }
 }
 function woodColor(){return '#a64f28'}
 if(['orbit','lilies','glow'].includes(id)){
  const p=group(set,0,3.48,0)
  if(id==='lilies')canopy(p,2.73)
  ball(p,light,0,0,0,1.33)
  for(let j=0;j<3;j++)ring(p,hot(colors[j],1.55),0,0,0,1.8+j*.36,.067).rotation.x=.56+j
  ticks.push(t=>{p.rotation.y=t*.76;p.position.y=3.38+.87*sin(t)})
 }
}


