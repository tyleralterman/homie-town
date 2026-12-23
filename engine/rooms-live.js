const designs={
 coffee:['Café','#106567','#f7b252','sip'], library:['Reading room','#6e2647','#fd9d59','read'],
 home:['Living room','#8f414d','#f8ba5e','sit'], study:['Study','#295075','#ff914a','read'],
 green:['Glass garden','#02695f','#f9dc91','bow'],studio:['Atelier','#4c345f','#ff7585','chat'],
 dance:['Dance floor','#4f235e','#ff6479','dance'],bake:['Bread counter','#af5334','#ffbf68','sip'],
 records:['Listening room','#1e3558','#fe3494','listen']
}
const residentNames=['Iris','Ravi','Kimi','Luz','Moss','Dove','Lea','Max','Rue','Omar','Lane','Fern','Oona','Uma','Edie','Mica','Rosa','Nick','Dell','Ida','Gio','Mai','Bo','Sam','June','Yuri','Yves','Elin','Una','Yuki','Leo','Daisy','Cleo','Olivier','Ned','Marc','Ari','Mei','Owen','Mel','Zee','Fiona','Bay','Isla','Cory','Milo','Pip','Ellis']
let casework=null,facade,roof,guests=[],insiders=[],roomBase
const wood='#733345',maple='#d8814b',cream='#ffdd98',teal='#0e444a',metal='#edaa40'
function potplant(p,x,y,z,h){
 tube(p,maple,x,y+.187*h,z,.137*h,.384*h,.229*h,12)
 tube(p,cream,x,y+.348*h,z,.253*h,.051*h)
 for(let j=0;j<11;j++){
  let q=group(p,x,y+.361*h,z);q.rotation.y=2.4*j
  let s=ball(q,['#00ab79','#71ba65','#007567'][j%3],h*.153,.25*h,0,h*.102,(.271+j*.013)*h,.081*h,true)
  s.rotation.z=-.051-j*.119
 }
}
function shelf(p,x,w,records=false){
 box(p,wood,x,1.444,-1.221,w,2.81,.371)
 for(let j=0;j<4;j++){
  box(p,maple,x,.248+.616*j,-.972,w+.031,.071,.564)
  for(let k=0;k<Math.floor(w*5);k++){
   let h=.344+.163*abs(sin(k*31.12+j*4.321)),a=x-w*.5+.11+k*.2
   box(p,['#c13043','#0d727e','#d19942','#1f3650','#df6841','#dfbd8f'][(k+j*3)%6],a,.282+.616*j+h*.5,-.877,.164,h,.302)
   box(p,cream,a,.389+.616*j,-.718,.15,.036,.021)
  }
 }
 if(records)for(let j of [-1,1]){
  ball(p,ink,x+j*.586,2.009,-.599,.443,.443,.042)
  ball(p,hot('#ef5272',1.22),x+j*.586,2.009,-.536,.13,.13,.028)
 }
}
const bloomMap=(()=>{
 let cv=document.createElement('canvas');cv.width=cv.height=96;let d=cv.getContext('2d')
 let g=d.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'#fff');g.addColorStop(.24,'#ffffff63');g.addColorStop(.62,'#ffffff15');g.addColorStop(1,'#ffffff00')
 d.fillStyle=g;d.fillRect(0,0,96,96)
 return texture(cv)
})()
function floorSet(o,type,i,count,id){
 if(sectionProfile(o,id,i,count))return; if(id===8)return glassHouse(o)
 if(id===2||id===10)return sunKiosk(o,id)
 if(id===6)return ember(o)
 trimSection(o,id,i,count);detailsFor(o,type,id,i)
 let [name,wall,accent]=designs[type]
 const lamp=hot('#ffb148',2.09),mint=hot('#68fede',.93),plank=type==='dance'?'#a46046':'#cf7952'
 box(o,wood,0,-.147,0,8.99,.29,4.619)
 box(o,metal,0,-.097,2.328,8.953,.041,.048)
 for(let j=0;j<15;j++)box(o,j%2?plank:'#db8955',(j-7)*.584,.006,0,.577,.047,4.47)
 box(o,wall,0,1.791,-1.806,8.971,3.58,.194)
 for(let k of [-1,1]){
  box(o,wall,k*4.39,1.81,.092,.176,3.57,3.96)
  box(o,maple,k*4.39,1.81,2.068,.191,3.62,.123)
  box(o,metal,k*4.39,1.81,2.155,.064,3.51,.044)
  box(o,wood,k*4.28,.329,.177,.129,.647,3.836)
  box(o,metal,k*4.28,.685,.177,.106,.067,3.841)
 }
 for(let y of [.19,.62,3.351])box(o,metal,0,y,-1.635,8.637,.066,.088)
 if(!['dance','records'].includes(type))for(let x of [-3.1,0,3.1]){
  box(o,wood,x,1.656,-1.56,1.968,2.312,.172)
  box(o,x===0?mint:'#68aaa8',x,1.669,-1.439,1.74,2.124,.067)
  for(let k of [-1,0,1])box(o,wood,x+k*.614,1.671,-1.368,.054,2.115,.062)
  box(o,wood,x,2.016,-1.381,1.8,.057,.07)
  box(o,cream,x,.565,-1.32,2.116,.115,.282)
 }
 for(let k of [-1,1]){
  let x=k*2.79
  tube(o,metal,x,3.146,.571,.022,.765)
  tube(o,accent,x,2.807,.571,.355,.232,.102)
  ball(o,lamp,x,2.651,.571,.126,.154,.126)
  let bright=type==='dance'?'#ff278a':type==='green'?'#55ffad':'#ffb054'
  let halo=put(o,new T.Sprite(new T.SpriteMaterial({map:bloomMap,color:bright,blending:T.AdditiveBlending,opacity:.8,depthWrite:false})),x,2.59,.681)
  halo.scale.set(1.98,1.98,1.98)
  put(o,new T.PointLight(bright,3.9,4.04,1.62),x,2.45,.561)
 }
 if(type==='coffee'||type==='green'||type==='home'){
  for(let k of [-1,1]){
   for(let j=0;j<4;j++){
    let x=k*(3.62+.139*j)
    for(let u=0;u<8-j;u++)ball(o,u%2?'#349575':'#689d3e',x+.073*sin(3.39*u),3.202-.125*u,-.456+j*.285,.102,.136,.078,true).rotation.z=.48*cos(u*2.322)
   }
  }
 }
 if(type==='library'){
  let panel=group(o,0,2.27,-1.249)
  for(let r of [.632,.714])ring(panel,metal,0,0,0,r,.027)
  for(let j=0;j<12;j++){
   let n=group(panel);n.rotation.z=tau*j/12
   ball(n,j%2?'#ff7136':'#ffd085',0,.362,0,.062,.198,.033)
  }
  ball(panel,hot('#ffc54b',1.88),0,0,.05,.184,.184,.084)
 }
 if(!['dance','records','coffee','bake','studio'].includes(type)){
 let rug=tube(o,type==='dance'?'#662462':'#1d565f',0,.046,.765,2.586,.03,2.58,48);rug.scale.z=.48
 for(let r of [2.28,2.408])ring(o,accent,0,.069,.764,r,.033,true).scale.y=.48
 }
 if(['library','study','home','records'].includes(type)){
  if(type==='home'){
   box(o,teal,2.748,1.231,-1.174,2.34,2.39,.679)
   box(o,metal,2.748,1.901,-.812,2.512,.123,.946)
   ball(o,wood,2.748,.816,-.769,.776,.895,.103)
   for(let n=0;n<6;n++)ball(o,hot(n%2?'#ffbf39':'#ff5321',1.83),2.334+n*.154,.529,-.667,.139,.244+.181*abs(sin(n*14)),.062)
   put(o,new T.PointLight('#ff7335',3.2,2.81),2.75,.778,-.343)
   potplant(o,2.48,1.98,-.973,.951)
   shelf(o,-2.873,2.59)
  }else
  for(let k of [-1,1])shelf(o,k*2.843,2.673,type==='records')
  if(type==='study'){
   for(let k of [-1,1])box(o,wood,k*1.27,.51,-.356,.118,.98,.657)
   box(o,maple,0,1.021,-.356,2.896,.108,1.05)
   box(o,teal,0,1.095,-.29,1.01,.042,.594)
   box(o,ink,0,1.392,-.639,1.025,.608,.068).rotation.x=-.14
   box(o,hot('#70edf1',1.112),0,1.392,-.592,.948,.55,.023).rotation.x=-.14
   pendant(o,.973,1.912,-.418)
  }else if(type!=='records'){
   box(o,wood,-.821,.198,.082,2.253,.36,.729,.085)
   box(o,'#bf2e53',-.821,.378,.089,2.32,.091,.733,.06)
   box(o,'#b83355',-.821,.793,-.232,2.332,.793,.178,.069)
   let x=1.66
   tube(o,metal,x,.41,.134,.088,.717)
   tube(o,maple,x,.8,.134,.751,.098)
   for(let j=0;j<3;j++)box(o,[ink,'#ef8945',cream][j],x,.902+j*.127,.14,.481,.124,.62).rotation.y=j*.254
  }
 }else if(type==='coffee'||type==='bake'){
  if(type==='coffee')shelf(o,-2.958,2.37)
  box(o,teal,1.843,.597,.039,3.85,1.116,1.148,.072)
  for(let j=0;j<13;j++)box(o,metal,.123+.276*j,.59,.618,.064,.974,.045)
  box(o,cream,1.843,1.171,.051,4.105,.116,1.233,.039)
  for(let j=0;j<6;j++){
   let x=.388+j*.561
   if(type==='bake'){
    ball(o,j%2?'#f28a24':'#b45429',x,1.338,.113,.26,.138,.193)
    for(let m of [-1,0,1])box(o,cream,x+.086*m,1.465,.113,.021,.026,.178).rotation.y=.37
   }else{
    tube(o,milk,x,1.319,.353,.112,.175,.139)
    tube(o,wood,x,1.409,.353,.103,.012)
    ring(o,milk,x+.139,1.327,.348,.074,.019)
   }
  }
  if(type==='coffee'){
   box(o,'#ba343f',2.988,1.611,-.237,1.03,.742,.61,.091)
   ring(o,cream,2.988,1.733,.083,.114,.023)
   for(let k of [-1,1])tube(o,ink,2.988+k*.248,1.423,.12,.048,.268)
  }
  if(type==='coffee')for(let x of [1.36,2.611]){tube(o,wood,x,.207,1.286,.075,.352);tube(o,accent,x,.391,1.286,.258,.077)}
 }else if(type==='dance'){
  for(let k of [-1,1]){
   box(o,ink,3.07*k,1.009,-.71,1.062,1.992,.78)
   for(let y of [.611,1.457])ring(o,hot('#f63587',2.26),k*3.07,y,-.286,.324,.046)
  }
  for(let r of [.574,.718])ring(o,hot('#fc327d',2.24),0,2.063,-1.16,r,.045)
 }else if(type==='studio'){
  for(let k of [-1,1]){
   let x=k*2.694
   for(let j of [-1,1])box(o,wood,x+.39*j,1.254,-.478,.12,2.72,.128).rotation.z=j*.219
   box(o,cream,x,1.41,-.363,1.593,1.548,.129)
   ball(o,'#f44d5d',x+.265*k,1.718,-.268,.343,.343,.046)
   for(let j=0;j<3;j++)box(o,['#175671','#38659f','#133d49'][j],x,1.264-.217*j,-.218+j*.031,1.43,.226,.042).rotation.z=.195*sin(j+k)
  }
 }else for(let j=0;j<7;j++)potplant(o,j*1.14-3.42,.014,-.826,1.51+.71*cos(j*2.66))
 for(let k of [-1,1])potplant(o,k*3.793,.017,1.4,k>0?1.517:1.242)
 // The wall is lifted above the roofline when the room opens.
 let g=group(facade,0,i*3.595,2.305)
 box(g,wall,0,1.71,0,8.81,3.617,.157)
 for(let k of [-1,0,1]){
  box(g,cream,k*2.735,1.538,.157,2.159,2.634,.189)
  box(g,teal,k*2.735,1.538,.271,1.953,2.387,.067)
  for(let j of [-1,1])box(g,lamp,k*2.735+j*.411,1.535,.351,.66,1.993,.061)
 }
 box(g,accent,0,3.153,.117,8.951,.157,.614)
}
function pendant(o,x,y,z,hue='#ffce78',start=3.55){
 tube(o,metal,x,(start+y)*.5,z,.019,start-y)
 tube(o,teal,x,y+.17,z,.109,.1,.054)
 ball(o,hot(hue,1.72),x,y,z,.161,.199,.161)
 let halo=put(o,new T.Sprite(new T.SpriteMaterial({map:bloomMap,color:hue,blending:T.AdditiveBlending,opacity:.74,depthWrite:false})),x,y,z+.1)
 halo.scale.setScalar(1.54)
}
function glassHouse(o){
 const enamel='#176258',brass='#eaae50',pale='#89c9b3'
 const glass=new T.MeshBasicMaterial({color:'#95e9c9',transparent:true,opacity:.105,depthWrite:false,side:T.DoubleSide})
 box(o,enamel,0,-.18,0,9.18,.38,4.74,.08)
 box(o,brass,0,-.069,0,9.23,.084,4.78)
 for(let i=-8;i<=8;i++)for(let j=-4;j<=4;j++)box(o,(i+j)%2?'#d29163':'#efc393',i*.528,.02,j*.51,.52,.045,.5)
 for(let j=-2;j<=2;j++){
  let z=j*1.115
  let arc=[]
  for(let k=0;k<=28;k++){
   let a=k*PI/28;arc.push([4.435*cos(a),1.64+3.12*sin(a),z])
  }
  path(o,j===2?brass:enamel,arc,j===2?.059:.047)
  for(let k of [-1,1])tube(o,enamel,4.435*k,.82,z,.047,1.68)
  if(j===2)continue
  for(let k=0;k<28;k++){
   let [x,y]=arc[k],[u,v]=arc[k+1]
   let pane=geo(o,new T.PlaneGeometry(Math.hypot(u-x,v-y),1.114),glass,(x+u)*.5,(y+v)*.5,z+.557)
   pane.rotation.set(PI/2,0,Math.atan2(v-y,u-x),'ZXY')
   if(k%4===0)line(o,enamel,[x,y,z],[x,y,z+1.115],.024)
  }
 }
 for(let i=-6;i<=6;i++){
  let x=i*.647,h=1.64+3.12*Math.sqrt(1-(x/4.435)**2)
  box(o,enamel,x,h/2,-2.218,.046,h,.05)
  box(o,glass,x,h/2,-2.218,.63,h,.012)
 }
 for(let r of [.63,.74])ring(o,brass,0,3.591,-2.13,r,.029)
 for(let k of [-1,1]){
  tube(o,wood,2.82*k,.378,-.872,.609,.667,.789)
  tube(o,brass,2.82*k,.671,-.872,.82,.09)
  let tree=group(o,k*2.82,.66,-.872)
  line(tree,wood,[0,0,0],[-k*.086,1.69,0],.094,.048)
  for(let i=0;i<14;i++){
   let b=group(tree,0,.91+i*.059);b.rotation.y=i*2.4
   let x=.82-.036*i
   line(b,wood,[0,0,0],[x,.452,0],.037,.011)
   for(let n=0;n<6;n++){
    let a=group(b,x,.45,0);a.rotation.y=n*2.399
    ball(a,['#14855b','#9ab849','#537d30','#006859'][n%4],.16,.124*n% .31,0,.336,.084,.129,true).rotation.z=.46*cos(i*n)
   }
   ball(b,'#ff8325',x+.084,.321,.112,.151);ball(b,'#ffb12b',x-.124,.317,-.143,.104)
  }
  for(let x of [1.72,3.9])potplant(o,x*k,.034,-1.224,x===1.72?1.29:1.61)
  for(let i=0;i<4;i++)potplant(o,(3.19+i*.253)*k,.034,1.449-.317*i,.79+i*.155)
  pendant(o,1.58*k,2.92,.281,'#ffb549',4.525)
  put(o,new T.PointLight('#ffa13c',4.1,5),1.58*k,2.85,.127)
 }
 for(let i=-1;i<=1;i++)pendant(o,i*.443,3.18+.346*abs(i),-.77,'#ffec9c',4.74)
 for(let j=0;j<2;j++)for(let i=-4;i<=4;i++)box(o,j?'#219992':enamel,i*.442,.051,1.828,.422,.009,j?.244:.342)
 for(let j=0;j<3;j++)potplant(o,j*.695-.695,.031,-1.44,1.13+j*.08)
}
function detailsFor(o,type,id,i){
 if(type==='coffee'||type==='bake'){
  for(let n=-7;n<=7;n++)for(let j=-3;j<=3;j++)box(o,(n+j)%2?'#ffdaa0':type==='bake'?'#cc7345':'#326160',n*.58,.032,j*.635,.573,.025,.622)
  if(type==='coffee'){
   for(let x of [-3.08,0,3.08]){
    for(let r of [.885,.947])path(o,metal,Array.from({length:19},(_,i)=>[x+r*cos(i*PI/18),2.321+r*sin(i*PI/18),-1.247]),.026)
    for(let j=-3;j<=3;j++){
     let p=group(o,x,2.336,-1.255);p.rotation.z=j*.423
     ball(p,j%2?'#ec6156':'#ffbd48',0,.526,0,.087,.35,.052)
    }
   }
   for(let x of [-1,1])pendant(o,x*1.813,2.362,-.257)
  }else{
   ball(o,'#a64530',-2.49,1.11,-1.236,1.379,1.632,.55)
   ball(o,'#481f33',-2.49,1.1,-.695,.94,1.12,.123)
   for(let j=0;j<=12;j++){
    let a=j*PI/12
    box(o,j%2?cream:maple,-2.49+1.094*cos(a),1.16+1.174*sin(a),-.621,.24,.286,.162).rotation.z=a
   }
   box(o,maple,-2.49,.791,-.74,2.662,.48,1.043)
   for(let j=0;j<6;j++)ball(o,hot(j%2?'#ffb336':'#fb4818',1.36),-2.949+j*.18,1.16,-.501,.124,.19+.149*abs(sin(5*j)),.079)
   put(o,new T.PointLight('#ff6929',4,2.93),-2.48,1.441,-.283)
  }
 }
 if(type==='dance'||type==='records'){
  for(let j=-11;j<=11;j++){
   let x=j*.329,h=.41+1.48*abs(cos(j*.69))
   box(o,hot(j%2?'#ff3169':'#ff9e52',1.17),x,1.34,-1.53,.103,h,.063)
  }
  for(let k of [-1,1])for(let i=0;i<5;i++){
   let q=group(o);q.rotation.z=k*(.05+i*.046)
   box(q,'#8e325e',k*3.995,1.53,-1.447,.174,2.05,.16)
  }
  if(type==='dance')for(let j=-4;j<=4;j++)box(o,metal,j,.032,0,.011,.009,4.463)
 }
 if(type==='library'||type==='study'){
  for(let s of [-1,1]){
   let q=group(o,s*2.82,0,.38);q.rotation.y=-s*PI/2
   shelf(q,0,2.79)
  }
  let x=id%2?2.6:-2.94
  for(let k of [-1,1])box(o,metal,x+k*.27,1.46,.409,.052,2.87,.058).rotation.x=-.32
  for(let j=0;j<8;j++)box(o,maple,x,.318+j*.348,.79-j*.115,.588,.045,.104)
 }
 if(type==='home'){
  let fabric=['#efb548','#b03756','#1c997e'][id%3]
  for(let k of [-1,1])box(o,fabric,-.829+k*.861,.729,.118,.46,.439,.235,.096).rotation.z=-k*.21
  if(id%2)for(let j=-2;j<=2;j++)pendant(o,j*.354,2.723+.21*cos(j*2),.13)
 }
}

function sunKiosk(o,id){
 let round=id===10,c=round?'#087568':'#aa3439'
 if(round){
  for(let j=0;j<2;j++)tube(o,j?maple:teal,0,-.2+j*.16,0,4.66-j*.098,.162,4.64-j*.098,36).scale.z=.63
 }else box(o,maple,0,-.081,0,8.765,.194,4.145)
 for(let k of [-1,1]){
  tube(o,teal,k*3.977,1.571,-.148,.111,3.122)
  for(let j of [.113,.349,2.883,3.09])tube(o,metal,k*3.977,j,-.148,.167,.07)
  potplant(o,k*3.518,.021,.829,1.582)
 }
 for(let j=-10;j<=10;j++){
  let x=j*.405,y=3.25+(round?.66*cos(j*.139):0)
  let seg=box(o,j%2?cream:c,x,y,-.471,.417,.127,2.967)
  seg.rotation.set(.2,0,round?-.216*sin(j*.139):0)
  ball(o,j%2?cream:c,x,y-.392,1.003,.207,.17,.044)
  if(j%3===0)pendant(o,x,y-.836,.521,'#ffdc7f',y-.251)
 }
 if(!round)for(let j=-2;j<=2;j++)box(o,ink,1.486*j,3.418,-.514,1.415,.105,2.535).rotation.x=.2
 box(o,c,1.628,.535,-.439,3.186,1.092,1.196,.075)
 box(o,cream,1.628,1.09,-.439,3.264,.116,1.32,.048)
 for(let j=0;j<5;j++)for(let k=0;k<4;k++)ball(o,j%2?'#ff8621':'#ffb532',.652+.462*j,1.304+.318*(k===3),k===3?-.42:-.753+.305*k,.163)
 for(let x of [-2,2])put(o,new T.PointLight('#ffb557',3.22,4),x,2.422,.832)
}
function ember(o){
 tube(o,wood,0,-.142,0,4.65,.292,4.65,48).scale.z=.57
 for(let r of [2.9,3.27,4.31])ring(o,metal,0,.023,0,r,.024,true).scale.y=.57
 for(let k of [-1,1]){
  let q=group(o,3.29*k,0,-.035);q.rotation.y=-k*.762
  shelf(q,0,2.11)
  potplant(o,k*3.341,.018,1.139,1.314)
 }
 for(let r of [2.69,2.841])path(o,metal,Array.from({length:31},(_,j)=>[r*cos(j*PI/30),4.011*sin(j*PI/30),-1.739]),.053)
 for(let j=-3;j<=3;j++){
  let x=j*.632,y=2.229+.696*cos(1.56*j)
  pendant(o,x,y,-1.352,j%2?'#fc5c39':'#ffb750',4.011*Math.sqrt(1-(x/2.841)**2))
  ball(o,j%2?'#cb4552':'#098887',x,.761,-1.257,.24,.55,.239)
  tube(o,metal,x,1.268,-1.257,.114,.332,.144)
 }
 put(o,new T.PointLight('#ff7746',5,5),0,2.527,-.126)
}
function buildSlice(s){
 if(casework){
  let keep=new Set(cache.values())
  casework.traverse(n=>{if(n.isMesh&&![unitCube,unitBall,rockShape].includes(n.geometry))n.geometry.dispose()
    if(n.material&&!keep.has(n.material)){if(n.material.map!==bloomMap)n.material.map?.dispose();n.material.dispose()}})
  doll.remove(casework)
 }
 casework=group(doll);facade=group(casework);roof=group(casework)
 let n=s.floors.length
 box(roof,teal,0,n*3.595,0,9.3,.381,4.9,.085)
 box(roof,metal,0,n*3.595-.19,0,9.28,.069,4.918)
 insiders=[];guests=[]
 for(let [i,type] of s.floors.entries()){
  let o=group(casework,0,i*3.595,0);floorSet(o,type,i,n,s.id)
  let action=designs[type][3],id=s.id*3+i
  let look=[7,24,17,10,13,5,11,6,22,15,9,0,1,12,16,8,20,27,25,4][id%20]
  function host(name,style,poseName,x,z,yaw=0,partner=false){if(privateTown)return;
   const h=person(o,style)
   insiders.push({name,h,action:poseName,base:poseName,i,loc:roomName(s,i),x,z,yaw,partner})
  }
  let name=residentNames[id]
  if(type==='home')host(name,[9,10,13,14][s.id%4],'sit',-.82,.35,.061)
  else if(type==='coffee'){
   host(name,look,'sip',-2.48,.723,1.144,true)
   host(['Bea','Gil','Io','Vic','Rin','Koa','Yue','Liv','Ava','Cass','Nova'][s.id],16,'chat',-.877,.913,-1.052,true)
  }else if(type==='dance'){
   host(name,s.id===4?0:16,'dance',-1.164,.556,.329)
   host(s.id===4?'Romy':'Aster',s.id===4?25:9,'dance',1.164,.584,-.336)
  }else if(s.id===8){
   host('Rio',18,'sip',-.887,.321,1.017,true)
   host('Clement',10,'chat',.887,.23,-1.023,true)
  }else if(type==='studio'){
   host(name,look,'chat',-.918,.716,1.125,true)
   host(s.id===4&&i===2?'Alba':({4:'Miles',6:'Mabel',7:'Louise'})[s.id],24,'chat',.946,.679,-1.21,true)
  }else host(name,look,action,type==='bake'?-1.867:-.891,1.151,.23)
 }
 for(let a of actors)if(privateTown?a.state?.room===s.id:[0,2,10].includes(a.id)){
  let h=person(casework,privateTown?a.look:a.h.a.i,undefined,privateTown?a.features:null);guests.push({h,a,name:a.name,i:0,loc:roomName(s,0)})
 }
}
function updateRooms(t,f,s){
 let n=s.floors.length
 // Open structures remain open. Only masonry buildings lift their street wall.
 facade.position.y=f*(3.595*n+3.51);roof.position.y=f*10
 facade.visible=roof.visible=false
 for(let [idx,c] of insiders.entries()){
  let answering=(Math.floor(t/3.72)+idx)%2===0
  c.action=c.partner?(c.base==='sip'?'sip':answering?'chat':'idle'):c.base
  let yaw=c.yaw+(c.action==='sit'?0:.079*sin(t*.72+c.i))
  pose(c.h,t,c.action,c.x,c.action==='sit'?.042:.064,c.z,yaw)
  if(c.partner&&c.base==='chat'&&c.action==='idle')c.action='listening'
  if(c.partner&&!answering&&c.action==='listening')c.h.head.rotation.x+=.11*sin(5*t)
 }
 for(let c of guests){
  let a=c.a.state,h=c.h;h.obj.visible=h.shadow.visible=a?.room===s.id
  if(!h.obj.visible)continue; c.action=a.action
  if(h.obj.visible)pose(h,t,c.action,s.id===0?1.361:1.179,s.id===0?.051:.071,s.id===0?1.371:1.459,s.id===0?-.114:-.322)
 }
}




