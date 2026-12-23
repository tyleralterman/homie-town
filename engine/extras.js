function postbot(which){
 let o=group(town),color=which?'#27b6a8':'#fa8032',caseCol='#fff4c6',steel='#14304a'
 for(let k of [-1,1]){
  let t=tube(o,steel,k*.295,.195,0,.192,.15);t.rotation.z=1.571
  let hub=tube(o,color,k*.381,.195,0,.111,.046);hub.rotation.z=1.571
  box(o,color,.449*k,.511,.016,.128,.297,.151,.056)
 }
 box(o,color,0,.489,0,.824,.528,.722,.173)
 box(o,caseCol,0,.775,0,.867,.337,.716,.125)
 box(o,steel,0,1.138,.076,.95,.562,.696,.242)
 box(o,caseCol,0,1.155,-.016,1.002,.587,.676,.241)
 for(let k of [-1,1])ball(o,hot('#51ffea',2),k*.158,1.146,.42,.042,.084,.043)
 line(o,steel,[.16,1.34,-.144],[.311,1.664,-.161],.028)
 ball(o,color,.31,1.67,-.159,.086)
 if(which)for(let k=0;k<2;k++)ball(o,'#53bc5b',.26+k*.177,1.76,-.153,.071,.178,.061).rotation.z=k?-1.03:.52
 box(o,steel,0,.589,.36,.358,.08,.039)
 o.rotation.y=.768
 return o
}
let tz='America/New_York'
const clock=new Intl.DateTimeFormat('en-US',{timeZone:tz,hour:'numeric',minute:'2-digit'}),fmt=date=>clock.format(date).toLowerCase()
function sky(date){
 let parts=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date)
 let o=Object.fromEntries(parts.map(p=>[p.type,+p.value]))
 let noon=new Date(Date.UTC(o.year,o.month-1,o.day,17))
 let s=SunCalc.getTimes(noon,40.7128,-74.006),d=+date,m=60000
 let keys=[[-Infinity,5],[+s.dawn-23*m,5],[+s.dawn,4],[+s.sunrise,3],[+s.sunrise+50*m,2],[+s.solarNoon-60*m,1],[+s.solarNoon+45*m,1],[+s.sunset-56*m,0],[+s.sunset,3],[+s.dusk,4],[+s.dusk+27*m,5],[Infinity,5]]
 let i=keys.findIndex(([t])=>d<t),[a,v]=keys[i-1],[b,w]=keys[i]
 let u=v===w?0:(d-a)/(b-a)
 return {s,v,w,u:u*u*(3-2*u)}
}
function creek(z){return 4.36+sin(z*.266-.023)*1.416+.144*z+max(0,z-6)*.17}
function stream(){
 let positions=new Float32Array(500*6)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3))
 let mat=new T.LineBasicMaterial({color:'#fff8bd',transparent:true,opacity:.69,depthWrite:false})
 let m=new T.LineSegments(g,mat);town.add(m);m.frustumCulled=false
 return t=>{
  for(let j=0;j<500;j++){
   let z=-21+(j*13.424+t*(.46+(j%13)*.035))%137,x=channel(z)+1.21*sin(j*389.8)+.057*sin(t+j),s=.19*abs(cos(j*31.17+t*1.1))
   let y=-.353+1.652*curve((-z-5)/5.66)+.413*curve((z-7.522)/4.4)-.671*curve((z-15)/9)
   positions.set([x-s,y,z,x+s,y,z+.043],j*6)
  }
  g.attributes.position.needsUpdate=true
 }
}
// A thin silhouette in the same mist as the viaduct. The portal masks the west end.
const trainCanvas=document.createElement('canvas');trainCanvas.width=1696;trainCanvas.height=62
const railTexture=texture(trainCanvas)
railTexture.generateMipmaps=false;railTexture.minFilter=T.LinearFilter;railTexture.anisotropy=1
function rail(t,night){
 const p=(t+6)%36,x=p<14?1610+740*(1-(1-p/14)**1.65):p<19?2350:2350+878*((p-19)/17)**1.52
 let d=trainCanvas.getContext('2d')
 d.clearRect(0,0,1696,62);d.save();d.translate(-1304,-264)
 d.beginPath();d.rect(1789,284,1220,42);d.clip();d.translate(x,318)
 d.globalAlpha=.76;d.fillStyle=night>.5?'#91a2b9':'#ece3cc'
 d.beginPath();d.moveTo(-101,0);d.quadraticCurveTo(-86,-14,-68,-14);d.lineTo(72,-14);d.quadraticCurveTo(88,-14,101,-2);d.lineTo(99,0);d.fill()
 for(let i=-1;i<=1;i++){d.beginPath();d.roundRect(55*i-26,-11,52,6,3);d.fillStyle=night>.5?'#ffd59b':'#656985';d.fill()}
 d.fillStyle='#fff8c2';d.fillRect(91,-5,5,2);d.restore();railTexture.needsUpdate=true
}


