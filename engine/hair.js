// Hair grows from the same tapered head in live scenes and interiors.
function finishHair(rig,a,features){
 const {head,upper}=rig
 const {style,beard}=features,c=a.locks
 const glint=new T.Color(c).lerp(new T.Color('#f69f67'),.06)
 const shade=new T.Color(c).multiplyScalar(.58)
 if(style==='straight'||style==='long'){
  // Open shell from temples to nape. Keep the forehead and cheeks clear.
  const long=style==='long',v=[],indices=[],cols=30
  for(let j=0;j<=8;j++)for(let i=0;i<=cols;i++){
   const arc=1.04+(tau-2.08)*i/cols,t=j/8
   const end=(long?1.021:features.part===1?.65:.524)+.048*cos(arc*3)+.021*sin(arc*6)
   const r=.187+.051*sin(t*PI)+.038*t
   const x=r*sin(arc)+.028*t*t,z=-.047+(.23+.056*t)*cos(arc)-.099*t*t
   v.push(x,.18-t*end,z)
   if(i&&j){const n=v.length/3-1;indices.push(n-cols-2,n-1,n,n-cols-2,n,n-cols-1)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(indices);g.computeVertexNormals()
  const hair=geo(head,g,c,0,0,0);hair.material.side=T.DoubleSide
  for(let s of [-1,1]){
   const z=s<0?.087:.05
   path(head,c,[[s*.086,.221,.113],[s*.179,.124,.109],[s*.201,-.038,z],[s*.198,-.198,z-.014],[s*.211,-(long?.561:.303),z-.076]],.038)
   path(head,glint,[[s*.088,.241,.126],[s*.203,.109,.119],[s*.226,-.132,z],[s*.234,-(long?.499:.262),z-.041]],.009)
  }
  const part=features.part??0
  for(const s of [-1,1]){
   const w=.122-s*part*.034
   ball(head,c,s*(.202-w),.188,.113,w,.071,.076).rotation.z=-s*(.63+part*s*.182)
   if(!long&&!(part===1&&s===-1))continue
   // Tapered front sections drape over the collar without following every head tilt.
   const pts=[[.139,.945,.033],[.149,.79,.096],[.166,.691,.172],[.181,.58,.218],[.184,.445,.235],[.17,.327,.247],[.153,.233,.251]]
   const count=long?(s===part?5:7):5
   const curve=new T.CatmullRomCurve3(pts.slice(0,count).map(([x,y,z])=>V(s*x,y,z)))
   const pos=[],idx=[]
   for(let j=0;j<=16;j++)for(let i=0;i<12;i++){
    const u=j/16,b=tau*i/12,q=curve.getPoint(u),w=.047*(1-u**3)*Math.min(1,.25+u*3)+.003
    pos.push(q.x+w*cos(b),q.y,q.z+.71*w*sin(b))
    const n=j*12+i,m=j*12+(i+1)%12
    if(j)idx.push(n-12,n,m,n-12,m,m-12)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
   geo(upper,g,c,0,0,0).material.side=T.DoubleSide
  }
 }else if(['ringlets','curls','short curls','neck curls','tight crop','loose','long curls'].includes(style)){
  ringletHair(head,upper,a,style)
 }else if(style==='bob'){
  bobHair(head,a)
 }else if(style==='crop'){
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.052
   ball(head,i===5?glint:c,x,.212+.021*cos(i),.133-2*x*x,.054,.108,.09).rotation.z=-.64
  }
 }else if(style==='short'){
  ball(head,c,-.032,.203,.111,.22,.106,.131).rotation.z=.217
  for(let i=-1;i<=1;i++)ball(head,c,.052*i+.012,.265,.098,.056,.113,.074).rotation.z=-.97
 }
 if(features.scarf)headScarf(head)
 if(beard){
  for(const s of [-1,1])ball(head,c,.042*s,-.132,.183,.055,.019,.016).rotation.z=-s*.21
  ball(head,c,0,-.231,.137,.084,.067,.067)
  tube(head,c,0,-.281,.133,.021,.078,.07,12)
  ball(head,c,0,-.187,.174,.028,.038,.019)
 }
}
// Sweat the silhouette first. A single mesh carries all the tapered strands per attachment.
function sculptLocks(parent,c){
 const pos=[],colors=[],idx=[],sides=6,base=new T.Color(c)
 function lock(n,point,width,value,rim=0){
  const path=Array.from({length:n+1},(_,i)=>point(i/n))
  let normal=V(1,0,0)
  for(let j=0;j<=n;j++){
   const t=j/n,q=path[j],dir=path[min(n,j+1)].clone().sub(path[max(0,j-1)]).normalize()
   if(abs(normal.dot(dir))>.995)normal.set(0,1,0)
   const bin=dir.clone().cross(normal).normalize()
   normal=bin.clone().cross(dir)
   const r=width*min(1,.35+6*t,.03+4*(1-t)),v=value*(.68+.32*curve(t*3))
   for(let i=0;i<sides;i++){
    const b=tau*i/sides,m=pos.length/3,l=m+(i===sides-1?1-sides:1)
    const p=q.clone().addScaledVector(normal,r*cos(b)).addScaledVector(bin,r*.86*sin(b))
    pos.push(p.x,p.y,p.z);const glow=rim*.085*(.5+.5*cos(b))
    colors.push(base.r*v+glow,base.g*v+.68*glow,base.b*v+.89*glow)
    if(j)idx.push(m-sides,l-sides,m,m,l-sides,l)
   }
  }
 }
 function finish(){
  if(!pos.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(idx);g.computeVertexNormals()
  geo(parent,g,new T.MeshStandardMaterial({vertexColors:true,roughness:.74}),0,0,0)
 }
 return {lock,finish}
}
function bobHair(head,a){
 const strands=sculptLocks(head,a.locks)
 const w=.212
 function scalp(p,u,h){
  return V((w+h)*sin(p)*sin(u),.032+(.287+h)*cos(u),-.031+(.267+h)*cos(p)*sin(u))
 }
  for(const s of [-1,1]){
   // Long arcs run from the part to the temples, leaving space at the cheeks.
   for(let i=0;i<8;i++){
    const p=.94+.284*i,u=i/7
    strands.lock(22,t=>{
     const b=t*PI*.54,k=0
     return V(s*(w+.01+k)*sin(p)*sin(b)-.041*cos(b),.022+(.282+k)*cos(b),-.031+(.263+k)*cos(p)*sin(b)+.086*(1-2*u)*cos(b))
    },.028,.93+.16*sin(3.7*i))
   }
  }
  // A swept fringe joins the cap to the lengths.
  for(const s of [-1,1])for(let i=0;i<4;i++){
   strands.lock(21,t=>{
    const p=-.27+s*(1.18+.29*s+.081*i)*t
    const u=.69-.11*i+(.85+.13*i)*t**1.55
    return scalp(p,u,.013+.006*sin(8*t+i))
   },.022,.83+.09*i)
  }
  {
   for(let i=0;i<=40;i++){
    const p=.94+(tau-1.88)*i/40
    strands.lock(16,t=>{
     const r=sin(PI*t)*.03-.016*t**5
     return V((.207+r)*sin(p),.113-t*(.343+.055*cos(p)+.026*sin(p)),(.25+r)*cos(p)-.04-.033*t)
    },.024,.94+.1*sin(i*4))
   }
  }
 strands.finish()
}
// A tapered helix wrapped around each guide. Tilting the loops gives a visible
// return stroke even in a front view. The outside strands break up the edge.
function ringletHair(head,upper,a,style){
 const tight=style==='tight crop',neck=style==='neck curls',short=style==='short curls'||neck,flow=['long curls','loose','ringlets'].includes(style)
 const loose=style==='loose',natural=style==='long curls'
 const hair=sculptLocks(head,a.locks),chest=sculptLocks(upper,a.locks)
 function coil(batch,guide,seed,turns,radius,width,tone){
  if(natural||loose)turns*=.73
  const phase=seed*3.74,side=sin(seed)>0?1:-1
  batch.lock(Math.ceil(turns*15),t=>{
   const p=guide(t),b=phase+side*(tau*turns*t+.42*sin(11*t+seed))
   const r=radius*(.91+.1*sin(13*t+seed))*min(1,.24+4*t,.81+3*(1-t))
   p.x+=r*cos(b)
   p.z+=r*sin(b)+.008*sin(t*17+seed)
   p.y+=r*.48*sin(b+.39*seed)
   return p
  },width,tone,a.locks.charAt(1)<'5'?.27:0)
 }
 // Wind the roots along the scalp rather than around a vertical axis.
 // Stagger the hairline, with little hooked ends over the forehead.
 function rootPoint(p,u,r){
  const q=V((.212+r)*sin(p)*sin(u),.032+(.287+r)*cos(u),-.031+(.267+r)*cos(p)*sin(u))
  return tight?q.multiply(V(.97,.953,.97)):q
 }
 if(!flow){
  const count=tight?29:short?25:23
  const depth=tight?.012:short?.023:.028
  for(let i=0;i<count;i++){
   const phi=i*tau/count,k=i*4.13,edge=1.69-.53*cos(phi)-.18*max(0,cos(phi))*sin(phi)+.049*sin(3*phi)
   const end=edge+.047*cos(k)+.012*max(0,cos(phi))
   const n=tight?3.95:short?2.8:2.2
   hair.lock(Math.ceil(n*12),t=>{
    const u=t*end,b=k+tau*(n+.38*sin(k))*t,fade=.37+.63*min(1,3*t)
    const p=phi+.31*(1-t)+(.086+depth*2.2)*cos(b)/max(.36,sin(u))
    return rootPoint(p,u+.116*sin(b)*fade,depth*(.78+.59*cos(b+.64)+.26*cos(k))*fade)
   },(tight?.018:short?.026:.03)*(.94+.08*cos(k)),.95+.14*sin(k),.08)
  }
  const half=tight?6:5
  for(let i=-half;i<=half;i++){
   const p=i*.99/half,k=i*2.39
   const edge=1.7-.53*cos(p)-.18*sin(p)*cos(p)+.049*sin(3*p)
   hair.lock(25,t=>{
    const b=t*10.5+.6*sin(k)
    const v=edge-.48*(1-t)**1.5+.071*cos(k)+.075*sin(b-.27)
    return rootPoint(p+(.082+depth*2.03)*cos(b),v,depth*(.88+.39*sin(b)+.33*sin(PI*t)))
   },tight?.016:short?.025:.028,1.06+.16*cos(4*i),.13)
  }
  if(neck){
   // Leave the temple high, then graduate the sides into a longer nape.
   for(let i=0;i<25;i++){
    const p=1.38+(tau-2.76)*i/24,k=i*3.671
    const sweep=clamp((.42-cos(p))/.92)
    const length=.207+.27*sweep+.024*cos(k)
    coil(hair,t=>{
     const r=.198+.02*sin(PI*t)-.046*t*t
     return V(r*sin(p),.161-length*t,-.038+(r+.046)*cos(p)-.041*t)
    },k,2+1.45*sweep,.027,.023,.95+.22*cos(k))
   }
  }
  hair.finish()
  return
 }
 for(let i=0;i<27;i++){
  const phi=(i-13)*tau/27,k=i*3.564
  const end=1.69-.51*cos(phi)+.075*sin(k)
  hair.lock(45,t=>{
   const b=k+tau*(2.81+.28*cos(k))*t
   const u=.055+t*(min(1.63,end)-.055)+.084*sin(b)
   const p=phi+.114*cos(b)/max(.38,sin(u))+.26*(1-t)
   return rootPoint(p,u,.018+.015*sin(b)+.007*cos(k))
  },.021+.003*cos(k),1.06+.22*sin(k),.27)
 }
 for(let i=-5;i<=5;i++){
  const p=.174*i,k=i*3.44
  hair.lock(27,t=>{
   const b=10.32*t+1.22*sin(k*.63)
   return rootPoint(p+.14*cos(b)+.13*(t-1),.78+t*(.432+.153*p*p+.079*cos(k*.64))+.11*sin(b),.019+.017*cos(b))
  },.021,1.2+.3*cos(k),.32)
 }
 for(let i=0;i<13;i++){
  const p=1.69+i*.244
  coil(hair,t=>V(.19*sin(p),.165-t*((loose?.469:.738)+.058*sin(i*2.1)),-.035+.205*cos(p)-.091*t),i,5.3+.24*sin(i),.026,.027,.77)
 }
 for(let i=0;i<35;i++){
  const f=i/34,phi=.91+f*(tau-1.82),seed=i*4.23
  const len=(loose?.653:.905)+.082*cos(seed)-.07*cos(phi)
  coil(hair,t=>{
   const b=min(1,t*2.95)*PI*.5,spread=sin(b)*(.205+.028*t+.013*cos(seed))
   return V(sin(phi)*spread-.036*cos(b),.316-len*t**1.48,-.027+cos(phi)*spread*1.15+.067*cos(b)-.12*t*t)
  },seed,6.3+.72*cos(seed),.028+.004*sin(seed),.022+.005*cos(2*seed),1.08+.34*cos(seed))
 }
 for(const s of [-1,1]){
  for(let i=0;i<5;i++){
   const k=i*3.21+s
   const arc=new T.CatmullRomCurve3([[-.042,.287,.051],[s*.088,.254,.175],[s*.163,.163,.157],[s*.191,.032,.092],[s*.198,-.14-.048*i,.078]].map(([x,y,z])=>V(x,y,z-.022*i)))
   coil(hair,t=>arc.getPoint(t),k,3.84+.4*sin(k),.026,.022,1.11+.36*sin(k))
  }
  for(let i=0;i<6;i++){
   const seed=i*3.32+s
   coil(hair,t=>V(s*(.199+.019*sin(PI*t)),.133-(.55+.062*sin(seed))*t,.094-i*.027-.04*t),seed,4.87+.38*sin(seed),.025,.021,1+.27*cos(seed))
  }
  if(loose)continue
  for(let i=0;i<6;i++){
   const seed=i*2.42+s
   const arc=new T.CatmullRomCurve3([[.134,.954,.035],[.155,.795,.082],[.173,.7,.15],[.164,.617,.19],[.162,.492,.207],[.16,.294+.026*i+.046*cos(seed),.231]].map(([x,y,z])=>V(s*(x+(i-2.5)*.017),y,z+.012*cos(seed))))
   coil(chest,t=>arc.getPoint(t),seed,5.2+.53*cos(seed),.024+.004*sin(seed),.016+.004*cos(seed),1.15+.33*sin(seed))
  }
 }
 hair.finish();chest.finish()
}

// Folded silk band with two bias-cut ends, attached to the head joint.
function headScarf(head){
 const cloth=group(head),blue='#1756ce',hem='#77d5ff'
 function fabric(parent,n,point,col){
  const v=[],ix=[],g=new T.BufferGeometry()
  for(let i=0;i<=n;i++)for(let j=0;j<=8;j++){
   const q=point(i/n,j/4-1),k=i*9+j
   v.push(q.x,q.y,q.z)
   if(i&&j)ix.push(k-10,k-9,k,k-10,k,k-1)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setIndex(ix);g.computeVertexNormals()
  geo(parent,g,new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.57}),0,0,0)
 }
 function band(u,v){
  const a=(u-.5)*4.68,s=sin(a),b=cos(a)
  const angle=.42+.12*s+.19*v
  const fold=.007*cos(5*v+2*s)+.007*(1-v*v)
  return V((.292+fold)*s*cos(angle),.028+(.362+fold)*b*cos(angle),-.032+.343*sin(angle)-.24*max(0,-b))
 }
 fabric(cloth,56,band,blue)
 for(const v of [-.82,.84])path(cloth,hem,Array.from({length:28},(_,i)=>band(i/27,v).toArray()),.0036)
 const knot=band(.354,.29)
 const tie=group(cloth,knot.x,knot.y,knot.z)
 for(const [i,angle] of [.27,1.13].entries()){
  const length=i?.119:.154
  const end=(u,v)=>{
   const d=length*u+.022*v*u*u,w=(.009+.031*sin(2.42*u))*v
   return V(-d*cos(angle)+w*sin(angle),d*sin(angle)+w*cos(angle)-.036*u**3,.021+.038*sin(PI*u)+.012*v*v-.027*i*u)
  }
  fabric(tie,14,end,i?'#3087f3':blue)
  path(tie,hem,Array.from({length:7},(_,j)=>end(.86,j/3-1).toArray()),.004)
 }
 ball(tie,blue,0,0,.019,.043,.042,.037).rotation.z=.4
 ball(tie,'#408ff9',0,0,.036,.024,.044,.026).rotation.z=-.47
}


