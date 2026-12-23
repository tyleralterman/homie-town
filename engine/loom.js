import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'
const {sin,cos,PI,abs,min,max}=Math,tau=2*PI,V=(...a)=>new T.Vector3(...a),Y=V(0,1,0),$=id=>document.getElementById(id),mix=(a,b,t)=>a+(b-a)*t,clamp=v=>min(1,max(0,v)),curve=v=>clamp(v)**2*(3-2*clamp(v))
const root=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.01,260)
const canvas=$('art'),renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:false,alpha:false})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
const ink='#151329',gold='#f5ad38',milk='#fff1cf',white='#fffaf2'
let randseed=3
function random(){return ((randseed=Math.imul(randseed,1664525)+1013904223>>>0)/4294967296)}
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...x)=>put(p,new T.Group(),...x)
let cache=new Map()
function mat(c){
 if(c.isMaterial)return c
 if(!cache.has(c))cache.set(c,new T.MeshStandardMaterial({color:c,roughness:.73}))
 return cache.get(c)
}
function hot(c,f=2){let key=c+'*'+f;if(!cache.has(key))cache.set(key,new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(f)}));return cache.get(key)}
function geo(p,g,c,x,y,z){
 let m=put(p,new T.Mesh(g,mat(c)),x,y,z);m.castShadow=m.receiveShadow=!m.material.isMeshBasicMaterial&&!m.material.transparent;return m
}
const unitBall=new T.SphereGeometry(1,10,7),unitCube=new T.BoxGeometry(),rockShape=new T.DodecahedronGeometry(1,0)
function ball(p,c,x,y,z,a,b=a,d=a,rock=false){let s=geo(p,rock?rockShape:unitBall,c,x,y,z);s.scale.set(a,b,d);return s}
function box(p,c,x,y,z,w,h,d,r=0){let o=geo(p,r?new RoundedBoxGeometry(w,h,d,2,r):unitCube,c,x,y,z);if(!r)o.scale.set(w,h,d);return o}
function tube(p,c,x,y,z,r,h,t=r,n=24){return geo(p,new T.CylinderGeometry(t,r,h,n),c,x,y,z)}
function ring(p,c,x,y,z,r,t=.014,flat=false){let o=geo(p,new T.TorusGeometry(r,t,7,54),c,x,y,z);if(flat)o.rotation.x=PI/2;return o}
function line(p,c,a,b,r,t=r,n=10){let u=V(...a),v=V(...b),dir=v.clone().sub(u);let o=tube(p,c,...u.lerp(v,.5).toArray(),r,dir.length(),t,n);o.quaternion.setFromUnitVectors(Y,dir.normalize());return o}
function path(p,c,pts,r=.02){return geo(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),max(10,pts.length*4),r,6,false),c,0,0,0)}
function grad(stops){let cv=document.createElement('canvas');cv.width=4;cv.height=512;let ctx=cv.getContext('2d'),f=ctx.createLinearGradient(0,0,0,512);stops.forEach((s,i)=>f.addColorStop(i/(stops.length-1),s));ctx.fillStyle=f;ctx.fillRect(0,0,4,512);return texture(cv)}
function texture(cv){let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function textile(type,c,d,e){
 if(type=='Plain')return c
 let cv=document.createElement('canvas');cv.width=cv.height=512;let ctx=cv.getContext('2d')
 function rect(v,x,y,w,h){ctx.fillStyle=v;ctx.fillRect(x,y,w,h)}
 function dot(v,x,y,r){ctx.fillStyle=v;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
 rect(c,0,0,512,512)
 if(type=='Stripe')for(let x=0;x<512;x+=32)rect(d,x,0,13,512)
 if(type=='Check')for(let x=0;x<8;x++)for(let y=0;y<8;y++){if((x+y)%2)rect(d,x*64,y*64,64,64);rect(e,x*64,y*64,4,64)}
 if(type=='Bloom')for(let [x,y,r] of [[65,86,55],[320,220,75],[96,430,63],[485,490,65],[460,46,38],[238,5,29],[55,253,32]]){
  for(let i=0;i<6;i++)dot(d,x+r*cos(i*PI/3),y+r*sin(i*PI/3),r*.72);dot(e,x,y,r*.56);dot(c,x,y,r*.25)}
 if(type=='Wave')for(let x=0;x<512;x+=128)for(let y=0;y<512;y++){let u=x+32+23*sin(y/40.74)+12*cos(y/16.3);rect(d,u,y,47,1);rect(e,u+8,y,15,1)}
 if(type=='Sunset'||type=='LED'){let f=ctx.createLinearGradient(40,0,180,525);[c,d,e].forEach((a,i)=>f.addColorStop(i/2,a));rect(f,0,0,512,512)
 if(type=='LED'){rect(ink,0,0,512,512);for(let x=0;x<512;x+=22)for(let y=0;y<512;y+=27)dot(f,x,y,7)}}
 let map=texture(cv);return new T.MeshStandardMaterial({map,roughness:.54,emissiveMap:type=='LED'?map:null,emissive:type=='LED'?0xffffff:0,emissiveIntensity:2.6})
}
const looks=[
['Sorbet','Shirt','Stripe','Knot','Hoops','f32542 fff3e2 ff8eaa e62333'],
['Sun king','Suit','Plain','Crop','Brim','ffb20e 146068 30263e 58949b'],
['Afterglow','Coat','Sunset','Sweep','Shades','fa008c ffc100 2043d3 ff721d'],
['Orchid','Petal','Plain','Knots','Hoops','ff9dc8 ffe6d9 08a76c ffd56d'],
['Ink garden','Coat','Bloom','Bob','None','321e50 ff2077 9cbbea ff8b21'],
['Midnight','Dress','LED','Bob','None','ef15a4 448fff 12dcc3 14152b'],
['Clementine','Puffer','Plain','Crop','None','fc6108 ff9d17 ed4d0a ff9711'],
['Lagoon','Suit','Wave','Cloud','Hoops','007c88 26e7d0 007f89 121932'],
['Poppy','Dress','Bloom','Sweep','Wrap','00ac9a ff6b23 fb5333 ffc21a'],
['Borough','Tee','Check','Knots','Shades','1c2558 f8e5b8 c03e4f fcb72d'],
['Signal','Sweater','Wave','Braid','None','1c265f ff6b4a 97c7e4 5a62df'],
['Saffron','Coat','Plain','Cloud','Brim','fcbf05 84376e 222135 281f55'],
['Carnation','Suit','Bloom','Sweep','Shades','b20930 f59ba0 00704d ffeb8e'],
['Ballet','Dress','Stripe','Knot','Hoops','201b32 fff3db d2afe9 eb4641'],
['Conductor','Suit','Plain','Bare','Hoops','72183c 481635 8b2850 f0a843'],
['Kite','Puffer','Sunset','Bob','Cap','6942dc fa2752 402581 adff5e'],
['Marina','Jumpsuit','Wave','Braid','None','49d9e3 fa441f 4bdad5 fff3da'],
['Tide','Shirt','Check','Crop','Brim','ff7835 142244 164642 9eddb5'],
['Festival','Petal','Stripe','Cloud','None','ff4d29 fffdce 711dd5 ffc62b'],
['The poet','Coat','Plain','Bob','Shades','00875d ffeede e9b520 1d1631'],
['Kestrel','Suit','Plain','Crop','None','b01d6c 57bcdf b05a21 172d74'],
['Tulip','Sweater','Bloom','Bare','Hoops','e92952 ff9c14 6d24a7 fde4cb'],
['Malachite','Jumpsuit','Plain','Sweep','Wrap','107762 fdba33 095956 f97913'],
['Violet hour','Dress','Sunset','Knots','None','ef4b45 862396 2c2571 ff8d51'],
['Radio','Tee','Stripe','Knot','Cap','194ce1 ffe7cf df4a16 ffe078'],
['Polaris','Puffer','Plain','Braid','Shades','cff82e 3d08a9 203892 fd6abd'],
['Botanist','Coat','Check','Sweep','None','f9f3cf 343754 201d38 d92926'],
['Samba','Shirt','Wave','Cloud','Wrap','2248b8 f6ba28 0a958d fe455f'],
['Harbour','Suit','Stripe','Bare','Brim','243449 305476 28354c f9be2c'],
['Anemone','Petal','Sunset','Knot','Hoops','caaaff 7780fe 262370 ff4d75']]
const skins=['#9e5033','#512725','#f5ad7c','#744030','#df855c','#b96943'],hairs=['#24152a','#281420','#e0d4c4','#311927','#181528','#11172b','#a53822','#241624','#3d1932']
function recipe(i){let [name,cut,print,hair,detail,s]=looks[i];let [main,accent,bottom,trim]=s.split(' ').map(c=>'#'+c)
 return {i,cut,print,hair,detail,main,accent,bottom,trim,skin:skins[i%6],locks:hairs[i%9],height:[1,.99,1.08,1.025,.948,.96,1.062,1.023,.976,1.09][i%10],build:[1,1.06,.95,1,.957,1.038,1.145,1.14,.96,.89][i%10],pose:i%5,shape:'Taper',face:'Blank'}}
function avatar(p,a){
 let {cut,print,hair,detail,main,accent,bottom,trim,skin,locks}=a
 let legs=[],obj=group(p),upper=group(obj,0,.89,0),head=group(upper,0,.91,.008)
 const garment=textile(print,main,accent,trim),pants=cut=='Jumpsuit'?garment:bottom
 let suit=cut=='Suit',coat=cut=='Coat',dress=cut=='Dress'||cut=='Petal',puff=cut=='Puffer',short=cut=='Tee'||cut=='Petal',wide=cut=='Shirt'||cut=='Jumpsuit'
 obj.scale.set(a.height*a.build,a.height,a.height)
 for(let k of [-1,1]){
  let leg=group(obj,.109*k,.91,0);legs.push(leg);leg.rotation.z=k*(wide?.072:.045)
  tube(leg,dress?skin:pants,0,-.4,0,wide?.147:dress?.055:.087,.79,dress?.075:.119).scale.z=1.08
  tube(leg,trim,0,-.777,0,.069,.124,.071)
  box(leg,trim,0,-.85,.04,.161,.119,.293,.052)
  box(leg,ink,0,-.898,.04,.163,.031,.298,.014)
  if(!dress&&!wide)tube(leg,pants,0,-.755,0,.092,.05)
 }
 const body=(c,y,base,top,h,depth)=>{let o=tube(upper,c,0,y,0,base,h,top,32);o.scale.z=depth;return o}
 body(garment,.345,.208,.255,.574,.67)
 body(dress?garment:pants,.039,.217,.201,.157,.73)
 if(dress){
  if(!expressive)body(cut=='Petal'?bottom:garment,-.218,cut=='Petal'?.31:.444,.185,.78,.84)
  body(trim,.154,.21,.205,.058,.78)
 }
 if(puff)for(let j=0;j<4;j++)ball(upper,garment,0,.135+j*.138,0,.297,.129,.196)
 if(suit||coat){
  if(coat&&!expressive){let shell=geo(upper,new T.CylinderGeometry(.236,.408,1.12,38,1,true,.59,tau-1.18),garment,0,-.053,-.012);shell.scale.z=.83;shell.material.side=T.DoubleSide}
  let o=body(accent,.36,.105,.157,.52,.71);o.position.z=.076
  for(let k of [-1,1]){
   let lapel=box(upper,print=='Plain'?main:trim,.108*k,.41,.16,.077,.461,.026,.006)
   lapel.rotation.z=-k*.34
   box(upper,main,.16*k,.59,.14,.135,.102,.05,.01).rotation.z=-k*.61
  }
  if(suit){box(upper,trim,0,.42,.196,.052,.359,.018).rotation.z=-.065;box(upper,trim,0,.59,.202,.069,.068,.038).rotation.z=.72}
  for(let j=0;j<2;j++)ball(upper,gold,.042,.204-.074*j,.159,.016)
 }
 if(cut=='Petal')for(let k of [-1,1])for(let j=0;j<3;j++){
  let petal=ball(upper,j==1?accent:main,k*(.11+.074*j),.404+.084*j,.164-j*.061,.117,.282,.063);petal.rotation.z=-k*(.35+j*.13)
 }
 if(!dress&&!puff)body(trim,.11,.219,.219,.042,.79)
 let round=a.shape=='Round'
 tube(upper,skin,0,.693,-.018,round?.09:.075,.27,round?.09:.07)
 if(cut!='Petal')body(puff?main:cut=='Sweater'?accent:garment,.625,puff?.248:.14,puff?.225:.123,puff?.178:.075,.89)
 if(!round)sculpt(head,a)
 else ball(head,skin,0,0,0,.215,.258,.219)
 for(let k of [-1,1]){
  let ear=round?.207:a.shape=='Strong'?.194:a.shape=='Fine'?.168:.181
  ball(head,skin,ear*k,-.026,.001,.032,.053,.032)
  
  if(detail=='Hoops'||detail=='Wrap')ring(head,gold,(ear+.009)*k,-.099,.021,.044,.009)
  if(detail=='Shades'){
   box(head,trim,.1*k,.01,.208,.19,.12,.043,.022).rotation.z=k*.088
   box(head,ink,.1*k,.012,.227,.149,.082,.019,.01).rotation.z=k*.088
   box(head,trim,0,.02,.214,.08,.026,.022)
  }
 }
 if(hair!='Bare'){
  if(round){
   ball(head,locks,0,.113,-.035,.248,.202,.231)
   ball(head,locks,0,.025,-.099,.23,.245,.176)
  }else {hairline(head,a);if(a.tight)head.children.at(-1).scale.set(.97,.953,.97)}
  if(hair=='Bob'){tube(head,locks,0,.035,-.106,.283,.397,.213).scale.z=.65;ball(head,locks,-.092,.136,.139,.157,.098,.082).rotation.z=.23}
  if(hair=='Cloud')for(let i=0;i<18;i++)ball(head,locks,.218*sin(i*2.4),.122+.156*cos(i*2.4),-.096+.042*sin(i*4),.151,.149,.146)
  if(hair=='Knot'||hair=='Braid'){ball(head,locks,0,.304,-.093,.146,.154,.15);ring(head,gold,0,.25,-.084,.133,.012,true)}
  if(hair=='Knots')for(let k of [-1,1])ball(head,locks,k*.214,.21,-.055,.128)
  if(hair=='Sweep'||hair=='Crop')ball(head,locks,-.034,.183,.085,.226,hair=='Sweep'?.128:.082,.136).rotation.z=.24
  if(hair=='Braid')for(let i=0;i<8;i++)ball(upper,locks,.202+sin(i*2)*.025,.88-i*.088,.113+i*.014,.079-i*.004)
 }
 if(detail=='Brim'||detail=='Cap'){
  for(let o of head.children)if(o.position.y>.16 && o.position.z<.1)o.scale.multiplyScalar(.75)
  let hat=group(head,0,.222,0);hat.rotation.z=-.105
  if(detail=='Brim'){tube(hat,trim,0,.01,0,.404,.032);tube(hat,trim,0,.117,0,.235,.201,.193);tube(hat,main,0,.05,0,.239,.05,.231)}
  else{ball(hat,trim,0,.04,0,.253,.18,.26);ball(hat,trim,0,-.015,.214,.21,.019,.178)}
 }
 if(detail=='Wrap'){for(let k of [-1,1])ball(head,trim,k*.067,.209,.006,.231,.123,.273).rotation.z=k*.62;ball(head,accent,-.13,.302,.193,.096)}
 let arms=[]
 for(let k of [-1,1]){
  let shoulder=group(upper,.241*k,.548,0),elbow=group(shoulder,0,-.316,0),wrist=group(elbow,0,-.319,0)
  let rr=puff?.133:cut=='Sweater'?.11:short?.091:.086
  ball(shoulder,garment,0,0,0,rr*1.05)
  tube(shoulder,garment,0,-.158,0,rr*.97,.316,rr)
  ball(elbow,short?skin:garment,0,0,0,short?.057:rr*.97)
  tube(elbow,short?skin:garment,0,-.138,0,short?.046:rr*.77,.284,short?.057:rr*.95)
  if(puff)for(let part of [shoulder,elbow])for(let i of [0,1])ball(part,garment,0,-.08-i*.141,0,.14,.11,.14)
  if(!short)tube(elbow,cut=='Shirt'?garment:trim,0,-.266,0,rr*.82,.057)
  ball(wrist,skin,0,-.016,0,.053,.086,.058);ball(wrist,skin,-k*.041,-.011,.039,.023,.042,.022)
  arms.push({shoulder,elbow,wrist,k})
 }
 let h={obj,upper,head,arms,legs,a};if(expressive)couture(h,garment);sizeHead(h);return h
}


