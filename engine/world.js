// Pixels, focus bounds, people and street addresses come from the same scene.
const district=k=>atlas.plan.find(p=>p.key===k)
const locations=new Map()
const subnames={
 36:'Town Green',37:'Lawn stage',38:'East bench',39:'West bench',31:'Sun Court',32:'Lantern Grove',33:'Tidal Observatory',34:'Sun Steps',
 61:'Co-living',62:'College University',63:'AI accelerator',64:'Community design',65:'College Campus',
 70:'Butoh',71:'5Rhythms',72:'Contact improv',73:'Tango',74:'Gaga',
 80:'Chapel',81:'Consciousness observatory',82:'Magic',83:'Meditation',84:'Energy work',
 90:'Ferris wheel',91:'Carousel',92:'Card table',93:'Workshop',94:'Laboratory',95:'Boathouse'
}
const family=id=>id>=120&&id<132?0:id>=40&&id<49?id-40:id>=61&&id<=65?0:id>=70&&id<=74?5:id>=80&&id<=84?4:id>=90&&id<=92?7:id===95?3:id===93||id===94?8:null
function buildRegistry(){
 for(const s of shops){
  const id=s.id+1
  if(s.name==='Gallery')s.floors=['studio','study','studio']
  if(s.name==='Studio')s.floors=['studio','study','records']
  if(id>=12&&id<=15)s.floors=['home']
  if(id===16)s.floors=['home','study','green']
  if(id===10)s.floors=['study']
 }
 for(const [code,b] of Object.entries(atlas.targets)){
  const id=+code,k=family(id),area=district(k),shop=shops[id-1],parent=id>=40&&id<=48
  const street=id<=101?'Orchard Row':id<=104?'Bridge Lane':id<=107?'Copper Row':id<=109?'Chapel Lane':id<=112?'Camp Lane':id<=114?'Fair Lane':'Orchard End'
  let name=id>=120?(id-119)+' College Lane':id>=100?(id-99)+' '+street:id===95?'River · Boathouse':shop?.name||subnames[id]||area?.name
  if(!name)throw Error('No address for '+id)
  const bb=b.slice()
  if(parent)for(let [other,d] of Object.entries(atlas.targets))if(family(+other)===k){
   for(let i=0;i<4;i++)bb[i]=(i<2?min:max)(bb[i],d[i])
  }
  let [l,lo,r,hi]=bb
  let u=.5+(l+r)/123,v=.5-(lo+hi)/82,z=min(4.5,53/(r-l),29/(hi-lo))
  locations.set(id,{id,k,u,v,z,b:bb,name,shop,info:parent?area.info:k!=null?area.name:''})
 }
}
let picked=null,partyOn=false,showLabels=false,idPixels,iw,ih
const partyPeople=[]
function assignPeople(){
 Object.assign(words,{view:'Taking in the view',pray:'Praying',write:'Writing',meditate:'Meditating'})
 let home=0
 for(let a of atlas.population){
  let p=district(a.key),x=p.x+a.x*cos(p.yaw)+a.z*sin(p.yaw),z=p.z-a.x*sin(p.yaw)+a.z*cos(p.yaw)
  let c=standing(a.i,x,p.y+a.y+.014,z,p.yaw+a.yaw,a.m,p.name)
  c.offset=a.t;c.zone=a.key
  if(a.key===6&&home++>=2){c.invited=true;partyPeople.push(c)}
 }
}
function moveLocal(c,a,t){
 if(c.greenSlot!=null&&!a.visiting)return shows.poseGuest(c,a,t)
 const h=c.h,m=a.action,now=t+(c.offset||0)
 pose(h,now,({pray:'idle',write:'sit',meditate:'idle',teach:'chat'})[m]||m,a.x,a.y,a.z,a.a,a.dist)
 if(m==='view')h.head.rotation.set(.09+.048*sin(now*.8),.39*sin(now*.53),.046)
 if(m==='listening')h.head.rotation.x+=.083*sin(now*3.8)
 if(m==='meditate')breathe(h,now)
 if(m==='pray'||m==='write'){
  h.cup.visible=false;h.head.rotation.set(.406+.05*sin(now),0,0)
  h.upper.rotation.set(.087,0,0)
  for(let j=0;j<2;j++)reachArm(h.arms[j],m==='pray'?V(.057*(j*2-1),.51,.352):V(j?.118+.079*sin(now*3):-.29,.43,.461),V(j*2-1,-1,-.33))
 }
}
function showParty(){
 for(let c of partyPeople){
  const opt=[...$('find').options].find(o=>o.value===String(c.id))
  if(opt)opt.disabled=opt.hidden=!partyOn
 }
 $('barbecue').textContent=partyOn?'End party':'Throw a party'
}
async function loadIds(){
 const img=new Image();img.src=images.ids;await img.decode()
 const c=document.createElement('canvas');iw=c.width=img.width;ih=c.height=img.height
 const ctx=c.getContext('2d');ctx.drawImage(img,0,0)
 idPixels=ctx.getImageData(0,0,iw,ih).data
}
function readId(i,j){
 if(i<1||j<1||i>=iw-1||j>=ih-1)return 0
 let idx=4*(j*iw+i),n=idPixels[idx]
 if(!n||!locations.has(n))return 0
 // Anti-aliased fringe values can coincide with unrelated IDs.
 const b=locations.get(n).b,u=(i/iw-.5)*276.75,v=30.75-j/ih*102.5
 if(u<b[0]-.35||u>b[2]+.35||v<b[1]-.35||v>b[3]+.35)return 0
 return (idPixels[idx+4]===n||idPixels[idx-4]===n||idPixels[idx+4*iw]===n||idPixels[idx-4*iw]===n)?n:0
}
function address(u,v){
 const point=frontage(u,v);if(point)return point
 let x=Math.floor(((u-.5)/4.5+.5)*iw),y=Math.floor((v+.25)/2.5*ih)
 const wheel=locations.get(90)
 if((((u-wheel.u)*61.5)/4.13)**2+(((v-wheel.v)*41-.13)/3.54)**2<=1)return wheel
 let n=readId(x,y)
 if(n&&!(n>=40&&n<=48))return locations.get(n)
 // Open pavilions include the space between their uprights.
 for(const id of [9,11,32,34,92,95]){
  const q=locations.get(id),b=q.b
  if(n&&q.k!==family(n))continue
  if(((u-q.u)*61.5/((b[2]-b[0])*.32))**2+((v-q.v)*41/((b[3]-b[1])*.275))**2<1)return q
 }
 // Let little roofs and thin glass arches win over pavement at the edges.
 let d=Math.ceil(min(1.16*iw/276.75,(n?3.5:7)*iw/(canvas.clientWidth*view.z*2)))
 for(let r=1;r<=d;r+=2){
  for(let i=0;i<16;i++){
   let k=readId(x+Math.round(cos(i*PI/8)*r),y+Math.round(sin(i*PI/8)*r))
   if(k&&!(k>=40&&k<=48))return locations.get(k)
   if(!n)n=k
  }
 }
 if(n)return locations.get(n)
}
function leavePlace(){
 if(picked?.k!=null)window.onDistrictChange?.(-1)
 $('events').hidden=true; picked=null;$('barbecue').hidden=$('caption').hidden=$('hint').hidden=true;$('dest').value=''
}
function labels(on){
 showLabels=on;$('flags').hidden=!on;$('signs').setAttribute('aria-pressed',String(on))
}
function focusPlace(p){
 reset()
 picked=p
 if(p.visit)window.onDoor?.(p.visit)
 const green=p.id>=36&&p.id<=39
 $('events').hidden=!green
 if(green)shows.frame(p.id);else zoom(p.u,p.v+.032/p.z,p.z)
 $('land').textContent=p.name
 $('activities').textContent=p.info||''
 $('activities').hidden=!p.info
 $('interior').hidden=!p.shop
 $('caption').hidden=false
 $('barbecue').hidden=p.k!==6
 if(p.k!=null){$('dest').value=p.k;window.onDistrictChange?.(p.k)}
}
function navigate(u,z=1){reset();zoom(u,.5,z)}
function atlasView(){reset();labels(true)}
function signs(){
 if(!showLabels)return
 for(const el of $('flags').children){
  const p=locations.get(+el.dataset.id)
  let x=max(.112,min(.888,.5+(p.u-.5)*.5)),y=max(.041,min(.955,(20.5-p.b[1])/82+.022))
  if(innerWidth>760){
   if(p.k===2){x=.224;y=.594}
   if(p.k===5){x=.736;y=.661}
   if(p.k===1){x=.789;y=.232}
  }
  el.style.left=x*100+'%';el.style.top=y*100+'%'
 }
 $('flags').style.visibility=view.z<.515?'visible':'hidden'
}
function initializeMap(){
 if(window!==window.parent)document.documentElement.classList.add('embedded')
 buildRegistry();assignPeople();crossingWalks();ornaments.init();shows.init()
 window.visitDistrict=k=>{let p=locations.get(40+Number(k));if(p)focusPlace(p)}
 window.goHome=reset
 for(let k=0;k<atlas.plan.length;k++){
  let a=district(k),b=document.createElement('button')
  $('dest').add(new Option(a.name,k))
  b.textContent=k===6?'Home':a.name;b.dataset.id=k+40;b.onclick=()=>window.visitDistrict(k);$('flags').append(b)
 }
 $('dest').onchange=e=>e.target.value===''?reset():window.visitDistrict(e.target.value)
 $('signs').onclick=()=>showLabels?reset():atlasView()
 $('west').onclick=reset
 $('middle').onclick=()=>navigate(.521,.967);$('east').onclick=()=>focusPlace(locations.get(36))
 $('barbecue').onclick=()=>{partyOn=!partyOn;showParty();if(privateTown)shows.recast()}
 $('interior').onclick=()=>{if(picked?.shop)enter(picked.shop)}
 if(location.search.includes('audit'))window.auditTown={settle:()=>{view={...target};setCamera();if(room)slice();details()},locations,focusPlace,hit,readId,reverse,zoom,read:()=>({view,target,picked:picked?.id,room:room?.id,w:iw,h:ih,actors:actors.filter(a=>a.h.obj.visible).length})}
}
// A crossing has a cambered deck. Feet track the same curve as its planks.
function crossingWalks(){
 const crossings=[
  [7.3,51.044,22.33,51.89,'Town Green','the dance walk'],
  [3.42,65.64,14.944,66.988,'the fairground','the river walk'],
  [1.229,74,14,75,'the carousel','River']
 ]
 for(let [j,[u,v,r,s,west,east]] of crossings.entries()){
  const [x,z]=xy(u,v),[X,Z]=xy(r,s)
  const len=Math.hypot(X-x,Z-z),heading=Math.atan2(X-x,Z-z)
  const c=add([22,27,11][j],t=>{
   let dur=len/1.305,leg=dur+6.8,w=(t+leg*[.48,1.26,.31][j])%(2*leg),ahead=w<leg
   const m=w%leg,walk=m<dur,f=ahead?min(1,m/dur):max(0,1-m/dur)
   return {x:mix(x,X,f),y:.869+sin(f*PI)*.745,z:mix(z,Z,f),dist:m*1.305,action:walk?'walk':j===1?'sip':'wave',loc:walk?'to '+(ahead?east:west):ahead?east:west,a:walk?heading+(ahead?0:PI):ahead?-1.13:.93}
  })
  c.name=['Clover','Sami','Ember'][j]
 }
}


