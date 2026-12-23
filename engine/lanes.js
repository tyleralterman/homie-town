// Coordinates in valley metres. These lines are the shared survey for the
// landscape, navigation graph, zoning and future frontages.
function survey(){
 const paths=[],plots=[]
 const stops=[
 ['school',-63,-6,5],['garden',-69,75,6],['dream',-44,44,6],
 ['music',31,22,4.6],['stage',59,40,5.7],['circus',69,41,3.5],
 ['film',57,26,4.6],['studio',59,55,4.7],['technology',56,10,4.3],
 ['launch',70,10,4.1],['arcade',-71,27,4.1],['week',-78,15,3],
 ['coffee',102,33,4],['market',110,32,4]]
 function street(w,...keys){
  const v=keys.map(([x,z])=>new T.Vector3(x,0,z))
  const curve=new T.CatmullRomCurve3(v)
  const path=[]
  for(let i=0;i<v.length-1;i++){
   const n=Math.ceil(v[i].distanceTo(v[i+1])/1.3)
   for(let j=0;j<n;j++){const p=curve.getPoint((i+j/n)/(v.length-1));path.push([p.x,p.z])}
  }
  path.push(keys.at(-1));paths.push({w,path});return path
 }
 street(2.65,[-45,4.8],[-58,1],[-66,2],[-76,-1],[-85,5],[-86,17],[-82,26],[-74,33],[-62,32],[-51,35],[-39,38])
 street(1.37,[-58,1],[-57,11],[-63,17],[-62,32],[-58,42],[-60,51],[-53,57],[-45.5,56])
 street(1.25,[-76,-1],[-76,-9],[-68,-13],[-58,-11],[-55,-5],[-58,1])
 street(1.45,[-66,2],[-69,10],[-63,17],[-71,20],[-82,26])
 street(1.54,[-85,5],[-95,8],[-98,18],[-91,29],[-82,26])
 street(1.6,[-74,33],[-79,42],[-72,51],[-60,51])
 street(1.48,[-72,51],[-75,62],[-65,68],[-54,65],[-53,57])
 street(1.7,[-65,68],[-61,79],[-49,84],[-39.3,74.1])
 street(1.33,[-49,84],[-37,90],[-30.44,86.1])
 street(1.31,[-51,35],[-52,45],[-46,49.7])
 street(2.48,[45,4.8],[55,3],[65,6],[64,16],[57,19],[49,25],[48,33],[57,32],[66,31],[76,35],[85,41],[98,40],[106,38],[115,39],[121,43])
 street(1.36,[65,6],[72,0],[76,-8],[63,-12],[55,-7],[55,3])
 street(1.68,[64,16],[73,18],[77,26],[76,35],[73,47],[63,48],[55,46],[47.2,50.57])
 street(1.84,[63,48],[65,58],[57,62],[48.45,58.755])
 street(1.45,[65,58],[73,66],[65,76],[56,72],[48.45,58.755])
 street(1.5,[56,72],[60,86],[52,92],[38,91],[36.13,72])
 street(1.44,[29,31.28],[27,27],[23,23],[19,21],[16,29.11])
 street(1.35,[98,40],[93,31],[97,21],[105,20],[115,25],[115,39])
 street(1.15,[97,21],[95,13],[106,7],[117,12],[115,25],[106,27],[97,21])
 street(1.42,[98,40],[96,50],[102,58],[111,56],[115,48],[115,39])
 street(1.1,[106,38],[106,46],[111,56],[118,64],[107,70],[96,66],[102,58])
 street(1.34,[-76,-9],[-90,-13],[-101,-7],[-108,5],[-105,16],[-98,18])
 street(1.47,[-105,16],[-116,21],[-119,9],[-113,-5],[-101,-7])
 street(1.52,[-91,29],[-101,34],[-98,46],[-88,51],[-79,42])
 street(1.16,[-101,34],[-111,32],[-112,47],[-105,58],[-94,61],[-88,51])
 street(1.33,[-94,61],[-85,65],[-75,62])
 street(1.26,[-85,65],[-88,76],[-76,86],[-61,79])
 street(1.17,[73,47],[81,56],[73,66])
 street(1.3,[65,76],[77,79],[79,87],[68,92],[60,86])
 street(1.42,[117,12],[124,17],[126,32],[121,43],[126,52],[118,64])
 street(1.37,[-112,47],[-120,57],[-112,71],[-97,76],[-88,76])
 street(1.22,[-105,58],[-101,68],[-97,76],[-84,87],[-76,86])
 street(1.16,[-119,9],[-126,21],[-120,36],[-111,32])
 street(1.25,[96,66],[89,77],[101,88],[119,82],[118,64])
 const nearby=(u,d)=>{
  let best=Infinity,w=0
  for(const l of paths)for(const [x,z] of l.path){
   const dist=(u-x)**2+(d-z)**2
   if(dist<best){best=dist;w=l.w}
  }
  return {dist:Math.sqrt(best),w}
 }
 let spacing=4.84
 const hits=(u,d)=>stops.some(([_,x,z,r])=>Math.hypot(u-x,(d-z)*.78)<r+1.85)||plots.some(p=>Math.hypot(p.u-u,(p.d-d)*.74)<spacing)
 const add=(u,d,gate,face,zone)=>{
  if(hits(u,d))return
  plots.push({u,d,gate,face,zone,id:plots.length})
 }
 // Infill in gaps along existing paths. Preserve public lawns and views.
 for(const [u,d,x,z,k] of [
 [-29.9,21,-28,23,0],[-31,12,-33,7,0],[-40,11,-39,6,0],
 [-36,33,-39,38,2],[-35,44,-34,50,2],[-38,50,-34,50,2],[-30,55,-29,48,2],[-23,58,-20,52,2],[-17,58,-14,58.76,2],
 [-19,65,-19,71,7],[-24,75,-21.6,76,7],[-26,83,-30.44,86.1,7],[-19,87,-17,83,7],
 [22,29,22,34.7,5],[28,33,29,35.94,5],[35,28,36.83,33,5],[41,30,36.83,33,5],
 [23,39,20.36,42.77,5],[23,46,20.36,42.77,5],[29,59,27,57,5],[37,60,32.94,65.48,5],[42,61,42,55,5],
 [23,64,25,59.1,3],[40,68,40,71,3],[46,70,44,76,3],[16,82,19,79,3],[21,87,19,79,3],[30,90,30,79,3]
 ])add(u,d,[x,z],.16*Math.sin(u),k)
 add(-50,28.7,[-48,29],.1,6);add(-51,15,[-55,16],-.05,6)
 let state=2498
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const candidates=[]
 for(const l of paths)for(let i=1;i<l.path.length-1;i+=1){
  const [x,z]=l.path[i],a=l.path[i-1],b=l.path[i+1],theta=Math.atan2(b[1]-a[1],b[0]-a[0])
  for(let sign of [-1,1]){
   const delta=sign*(3.45+random()*1.54+l.w*.48)
   const u=x-delta*Math.sin(theta),d=z+delta*Math.cos(theta)
   if(d< -14||d>91||u>129||u< -124||u>79&&u<90)continue
   if(u<0&&(u> -53||d<0&&u> -58)||u>0&&u<53)continue
   if(u>0&&d>77&&u<56||Math.abs(d-4)<3&&Math.abs(u)<65)continue
   candidates.push({u,d,gate:[x,z],p:random()+(d<z?.35:0),face:Math.max(-.66,Math.min(.66,(x-u)*.18))})
  }
 }
 for(spacing of [4.84,4.22,3.83])for(const {u,d,gate,face} of candidates.sort((a,b)=>b.p-a.p)){
  if(hits(u,d)||u>50&&u<56&&d>72&&d<86)continue
  const near=nearby(u,d)
  if(near.dist<(spacing<4.84?1.8:2.38)+near.w/2)continue
  add(u,d,gate,face,u>89?9:u<0?d<33?0:d<58?2:4:d<5?1:d<29?8:d<62?5:3)
 }
 // Shift the eastern hamlet after allocation. Street ids and random seeds stay intact.
 const east=x=>x<=81?x:x+Math.min(10,(x-81)*1.25)-Math.max(0,x-112)*.18
 for(const {path} of paths)for(const pt of path)pt[0]=east(pt[0])
 for(const p of plots){p.u=east(p.u);p.gate[0]=east(p.gate[0])}
 for(const stop of stops)stop[1]=east(stop[1])
 return {paths,plots,stops}
}
