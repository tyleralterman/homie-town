// Append a venue on a free plot 30–39. These plots are never assigned to homes.
// Build in a 3.2 m square. Return a tick function for an animated prop.
export const places = [
 {id:'star-hill', plot:33, name:'Star Hill', about:'A pocket observatory with a moving orrery.', action:'Spin the planets', activity:'wave',
  build({root,box,ball,tube,group}){
   tube(root,'#184c64',0,.75,0,1.36,1.5,1.33)
   ball(root,'#1c7673',0,1.47,0,1.4,1.34,1.4)
   for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9
    ball(root,'#ffeabc',Math.sin(a)*1.32,.94,Math.cos(a)*1.32,.15,.27,.15)
   }
   tube(root,'#e5a948',0,1.5,0,1.44,.14)
   box(root,'#663344',0,.51,1.32,.76,1.04,.1)
   const orbit=group(root,0,3,0)
   ball(orbit,'#ffc247',0,0,0,.36)
   box(orbit,'#ffd68a',0,0,0,2.55,.045,.05)
   ball(orbit,'#f69085',1.25,0,0,.21)
   ball(orbit,'#6bdfe4',-1.25,0,0,.29)
   return (time,active)=>{orbit.rotation.y=time*.6+(active?active*5:0)}
  }}
]
export function validatePlaces(items){
 const ids=new Set(), plots=new Set()
 for(const item of items){
  if(!/^[a-z][a-z0-9-]+$/.test(item.id)||ids.has(item.id)||plots.has(item.plot)||!Number.isInteger(item.plot)||item.plot<30||item.plot>39||!item.name||!item.action||typeof item.build!=='function')throw Error('Invalid venue or plot collision')
  ids.add(item.id);plots.add(item.plot)
 }
}
export const publicPlaces=places.map(({build,...metadata})=>metadata)
export const homePlot=n=>n<30?n:n+46
export const freePlots=Array.from({length:36},(_,i)=>40+i)
