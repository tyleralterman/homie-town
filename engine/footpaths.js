// Reuse the same spline knots as the baked paths. Spread a large cast
// between neighbourhoods instead of stacking everyone on Main Street.
const strolls=[
 ['the west walk',[[-34,17],[-34,28],[-31,34],[-29,48],[-20,52],[-10.91,51.37]]],
 ['Chapel Lane',[[-32,34],[-39,38],[-34,50],[-28,53],[-25,49]]],
 ['the library path',[[-24.1,10],[-27.3,15],[-28,23],[-26,28],[-20.3,33],[-17.69,40],[-14.3,49]]],
 ['the east walk',[[31.6,8.93],[36,13.4],[35,23.4],[29,31.28],[22,34.7],[20.36,42.77],[22.33,51.89]]],
 ['the conservatory path',[[23,53],[27,57],[33,54.2],[42,55],[49,47],[48,33],[43,25]]],
 ['the fairground road',[[-8.24,55.66],[-14,58.76],[-26.88,68.84],[-33.416,74.384],[-39.3,74.1]]],
 ['the orchard path',[[-27,68.91],[-34,59],[-45.5,56],[-46,49.7],[-41.1,38],[-34,32]]],
 ['the south lane',[[-19,71],[-21.6,76],[-17,83],[-9.5,87],[-2,83],[1.229,74],[.38,71.6],[-8,69]]],
 ['the landing',[[22.33,51.89],[20,57.987],[14.944,66.988],[14,75],[19,79],[26,78]]],
 ['Camp Lane',[[22.33,51.89],[25,59.1],[32.94,65.48],[36.13,72],[33,79],[30,79]]],
 ['the brook path',[[3.67,32],[5.76,38.76],[6.17,52],[8,57],[3.42,65.64],[.38,71.6]]]
].map(([name,points])=>[name,new T.CatmullRomCurve3(points.map(([u,d])=>{const [x,z]=xy(u,d);return V(x,0,z)}))])
function neighbourhoodWalk(n){
 if(n%6===0)return streetWalk(n/6)
 const j=n-1-Math.floor(n/6)
 const [name,curve]=strolls[j%strolls.length]
 const order=Math.floor(j/strolls.length)
 const side=order%2?-.29:.29
 const steps=[]
 for(let i=0;i<=32;i++){
  const f=.12+.76*i/32
  const p=curve.getPointAt(f),d=curve.getTangentAt(f)
  steps.push([p.x+side*d.z,p.z-side*d.x,i===32?2.67:0,n%2?'sip':'wave',name,side,null,.799])
 }
 const seq=steps.concat(steps.slice(1,-1).reverse())
 return routeFor(seq,(order*.382%1)*curve.getLength()*.974+n%4)
}


