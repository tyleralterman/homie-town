// Recipes return grounded local poses. Props and performers use the same marks.
function festival(base,id,guests,deck,top){
 const set=group(base),marks=guests.map(([x,z,m,a])=>({x,z,m,a,y:.17})),ticks=[]
 const colors=['#ef6346','#0fa99f','#ffb431','#7c5dcc','#dd3863','#4ebae0']
 const ink='#243249',gold='#ffaa49',wood='#90402b',white='#fff3cb',light=hot('#ffcd67',1.84)
 const putMark=(i,x,z,m,a=0,y=.174)=>marks[i]={x,z,m,a,y}
 const at=(i,y=marks[i].y)=>{const m=marks[i];return groupRot(set,m.x,y,m.z,m.a)}
 function shade(p,r=.66){
  let q=geo(p,new T.CircleGeometry(r,24),new T.MeshBasicMaterial({color:'#2b163b',transparent:true,opacity:.23,depthWrite:false}),0,.012,0)
  q.rotation.x=-PI/2;q.scale.y=.69
 }
 function lamp(p,x,z,s=1){
  let b=group(p,x,0,z);b.scale.setScalar(s)
  tube(b,ink,0,.05,0,.25,.1)
  tube(b,light,0,.32,0,.185,.49,.227,8)
  tube(b,gold,0,.601,0,.266,.11,.091,8)
 }
 function drum(i){
  const p=at(i);p.translateZ(.475);shade(p,.421)
  tube(p,wood,0,.247,0,.257,.485,.186,12);tube(p,colors[i%6],0,.628,0,.188,.443,.355,12)
  for(let j=0;j<10;j++){let a=j*tau/10;line(p,gold,[.197*cos(a),.433,.197*sin(a)],[.35*cos(a+.24),.84,.35*sin(a+.24)],.014)}
  tube(p,white,0,.89,0,.372,.081)
 }
 function circle(n,r,act){
  for(let i=0;i<n;i++){
   let a=i*tau/n+PI
   putMark(i,sin(a)*r,cos(a)*r,act,a+PI)
  }
 }
 function crowd(begin=0){
  for(let i=begin;i<18;i++){
   let j=i-begin,x=(j%5-2)*2.72+.58*(Math.floor(j/5)%2),z=-7.5+Math.floor(j/5)*4.07+.51*sin(i*6.77)
   putMark(i,x,z,id==='film'?'film':id==='concert'?(i%3?'dance':'wave'):'audience',Math.atan2(-x,deck-z))
  }
 }
 function stool(p,x,z){
  tube(p,wood,x,.17,z,.073,.34)
  tube(p,gold,x,.348,z,.204,.066)
 }
 if(id==='picnic'){
 const mats=[[-5.261,-5.712,.22,'#cf5059'],[3.173,8.069,-.177,'#358488'],[-1.342,13.939,-.202,'#e6aa4f'],[5.959,-4.634,-.216,'#9d6387']]
 for(let [i,[x,z,a,c]] of mats.entries()){
  const q=groupRot(set,x,.166,z,a)
  box(q,c,0,0,0,3.176,.037,2.278,.028)
  for(let s of [-1,1])for(let k of [.902,1.013])box(q,white,0,.028,k*s,3.169,.012,.057)
  for(let j=0;j<12;j++)for(let s of [-1,1])box(q,white,s*1.63,.013,-1.056+j*.191,.112,.013,.046)
  tube(q,wood,1.217,.158,-.679,.243,.292,.284,12)
  ball(q,'#f65148',1.27,.335,-.686,.128);ball(q,gold,1.133,.367,-.681,.123)
 }
 }
 if(id==='film')crowd()
 if(id==='concert'||id==='poetry'){
  const solo=id==='poetry'
  crowd(solo?1:3)
  putMark(0,0,deck+1.31,solo?'recite':'sing',0,top+.034)
  if(!solo){
   putMark(1,-2.64,deck+.29,'keys',0,top+.034)
   putMark(2,2.64,deck+.29,'dance',0,top+.034)
  }else{
   const b=group(set,0,top,deck)
   for(let k of [-1,1]){
    for(let i=0;i<4;i++)lamp(b,k*(2+.52*i),.49+.26*cos(i),1+.53*sin(i+1))
   }
  }
 }
 if(id==='yoga'||id==='still'){
  for(let i=0;i<14;i++){
   let j=i-1,z= -4.29+4.138*Math.floor(j/4)
   if(!i)putMark(i,0,-8.9,id,0)
   else if(i===13)putMark(i,1.72,9.8,id,PI)
   else putMark(i,(j%4-1.5)*3.51,z,id,PI+.058*sin(i))
   const p=at(i,.21),c=colors[(i*5)%6]
   if(id==='yoga'){
    box(p,c,0,0,0,1.588,.058,2.998,.027)
    for(let s of [-1,1])for(let k of [1.19,1.31])box(p,white,0,.033,s*k,1.57,.008,.041)
   }else{
    tube(p,c,0,0,0,.862,.135,.827,24);ring(p,white,0,.073,0,.718,.018,true)
    lamp(p,.981,.35,.713)
   }
   marks[i].y=id==='yoga'?.246:.284
  }
  putMark(14,-4.71,12,'chat',1.4);putMark(15,-3.15,12,'sip',-1.4)
  putMark(16,4.44,12.06,'read');putMark(17,-.9,14.01,'picnic')
 }
 if(['drums','breath','jam'].includes(id)){
  const n=id==='jam'?16:13
  circle(n,id==='jam'?6.31:5.12,id==='jam'?'cheer':id)
  for(let i=0;i<n;i++){
   if(id==='drums')drum(i)
   if(id==='breath'){
    const p=at(i,.219)
    tube(p,colors[i%6],0,0,0,.84,.086,.77,24);marks[i].y=.27
   }
  }
  if(id==='jam'){
   // Give each dancer a distinct ray. The next dancer comes in before
   // the last one heads back. The floor never goes empty between solos.
   // Odd-numbered audience spots stay free for spectators. Order the
   // even spots so consecutive performers never use adjacent rays.
   const rays=[[],[0],[0,8],[0,6,12],[0,8,4,12],[0,6,12,2,10],
    [0,6,12,2,8,4],[0,6,12,2,8,14,4],[0,6,12,2,8,14,4,10]]
   ticks.push((time,count=2)=>{
    if(!privateTown){
     putMark(16,-1.25,.17,'dance',.84);putMark(17,1.25,.17,'dance',-.84)
     return
    }
    const phase=time/10,turn=Math.floor(phase),beat=phase-turn
    for(let j=0;j<count;j++){
     const angle=PI+tau*rays[count][j]/16
     const solo=j===turn%count,enter=j===(turn+1)%count,exit=j===(turn+count-1)%count
     let r=6.31
     if(count===1)r=0
     else if(solo)r=1.06*(1-curve(beat/.16)+curve((beat-.84)/.16))
     else if(exit&&beat<.5)r=1.06+5.25*curve(beat/.31)
     else if(enter&&beat>=.5)r=6.31-5.25*curve((beat-.69)/.31)
     const moving=r>1.16&&r<6.3
     const face=moving&&beat<.5?angle:angle+PI
     putMark(16+j,r*sin(angle),r*cos(angle),r<=1.16?'dance':moving?'walk':'cheer',r<=1.16?.46*sin(time*1.2+j):face)
     marks[16+j].dist=beat<.5?r:6.31-r
    }
   })
   ticks.at(-1)(0,2)
   for(let j=0;j<2;j++)ring(set,j?white:'#ec4b38',0,.207,0,4.72+j*.25,.052,true)
   const p=group(set,0,.21,-7.85)
   box(p,ink,0,.52,0,2.13,1.04,.64,.073)
   for(let s of [-1,1])ring(p,light,s*.571,.52,.336,.349,.049)
  }else{
   for(let i=13;i<18;i++)putMark(i,(i-15)*3,10+.6*cos(i),'audience',PI)
   const q=group(set,0,.21,0)
   for(let i=0;i<9;i++){
    const p=groupRot(q,0,0,0,tau*i/9)
    lamp(p,0,2.46,1.165)
    const petal=ball(p,i%2?'#ff8165':'#e84c60',0,.39,.905,.406,.182,1.01)
    ticks.push(t=>{petal.rotation.x=-.116-.194*(1+sin(t*.8))})
   }
   const core=ball(q,light,0,.838,0,.626)
   ticks.push(t=>core.scale.setScalar(.51+.147*sin(t*.8)))
  }
 }
 if(id==='practice'){
  for(let i=0;i<5;i++){
   const a=(i-2)*.655
   putMark(i,sin(a)*4.15,-cos(a)*4.15,['keys','sing','drums','sing','drums'][i],-a*.84)
   if(i===2||i===4)drum(i)
   const p=at(i)
   if(!i){
    box(p,ink,0,.96,.45,1.77,.15,.48)
    for(let s of [-1,1])line(p,ink,[s*.68,0,.45],[-s*.68,.89,.45],.05)
    for(let j=-8;j<=8;j++)box(p,white,.098*j,1.061,.39,.091,.05,.296)
   }else if(i%2){
    tube(p,ink,0,.783,.405,.035,1.566);ball(p,gold,0,1.598,.405,.098)
   }
  }
  for(let i=5;i<18;i++)putMark(i,((i-5)%5-2)*3+.44*sin(i),3+Math.floor((i-5)/5)*4.11,i%3?'audience':'dance',PI)
  for(let s of [-1,1]){
   const p=groupRot(set,s*5.96,.18,-4,-s*.343)
   box(p,ink,0,.944,0,1.23,1.87,.795,.042)
   for(let j=0;j<2;j++)ring(p,gold,0,.498+j*.87,.4,.336,.048)
  }
 }
 if(id==='lantern'){
  for(let i=0;i<18;i++){
   const p=group(set)
   tube(p,wood,.34,.743,.34,.032,2.53)
   line(p,wood,[.34,2,.34],[.951,2,.34],.032)
   const b=group(p,.79,1.974,.34)
   ball(b,hot(['#ff522b','#ffd271','#5cfff6','#ff9eb6'][i%4],1.68),0,-.46,0,.338,.41,.338)
   for(let y of [-.1,-.835])tube(b,ink,0,y,0,.164,.061)
   const m=putMark(i,0,0,'carry')
   ticks.push(t=>{
    const a=i*tau/18+t*.156
    m.x=6.17*sin(a);m.z=11.19*cos(a);m.a=Math.atan2(6.17*cos(a),-11.19*sin(a))
    m.dist=t*1.386-.194*sin(2*a)
    p.position.set(m.x,m.y,m.z);p.rotation.y=m.a;b.rotation.z=.16*sin(t*3.39+i)
   })
  }
 }
 if(['tea','books'].includes(id)){
  for(let i=0;i<6;i++){
   const x=(i%2?1:-1)*4.3,z=-6+Math.floor(i/2)*7.173
   const p=group(set,x,.209,z)
   shade(p,1.339)
   tube(p,wood,0,.422,0,.182,.844);tube(p,i%2?'#ebc786':'#cc7540',0,.856,0,1.034,.11)
   if(id==='tea'){
    ball(p,colors[i],0,1.179,0,.354,.283,.354);ball(p,gold,0,1.482,0,.123)
    line(p,colors[i],[.241,1.17,0],[.532,1.426,0],.111,.066)
    ring(p,colors[i],-.371,1.214,0,.166,.047)
    for(let k of [-1,1])tube(p,white,k*.61,1.017,.395,.083,.19,.12)
   }else for(let j=0;j<4;j++)box(p,colors[(i+j)%6],0,.996+j*.146,0,.74,.146,.561).rotation.y=sin(i+j)*.51
   for(let j=0;j<3;j++){
    const a=j*tau/3+.33*i
    putMark(i*3+j,x+sin(a)*1.51,z+cos(a)*1.51,id==='tea'?'sit':'read',a+PI,.219)
    if(id==='tea')stool(p,sin(a)*1.51,cos(a)*1.51)
   }
  }
 }
 if(['sketch','kites','stars','circus','flow'].includes(id)){
  for(let i=0;i<12;i++){
   const x=(i%4-1.5)*3.9,z=-6.43+Math.floor(i/4)*6.88+(i%2)*1.51
   putMark(i,x,z,id,id==='sketch'?-2.79:id==='stars'?-1.24:.218)
   const p=at(i,.211),col=colors[i%6]
   if(id==='sketch'){
    p.translateZ(.71)
    for(let s of [-1,1])line(p,wood,[.65*s,0,0],[.26*s,2.05,0],.053)
    line(p,wood,[0,0,.49],[0,1.77,0],.054)
    box(p,white,0,1.45,0,1.42,1.07,.06)
    box(p,col,0,1.45,.041,1.29,.958,.024)
    ball(p,light,.187,1.68,.077,.171,.171,.019)
    for(let k=0;k<3;k++)ball(p,k%2?ink:'#108b80',-.389+k*.389,1.18,.097,.25,.178+.091*sin(i+k),.024)
   }
   if(id==='stars'){
    p.translateZ(.77)
    for(let j=0;j<3;j++)line(p,gold,[.58*sin(j*tau/3),0,.58*cos(j*tau/3)],[0,1.676,0],.032)
    const s=group(p,0,1.878,0)
    s.rotation.x=.82
    tube(s,ink,0,.341,0,.131,1.694,.245)
    tube(s,col,0,1.086,0,.269,.188)
    tube(s,hot('#7bfaff',1.44),0,1.212,0,.234,.052)
   }
   if(id==='circus'){
    for(let j=0;j<3;j++){
     const b=ball(p,hot(colors[(i+j*2)%6],1.45),0,0,.42,.127)
     ticks.push(t=>{
      let f=(t*1.06+j/3)%1,r=(f*2)%1
      b.position.x=(f<.5?1:-1)*(.369-.738*r)
      b.position.y=1.176+4*r*(1-r)*1.7
     })
    }
   }
   if(id==='kites'){
    const k=group(p),w=.857
    for(let j=0;j<4;j++){
     let pt=[[0,1,0],[-w,0,0],[0,-1.44,0],[w,0,0]]
     const geoK=new T.BufferGeometry()
     geoK.setAttribute('position',new T.Float32BufferAttribute([0,0,.161,...pt[j],...pt[(j+1)%4]],3))
     geo(k,geoK,new T.MeshBasicMaterial({color:j%2?col:colors[(i+2)%6],side:T.DoubleSide}),0,0,0)
    }
    const wire=line(p,white,[0,0,0],[0,1,0],.014),tail=group(k,0,-1.44,0)
    for(let j=0;j<4;j++)box(tail,j%2?col:white,0,-.29*j,0,.209,.237,.044).rotation.z=.579
    const start=V(.291,1.524,.399)
    ticks.push(t=>{
     k.position.set(.83+sin(t*.87+i)*.721,5.55+.733*sin(.747*t+i),-1.593+.52*cos(i+t))
     k.rotation.z=.312*sin(t+i);tail.rotation.z=.49*cos(2*t+i)
     let delta=k.position.clone().sub(start)
     wire.position.copy(start).addScaledVector(delta,.5);wire.scale.y=delta.length();wire.quaternion.setFromUnitVectors(Y,delta.normalize())
    })
   }
   if(id==='flow'){
    const arc=geo(p,new T.TorusGeometry(1.1,.043,5,36,4.93),hot(col,1.56),0,1.34,.45)
    ticks.push(t=>{arc.rotation.set(.391*sin(t+i),.544*cos(t*2+i),t*2+i)})
   }
  }
  for(let i=12;i<18;i++)putMark(i,(i-14.5)*2.32,13.4+sin(i),i%2?'sip':'chat',i%2?-.99:1.147)
 }
 interlude(set,id,putMark,at,ticks,colors,light)
 return {set,marks,step(t,count){for(const fn of ticks)fn(t,count)}}
}


