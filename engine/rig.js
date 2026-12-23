// A common metre scale, bendable knees, planted feet and palms that carry their props.
const scalePerson=.945
const hats={1:'beret',3:'petals',6:'beanie',9:'cap',12:'wrap',15:'visor',17:'cap',25:'beanie',28:'brim'}
function millinery(p,type,c,a){
 let g=group(p,0,.17,-.013)
 if(type==='beanie'){
  ball(g,c,0,.061,0,.253,.246,.243);tube(g,a,0,.014,0,.265,.083,.265)
  ball(g,a,0,.31,0,.084)
 }else if(type==='cap'||type==='visor'){
  if(type==='cap')ball(g,c,0,.078,0,.253,.167,.24)
  tube(g,c,0,.027,0,.262,.084,.254)
  ball(g,a,0,.005,.236,.233,.029,.206);ball(g,milk,0,.078,.235,.052,.048,.012)
  g.rotation.y=.24
 }else if(type==='beret'){
  ball(g,c,0,.082,0,.326,.114,.271)
  tube(g,a,0,.207,0,.032,.052);g.rotation.z=.25
 }else if(type==='wrap'){
  ball(g,c,0,.054,0,.273,.195,.269)
  for(let k of [-1,1])ball(g,a,k*.064,.062,.186,.065,.211,.071).rotation.z=k*.86
  ball(g,gold,0,.137,.261,.068)
 }else if(type==='brim'){
  tube(g,c,0,.071,0,.26,.227,.195);tube(g,c,0,0,0,.441,.037,.454)
  tube(g,a,0,.044,0,.259,.043,.253);g.rotation.z=-.15
 }else if(type==='petals'){
  ring(g,gold,0,.052,0,.238,.036,true)
  for(let i=-4;i<=4;i++){
   let f=group(g,0,0,-.059);f.rotation.z=i*.354
   ball(f,i%2?'#fd497f':'#ff9631',0,.318,0,.094,.213,.057)
   ball(f,gold,0,.496,0,.026)
   ball(f,'#185466',0,.257,.095,.056,.159,.029)
  }
  ball(g,gold,0,.092,.235,.101)
 }
}
function person(parent,id,hat=hats[id],features=null){
 let a={...recipe(id%30),height:1}
 if(!features&&!hat&&a.hair==='Cloud'){a.hair='Styled';a.coiled=true}if(features){hat=null;a.hair='Styled';a.locks=features.locks;a.skin=features.skin||a.skin;a.detail='None';a.personal=true;a.tight=features.style==='tight crop'}if(hat){a.hair='Crop';a.detail='None'}
 else if(['Cap','Brim','Wrap'].includes(a.detail))a.detail='None'
 if(features?.shirt)a.main=features.shirt;let rig=avatar(parent,a);if(features)finishHair(rig,a,features);else if(a.coiled)finishHair(rig,a,{style:'curls'})
 rig.obj.scale.set(a.build*scalePerson,scalePerson*1.04,scalePerson)
 if(hat)millinery(rig.head,hat,id===6?'#18b895':a.main,a.trim)
 let trouser=a.cut==='Dress'||a.cut==='Petal'?a.skin:a.bottom
 let wide=['Jumpsuit','Shirt'].includes(a.cut)
 rig.legs.forEach((leg,j)=>{
  leg.clear();leg.rotation.set(0,0,0);leg.position.y=.898
  let knee=group(leg,0,-.399,0),foot=group(knee,0,-.409,0),w=wide?.141:.091
  if(a.cut==='Dress'||a.cut==='Petal')w=.062
  tube(leg,trouser,0,-.2,0,w,.4,w*1.116,12)
  ball(knee,trouser,0,0,0,w*.99)
  tube(knee,trouser,0,-.191,0,wide?w*1.15:w*.765,.393,w,12)
  tube(knee,a.trim,0,-.359,0,w*.86,.076,w*.83,12)
  box(foot,a.trim,0,-.013,.058,.181,.121,.296,.04)
  box(foot,ink,0,-.072,.058,.182,.036,.3)
  leg.parts={knee,foot}
 })
 let cup=group(rig.arms[1].wrist,-.054,-.019,.057)
 tube(cup,milk,0,0,0,.082,.157,.11,14)
 tube(cup,'#592737',0,.079,0,.096,.012)
 ring(cup,milk,.103,0,0,.052,.015)
 tube(cup,a.main,0,-.013,0,.094,.048,.103)
 let book=group(rig.upper,0,.243,.446)
 for(let k of [-1,1]){
  let page=group(book,.158*k,0,0);page.rotation.y=.27*k
  box(page,'#cf2a46',0,0,0,.334,.406,.034)
  box(page,milk,0,.004,-.033,.296,.367,.032)
  for(let j=0;j<5;j++)box(page,'#624354',0,.121-j*.063,-.052,.212,.012,.012)
 }
 book.rotation.x=-.86
 let disc=group(rig.upper,0,.256,.465)
 for(let [r,c,z] of [[.334,ink,0],[.121,'#ff3376',.026],[.027,milk,.045]])ball(disc,c,0,0,z,r,r,.024)
 let shadow=geo(parent,new T.CircleGeometry(.43,22),new T.MeshBasicMaterial({color:'#160936',transparent:true,opacity:.32,depthWrite:false}),0,0,0);shadow.rotation.x=-PI/2;shadow.scale.y=.61
 let anchor=group(rig.obj,0,1.188,0)
 Object.assign(rig,{cup,book,disc,shadow,anchor})
 return rig
}
// Reach in torso-local space. The elbow follows a pole in the bend plane.
const lower=V(0,-1,0)
function reachArm(arm,goal,pole){
 let {shoulder:s,elbow:e}=arm
 let d=goal.clone().sub(s.position),len=Math.min(.634,Math.max(.007,d.length()));d.normalize()
 let v=pole.clone().addScaledVector(d,-pole.dot(d)).normalize()
 let along=(len*len+.316**2-.319**2)/(2*len)
 let elbow=d.clone().multiplyScalar(along).addScaledVector(v,Math.sqrt(max(0,.316**2-along**2)))
 let last=d.multiplyScalar(len).sub(elbow)
 s.quaternion.setFromUnitVectors(lower,elbow.normalize())
 e.quaternion.copy(s.quaternion).invert().multiply(new T.Quaternion().setFromUnitVectors(lower,last.normalize()))
}
function pose(h,time,mode,x,y,z,yaw,distance=0,strength=1){
 let {obj,upper,head,arms,legs,cup,book,disc,shadow}=h
 let moves=[upper,head,...arms.flatMap(a=>[a.shoulder,a.elbow])]
 if(h.lastMode!==mode){
  if(h.lastMode&&mode!=='sit'&&mode!=='picnic'&&h.lastMode!=='sit'&&h.lastMode!=='picnic'){
   h.transition={start:time,rotations:moves.map(n=>n.quaternion.clone()),oldX:head.position.x,angle:obj.rotation.y}
  }else h.transition=null
  h.lastMode=mode
 }
 let t=time+h.a.i*.91,step=distance*tau/1.26,walk=mode==='walk',dance=mode==='dance',sit=mode==='sit'||mode==='picnic',picnic=mode==='picnic'
 let hug=mode==='hug',wave=mode==='wave',sip=mode==='sip'||mode==='sit',read=mode==='read',listen=mode==='listen'
 let bow=mode==='bow',chat=mode==='chat',breath=sin(t*2.31),beat=sin(time*4.5)
 let drink=curve((sin(t*1.37)-.02)*1.57)
 let bob=walk?-.015-.056*(.5+.5*cos(step*2)):dance?-.039*(1+cos(time*9)):0
 let hip=sit?(picnic?-.726:-.414):bob
 obj.position.set(x,y+hip*obj.scale.y,z);obj.rotation.y=yaw+(dance?.69*beat:walk?.075*sin(step):.04*sin(t*1.2))
 shadow.position.set(x,y+.034,z);shadow.visible=obj.visible;shadow.scale.x=picnic?1.56:.93
 upper.position.y=.89+.009*breath
 upper.rotation.set(hug?.143*strength:bow?.118+.12*breath:sit?.096:walk?.047:.016*breath,walk?-.19*sin(step):dance?.49*beat:chat?.166*sin(t):0,dance?.184*beat:walk?.026*cos(step):.031*sin(t*.83))
 head.rotation.set(read?.479:bow?.27+.13*breath:sip?.19-drink*.24:chat?.095+.109*sin(5*t):.03*breath,.154*sin(t*1.31),dance?-.19*beat:.04*cos(t))
 for(let j=0;j<2;j++){
  let k=j*2-1,leg=legs[j],{knee,foot}=leg.parts
  leg.rotation.set(0,0,0);knee.rotation.set(0,0,0);foot.rotation.set(0,0,0)
  let f=(distance/1.26+j*.5)%1
  let reach=f<.5?.315-1.26*f:-.315+.63*curve((f-.5)*2)
  let lift=f<.5?0:.148*Math.pow(sin((f-.5)*tau),2)
  if(walk){
   let dx=reach/scalePerson,dy=.8078+bob-lift,q=Math.min(.807,Math.hypot(dx,dy))
   let bend=Math.acos(clamp(q/.808))*2
   leg.rotation.x=-Math.atan2(dx,dy)-.5*bend;knee.rotation.x=bend
  }else{
   leg.rotation.x=sit?(picnic?-1.69:-1.568):dance?-.27-.22*k*beat:-.077
   knee.rotation.x=sit?(picnic?.414:1.568):dance?.418+.21*k*beat:.153
  }
  leg.rotation.z=k*(picnic?.329:dance?.206+.143*beat*k:walk?.022:.068)
  foot.rotation.x=-leg.rotation.x-knee.rotation.x
  let {shoulder:s,elbow:e}=arms[j]
  s.rotation.set(walk?cos(f*tau)*.438:.064*breath,0,k*.11,'ZXY')
  e.rotation.set(walk?-.41:-.185,0,0)
  if(dance){s.rotation.set(-.575+.324*k*beat,0,k*(1.34+.88*sin(4.5*time+k*1.16)));e.rotation.set(-.61,0,k*.48)}
  if(sit){s.rotation.x=-.54;s.rotation.z=k*.242;e.rotation.x=-.94}
  if(read||listen)reachArm(arms[j],read?V(.346*k,.227,.401):V(.365*k,.25,.458),V(k,-.7,-.3))
  if(chat||wave){
   if(j===1){s.rotation.set(-.51,0,wave?1.53:.46+.216*breath);e.rotation.set(-1.1,0,wave?1.37+.49*sin(t*7):.23*sin(t*3))}
   else {s.rotation.x=-.092;e.rotation.x=-.469}
  }
  if(hug){
   head.position.x=.123;head.rotation.set(.21,.218,.18)
   reachArm(arms[j],V(.139*k,.526+.14*k,.529),V(k,-.191,.081))
  }else head.position.x=0
  if(bow){s.rotation.set(-.17,0,.053*k);e.rotation.set(-1.32,0,-.693*k)}
  if(j&&sip){
   let pos=V(.22-.207*drink,.389+.361*drink,.427-.124*drink)
   reachArm(arms[j],pos.clone().add(V(.144,-.025,.019)),V(.44,-1,.066))
   let inv=s.quaternion.clone().multiply(e.quaternion).invert()
   cup.position.copy(V(-.144,.025,-.019).applyQuaternion(inv))
   cup.quaternion.copy(inv).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),-drink*.514))
  }
 }
 if(dance)breakStep(h,time,y,yaw)
 if(h.transition){
  let blend=curve((time-h.transition.start)/.46)
  moves.forEach((node,j)=>{if(j<2||!(read||listen||sip))node.quaternion.slerp(h.transition.rotations[j],1-blend)})
  head.position.x=mix(h.transition.oldX,head.position.x,blend)
  let d=obj.rotation.y-h.transition.angle
  obj.rotation.y=h.transition.angle+blend*Math.atan2(sin(d),cos(d))
  if(blend>=1)h.transition=null
 }
 cup.visible=sip;book.visible=read;disc.visible=listen
}





// One sixteen-count phrase. Wrists in torso space, feet in the floor plane.
// Hold, release, then hit the accent. The offbeat is deliberately late.
const hits=[
 [0,[-.54,.12,.19],[.22,.48,.36]],
 [.65,[-.72,.64,.19],[.05,.62,.31]],
 [1,[-.65,.99,.09],[.02,.31,.31]],
 [1.55,[-.21,.62,.32],[.34,.14,.26]],
 [2,[-.01,.38,.32],[.76,.54,.11]],
 [2.5,[-.23,.7,.36],[.65,.21,.2]],
 [3,[-.43,.64,.36],[.31,.63,.381]],
 [3.45,[-.44,.33,.33],[.03,.64,.341]],
 [3.77,[-.02,.31,.363],[.43,.72,.32]],
 [4,[-.68,.55,.07],[.62,.51,.06]],
 [4.7,[-.56,.09,.21],[.14,.341,.37]],
 [5,[-.265,.21,.29],[.52,1.05,.1]],
 [5.6,[-.45,.46,.42],[.18,.75,.33]],
 [6,[-.71,.986,.14],[.328,.12,.32]],
 [6.66,[-.12,.66,.356],[.63,.47,.34]],
 [7,[-.54,.73,.38],[.41,.86,.41]],
 [7.45,[-.48,.82,.25],[.31,.68,.32]],
 [8,[-.63,.16,.14],[.71,.84,.18]],
 [8.7,[-.57,.39,.28],[.06,.74,.34]],
 [9,[-.19,.68,.463],[.78,.44,.05]],
 [9.6,[-.06,.27,.359],[.34,.72,.453]],
 [10,[-.13,.64,.37],[.43,.17,.29]],
 [10.6,[-.41,.24,.361],[.25,.76,.338]],
 [11,[-.72,.15,.09],[.5,.95,.3]],
 [11.7,[-.64,.12,.29],[.43,.63,.3]],
 [12,[-.26,.41,.36],[.17,.49,.38]],
 [12.55,[-.42,.86,.29],[.32,.8,.29]],
 [13,[-.77,.62,.14],[.76,.53,.12]],
 [14,[-.57,.06,.11],[.57,.08,.14]],
 [14.63,[-.12,.45,.37],[.34,.27,.35]],
 [15,[-.09,.34,.36],[.43,1.1,.13]],
 [15.62,[-.28,.45,.39],[.44,1.05,.14]]
]
hits.push([16,...hits[0].slice(1)])
// Beat, transfer of weight, crouch, left and right placements, torso twist, lean.
const steps=[
 [0,-.1,.14,-.32,0,.26,.04,-.34,.14],
 [1,.13,.085,-.14,.18,.26,.04,.34,-.13],
 [2,-.12,.124,-.14,.18,.43,-.11,-.28,.15],
 [3,.15,.116,-.1,-.12,.43,-.11,.22,.05],
 [4,0,.178,-.39,-.02,.43,-.11,0,0],
 [5,-.17,.11,-.39,-.02,.007,.3,-.36,.19],
 [6,.04,.097,-.27,-.276,.007,.3,.24,-.15],
 [7,.07,.087,-.27,-.276,.34,0,.21,-.06],
 [8,-.07,.298,-.48,.17,.34,0,-.36,.46],
 [9,.137,.17,-.04,.04,.34,0,.61,-.2],
 [10,-.04,.098,-.04,.04,.25,-.27,-.44,.131],
 [11,.03,.16,-.36,.03,.25,-.27,.4,-.171],
 [12,-.16,.212,-.36,.03,.32,.21,0,.32],
 [13,0,.139,-.32,0,.32,.21,0,-.12],
 [14,.024,.176,-.32,0,.32,0,-.1,0],
 [15,-.18,.145,-.32,0,.17,.25,.19,.25],
 [16,-.1,.14,-.32,0,.26,.04,-.34,.14]
]
function breakStep(h,t,y,yaw){
 const mirrored=h.a.i%2===0?1:-1,b=((t*1.875+(mirrored<0?.37:0))%16+16)%16
 const i=Math.floor(b),f=b-i,u=curve((f-.14)/.82),val=j=>mix(steps[i][j],steps[i+1][j],u)
 const r=hits.findIndex(row=>row[0]>b),a=hits[r-1],c=hits[r],phase=curve(((b-a[0])/(c[0]-a[0])-.19)/.76)
 const down=val(2)+.053*(.5+.5*cos(tau*b)),shift=mirrored*val(1),spin=PI*2*curve((b-12.11)/1.61)*mirrored
 const {obj,legs,arms,head,upper}=h
 obj.rotation.y=yaw+spin;obj.position.y=y-down*obj.scale.y;obj.translateX(shift*obj.scale.x)
 const pop=.102*Math.max(0,cos(tau*b+.52))**5
 upper.rotation.set(.034+.94*(down-.11)-pop,mirrored*val(7),mirrored*val(8),'YXZ')
 head.rotation.set(-.4*upper.rotation.x+.07*sin(tau*b),-.51*upper.rotation.y,-.53*upper.rotation.z)
 for(let j=0;j<2;j++){
  const k=j*2-1,side=mirrored*k<0?1:2,m=1+2*side,leg=legs[j],{knee,foot}=leg.parts
  let hand=V(...a[side]).lerp(V(...c[side]),phase);hand.x*=mirrored
  reachArm(arms[j],hand,V(k*.87,-.67,-.52))
  let moving=steps[i][m]!==steps[i+1][m]||steps[i][m+1]!==steps[i+1][m+1]
  let lift=moving?(i===4||i===14?.32:i===8?.22:.115)*sin(PI*u):0
  let d=V(val(m)*mirrored-shift-leg.position.x,down+lift-.808,val(m+1))
  let len=min(.8079,d.length());d.normalize()
  let n=V(k*.29,0,1);n.addScaledVector(d,-n.dot(d)).normalize()
  let mid=(len*len+.399**2-.409**2)/(2*len)
  let dir=d.clone().multiplyScalar(mid).addScaledVector(n,Math.sqrt(max(0,.399**2-mid**2)))
  let shin=d.multiplyScalar(len).sub(dir)
  leg.quaternion.setFromUnitVectors(lower,dir.normalize())
  let lowerQ=new T.Quaternion().setFromUnitVectors(lower,shin.normalize())
  knee.quaternion.copy(leg.quaternion).invert().multiply(lowerQ)
  foot.quaternion.copy(lowerQ).invert().multiply(new T.Quaternion().setFromEuler(new T.Euler(-lift*.89,k*.19+k*.32*sin(b*PI),0)))
 }
}


