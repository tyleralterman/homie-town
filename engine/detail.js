let expressive=true, silhouette=false, attitude=true
// Elliptic fabric panels. A profile row is height, width, depth, centre offset, flare and bias.
function silk(p,c,rows,gap=0,fold=0){
 let n=21,pos=[],uv=[],ix=[]
 for(let j=0;j<rows.length;j++){
  let [y,w,d,dx=0,dz=0,bias=0,rise=0]=rows[j]
  for(let i=0;i<=n;i++){
   let u=i/n,a=gap+u*(tau-2*gap),m=1+fold*cos(a*12+.7*j)
   pos.push(dx+w*m*sin(a),y+bias*sin(a)+rise*cos(a),dz+d*cos(a)*m)
   uv.push(u,1-j/(rows.length-1))
   if(i*j){let b=j*(n+1)+i;ix.push(b-n-2,b-1,b,b-n-2,b,b-n-1)}
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
 let o=geo(p,g,c,0,0,0);o.material.side=T.DoubleSide;return o
}
function sash(p,c,pts){
 let v=[],ix=[]
 for(let [x,y,z,w,tilt] of pts){let b=v.length/3;v.push(x,y+w,z+tilt,x,y-w,z-tilt);if(b)ix.push(b-2,b-1,b,b,b-1,b+1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals()
 let o=geo(p,g,c,0,0,0);o.material.side=T.DoubleSide;return o
}
function couture(h,m){
 let {a,head,upper,legs}=h,{i,main,trim,accent,bottom,cut}=a
 h.obj.scale.set(a.height*a.build,a.height*1.04,a.height)
 head.scale.set(.914,.934,.91)
 // Make room for the waistline and give the big shapes uninterrupted stretches of colour.
 if(cut=='Shirt'||cut=='Jumpsuit'){
  for(let j=0;j<2;j++){
   let k=2*j-1
   silk(legs[j],bottom,[[.018,.115,.116],[-.082,.135,.145],[-.635,.157,.18,k*.024,.008],[-.781,.175,.199,k*.042,.032,k*.037]],0,.043)
  }
  for(let k of [-1,1])ball(upper,m,.237*k,.435,0,.135,.181,.144).rotation.z=k*.23
  silk(upper,m,[[.624,.141,.133],[.572,.256,.185],[.389,.24,.175,-.006,.022],[.177,.22,.174,.009,.018,.026],[.118,.197,.166]],0,.025)
  box(upper,gold,-.063,.106,.163,.076,.059,.028,.012)
 }
 if(cut=='Coat'||cut=='Suit'){
  let d=cut=='Coat'?.731:.339
  let edge=cut=='Coat'?m:main
  silk(upper,edge,[[.575,.257,.172],[.362,.236,.184],[.113,.237,.192],[.015,.259,.205,-.042,-.021,-.032],[-d*.87,.513,.38,-.109,-.127,.117,.024],[-d,.558,.393,-.134,-.119,.123,.042]],.88,.033)
  silk(upper,main,[[.786,.254,.193,.004,-.027,.052,-.068],[.635,.176,.15],[.55,.247,.162]],.9)
  for(let k of [-1,1]){
   sash(upper,cut=='Suit'?main:trim,[[.21*k,.669,.125,.02,.008],[.12*k,.518,.189,.104,.032],[.049*k,.231,.171,0,.012]])
  }
  for(let s=0;s<3;s++)ball(upper,gold,.157,.525-s*.031,.206,.012)
  ring(upper,gold,.155,.554,.202,.045,.009)
 }
 if(cut=='Dress'||cut=='Petal'){
  let cloth=cut=='Petal'?bottom:m
  silk(upper,cloth,[[.131,.201,.174],[.038,.226,.193],[-.221,.324,.277,-.023,-.053,.054],[-.433,.453,.373,-.054,-.061,.099,.062],[-.632,.541,.444,-.118,-.094,.121,.078]],0,.035)
  if(cut=='Petal'){
   for(let j=0;j<5;j++){
    let q=group(upper,0,.195,.174);q.rotation.z=(j-2)*.347
    let v=ball(q,[main,accent,main,accent,main][j],0,.189,.027,.079,.232,.044);v.rotation.x=-.13
   }
   for(let j=0;j<6;j++)ball(upper,gold,.091*cos(j*1.05),.214+.079*sin(j*1.05),.228,.022)
  }
 }
 if(cut=='Puffer'){
  silk(upper,main,[[.839,.26,.222,0,0,.05,-.08],[.689,.199,.202],[.563,.325,.217]],.47)
  box(upper,trim,.024,.298,.2,.017,.496,.013)
 }
 if(cut=='Tee'||cut=='Sweater'){
  silk(upper,m,[[.611,.156,.14],[.536,.31,.18],[.168,.275,.215,0,0,.056],[.05,.256,.182,0,0,.057]],0,.02)
  path(upper,trim,[[.192,.584,.114],[.021,.34,.23],[-.274,.116,.126]],.024)
  box(upper,trim,-.249,.064,.145,.246,.185,.099,.04).rotation.z=.34
 }
 if(a.detail=='Brim'){
  let hat=head.children.find(o=>o.isGroup)
  if(hat){
   hat.rotation.z=-.22;hat.rotation.x=-.14
   hat.children[0].scale.set(1.21,1,1.13)
   path(hat,gold,[[.166,.061,.142],[.274,.181,.097],[.386,.333,.066]],.011)
   ball(hat,accent,.319,.264,.088,.044,.158,.024).rotation.z=-.56
   ball(hat,main,.212,.077,.128,.052)
  }
 }
 if(i==0||i==24||i==11){
  let c=i===11?accent:trim
  ring(upper,c,0,.636,0,.132,.039,true)
  sash(upper,c,[[-.083,.629,.063,.053,.023],[-.32,.605,-.121,.076,.054],[-.473,.754,-.19,.076,-.028],[-.693,.703,-.252,.054,-.064],[-.817,.568,-.287,0,0]])
  sash(upper,c,[[-.127,.629,.021,.035,.022],[-.321,.575,-.152,.042,-.004],[-.512,.649,-.213,.03,.008],[-.664,.574,-.245,0,0]])
  ball(upper,gold,-.083,.654,.122,.041)
  if(i===0){ring(head,trim,0,.244,-.083,.148,.024,true);ball(head,gold,.149,.225,.051,.038)}
 }
 if(i===3||i===18||i===29){
  for(let j=0;j<5;j++){let k=group(head,.168,.16,.144);k.rotation.z=j*tau/5;ball(k,main,0,.061,0,.038,.061,.023)}
  ball(head,gold,.168,.16,.181,.043)
 }
 if(!a.personal&&i===2){
  for(let j=0;j<4;j++)ball(head,a.locks,-.138+j*.064,.226+j*.02,.088,.074,.171,.097).rotation.z=-.519
 }
}
function gesture(h,j){
 const {upper,head,arms,legs}=h,mode=h.a.pose??(h.a.i%5)
 if(!expressive||!attitude)return
 let [lean,nod,yaw,lArm,rArm]=[
  [.123,.204,.46,[.7,-.69,-.49],[-.075,.32,-.52]],
  [-.087,-.193,-.52,[.134,.17,-.34],[1.52,-.1,-.57]],
  [.074,-.12,.51,[.203,-.38,-.219],[.613,.32,-1.62]],
  [-.125,.248,.28,[.78,.085,-.41],[1.24,.62,-.37]],
  [.1,-.251,-.42,[.061,-.41,-.346],[.472,.678,-1.253]]
 ][mode]
 upper.rotation.z=lean;upper.rotation.y=yaw*.3;head.rotation.z=nod;head.rotation.y=yaw*.79;head.rotation.x=mode===3?-.183:.017
 for(let [i,params] of [lArm,rArm].entries()){
  let [roll,raise,bend]=params,{shoulder,elbow,k}=arms[i]
  shoulder.rotation.set(-raise,0,k*roll,'ZXY');elbow.rotation.set(bend,0,-k*.18)
 }
 if(mode===1){
  let {shoulder,elbow}=arms[1]
  shoulder.rotation.set(-.55,0,1.667,'ZXY')
  elbow.rotation.set(-.45,0,1.59)
  if(h.a.detail!=='Brim'){shoulder.rotation.z=1.15;elbow.rotation.z=1.68}
 }
 if(mode===2){arms[1].shoulder.rotation.z=.89;arms[1].elbow.rotation.set(-.45,0,-1.88)}
 if(mode===4){arms[0].shoulder.rotation.z=-.49;arms[1].elbow.rotation.x=-.41}
 legs[0].rotation.z=[-.27,-.061,-.09,-.161,-.21][mode]
 legs[1].rotation.z=[.033,.185,.28,.034,.084][mode]
 legs[mode%2].rotation.y=-.29
 for(let leg of legs)leg.position.y-=.87*(1-cos(leg.rotation.z))
}


