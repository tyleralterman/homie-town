function enact(c,a,t){
 const h=c.h,m=a.action,i=c.greenSlot,beat=t*4.712+i*.231
 const modes={film:'picnic',audience:'picnic',keys:'idle',sing:'chat',recite:'read',carry:'walk',cheer:'wave',float:'picnic'}
 pose(h,t,modes[m]||m,a.x,a.y,a.z,a.a,a.dist)
 if(m==='float')h.shadow.visible=false
 if(m==='still'||m==='breath'){
  breathe(h,t)
  if(m==='breath'){
   const f=.5+.5*sin(t*.8-.081*i)
   h.upper.rotation.x=.12-.21*f
   for(let j=0;j<2;j++)reachArm(h.arms[j],V((2*j-1)*(.18+.463*f),.136+.611*f,.285),V(j*2-1,-1,-.33))
  }
 }
 if(m==='yoga'){
  const b=t*.64-.105*i,open=.5+.5*Math.cos(b)
  h.upper.rotation.z=.34*sin(b);h.head.rotation.z=-.12*sin(b)
  for(let j=0;j<2;j++){
   const k=j*2-1,{shoulder,elbow}=h.arms[j]
   shoulder.rotation.set(-.12,0,k*(1.54+1.284*open))
   elbow.rotation.set(-.18,0,k*.174*open)
  }
 }
 if(m==='keys'||m==='drums'||m==='circus')for(let j=0;j<2;j++){
  const k=j*2-1,hit=sin(beat*2+j*PI)
  let target=m==='keys'?V(.2*k+.086*sin(4*t+j),.14+.037*hit,.398):m==='drums'?V(.168*k,.144+.18*(hit+1),.38):V(.344*k,.299+.11*hit,.418)
  reachArm(h.arms[j],target,V(k,-1,-.33))
  if(m==='drums')h.upper.rotation.set(.067+.045*cos(beat*2),hit*.102,0)
 }
 if(m==='carry'||m==='kites'||m==='sketch'){
  if(m==='kites')h.head.rotation.x=-.489
  reachArm(h.arms[1],m==='sketch'?V(.19+.105*sin(t*2),.563+.122*cos(t*2.3),.57):V(.31,.635,.376),V(1,-1,0))
 }
 if(m==='stars'){
  h.head.rotation.x=-.513
  for(let j=0;j<2;j++)reachArm(h.arms[j],V((2*j-1)*.133,.633,.501),V(j*2-1,-1,0))
 }
 if(m==='flow'){
  for(let j=0;j<2;j++){
   const k=j*2-1,s=h.arms[j].shoulder
   s.rotation.set(-1.33,0,k*(1.13+.86*sin(2*t+i+j)))
  }
  h.upper.rotation.z=.227*cos(2*t+i)
 }
}


