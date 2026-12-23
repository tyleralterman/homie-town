// Section from crown to chin. Each ring carries its own front plane and bridge depth.
const headTypes=['Round','Taper','Carved','Strong','Fine']
function sculpt(head,a){
 const strong=a.shape=='Strong',fine=a.shape=='Fine',plain=a.shape=='Taper'
 const rows=[
 // height, half breadth, rear, front, ridge, breadth for a square jaw
 [.272,0,-.02,-.02,0,0],
 [.233,.122,-.157,.110,0,.128],
 [.162,.173,-.203,.166,0,.182],
 [.087,.186,-.224,.194,0,.194],
 [.041,.186,-.226,.201,.004,.193],
 [.012,.183,-.224,.191,.014,.193],
 [-.017,.185,-.221,.183,.029,.196],
 [-.048,.187,-.208,.185,.046,.198],
 [-.076,.178,-.192,.182,.066,.189],
 [-.097,.169,-.169,.178,.031,.182],
 [-.108,.166,-.152,.179,.004,.181],
 [-.139,.155,-.121,.180,0,.174],
 [-.169,.144,-.086,.169,0,.171],
 [-.204,.115,-.019,.165,0,.142],
 [-.237,.071,.045,.154,0,.101],
 [-.251,.039,.079,.131,0,.064],
 [-.255,0,.106,.106,0,0]]
 const arc=[0,.086,.187,.335,.55,.81,1.12,1.53,1.93,2.32,2.695,PI]
 const angles=arc.concat(arc.slice(1,-1).reverse().map(v=>tau-v)),n=angles.length
 let v=[],ids=[]
 rows.forEach(([y,w,b,f,r,u],j)=>{
  if(plain)f=[-.02,.11,.166,.193,.2,.201,.202,.201,.197,.194,.192,.186,.178,.165,.149,.131,.106][j]
  if(strong)w=u+(y<-.14&&w?.013:0)
  if(fine)w*=y<-.1?.85:.927
  let z=(b+f)/2
  angles.forEach((t,i)=>{
   let c=cos(t),s=sin(t)
   let k=c<0?c:1-(1-c)**(strong?1.36:1.19)
   let ridge=c<0||plain?0:r*max(0,1-(abs(s)/(.253-(y>-.05?.038:0)))**1.24)*(fine?.89:strong?.91:.75)
   v.push(s*w,y*(fine?1.04:1),z+(f-z)*k+ridge)
   if(j){let l=j*n+i,m=j*n+(i+1)%n;ids.push(l-n,l,m,l-n,m,m-n)}
  })
 })
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ids);g.computeVertexNormals()
 geo(head,g,a.skin,0,0,0)
}
function markings(p,a,k){
 const round=a.shape=='Round',depth=round?.211:a.shape=='Taper'?.198:a.shape=='Strong'?.192:.186
 if(a.face=='Dots')ball(p,ink,k*.078,.005,depth,.012,.017,.01)
 if(a.face=='Lids') {
  let x=a.shape=='Fine'?.069:.077
  let lid=ball(p,ink,k*x,.003,depth,.038,.006,.009)
  lid.rotation.order='YXZ';lid.rotation.y=k*(round?.38:.285);lid.rotation.z=k*.13
 }
}
function sizeHead(h){
 let {head,a}=h
 if(a.shape=='Round')return
 let factor={Taper:[.86,.88,.88],Carved:[.775,.788,.806],Strong:[.783,.778,.801],Fine:[.72,.703,.745]}[a.shape]
 head.scale.multiply(V(...factor));head.position.y-=a.shape=='Fine'?.034:.013
 head.scale.x/=Math.pow(a.build,.72)
}
// A single swept hairline running from the forehead down to the nape.
function hairline(head,a){
 let g=new T.BufferGeometry(),v=[],ix=[],n=48
 for(let j=0;j<=15;j++)for(let i=0;i<n;i++){
  let phi=tau*i/n,s=sin(phi),c=cos(phi)
  let angle=(1.70-.53*c-.18*Math.max(0,c)*s+.049*sin(3*phi))*Math.min(j,12)/12
  let w=a.shape=='Strong'?.221:a.shape=='Fine'?.199:.212
  let edge=max(0,(j-12)/3),slope=1-.39*edge*edge
  v.push(w*s*sin(angle)*slope,.032+.287*cos(angle)*(1-.55*edge*edge),-.031+.267*c*sin(angle)*slope)
  let l=j*n+i,m=j*n+(i+1)%n
  if(j)ix.push(l-n,l,m,l-n,m,m-n)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals()
 let o=geo(head,g,a.locks,0,0,0);o.material.side=T.DoubleSide
}


