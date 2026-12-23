const town=group(root),doll=group(root)
renderer.shadowMap.enabled=false
const hem=new T.HemisphereLight('#f1ebff','#ffbdaa',2.12)
root.add(hem)
const sun=put(root,new T.DirectionalLight('#ffe2ab',3.014),-3,5,3)
const rim=put(root,new T.DirectionalLight('#ffc065',2.19),2,3,-4)
const skyCam=new T.OrthographicCamera(-30.75,30.75,20.5,-20.5,.01,260)
skyCam.position.set(12,54,80);skyCam.lookAt(0,3.688,0);skyCam.translateZ(100);skyCam.updateMatrixWorld()
const images={"0":"/terrain/bg0.webp","1":"/terrain/bg1.webp","2":"/terrain/bg2.webp","3":"/terrain/bg3.webp","4":"/terrain/bg4.webp","5":"/terrain/bg5.webp","depth":"/terrain/depth.png","ids":"/terrain/ids.png"}
const uniforms={clock:{value:0},coef:{value:0},ambient:{value:0},detail:{value:0},mood:{value:0},crop:{value:new T.Vector3(0,0,1)},train:{value:railTexture},first:{value:null},second:{value:null},depth:{value:null}}
const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthTest:true,depthFunc:T.AlwaysDepth,vertexShader:`
 varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
`,fragmentShader:`
 uniform sampler2D first,second,depth,train;
 uniform float clock,coef,ambient,detail,mood;
 uniform vec3 crop;
 varying vec2 coord;
 void main(){
  vec2 uv=vec2(coord.x,1.-coord.y)/crop.z+crop.xy;
  vec2 tex=vec2(.5+(uv.x-.5)/4.5,.5-(uv.y-1.)/2.5);if(tex.y<0.||tex.y>1.){gl_FragDepth=1.;gl_FragColor=vec4(.048,.127,.154,1.);return;}
  vec3 a=texture2D(first,tex).rgb;
  vec3 b=texture2D(second,tex).rgb;
  vec3 c=mix(a,b,coef);
  float h=dot(c,vec3(.25,.62,.13));
  float cloud=sin(uv.x*18.2+uv.y*11.2+clock*.103+sin(uv.y*20.)*.46)+.48*sin(uv.x*27.-uv.y*23.+clock*.192);
  float sun=pow(max(.0,cos((uv.x-.287)*22.-uv.y*8.+.32*sin(clock*.2))),8.);
  float land=smoothstep(.165,.36,uv.y);
  c*=mix(vec3(1.),vec3(.914,.931,.976),land*smoothstep(-.12,1.13,cloud)*(1.-ambient));
  c+=vec3(.044,.028,.009)*sun*smoothstep(.0,.16,uv.y)*(1.-smoothstep(.25,.75,uv.y))*(1.-ambient);
  vec2 rail=(uv*vec2(3000.,2000.)-vec2(1304.,264.))/vec2(1696.,62.);
  if(rail.x>0.&&rail.x<1.&&rail.y>0.&&rail.y<1.){
   vec4 trainCol=texture2D(train,vec2(rail.x,1.-rail.y));
   c=mix(c,trainCol.rgb*vec3(1.-.16*ambient,1.-.11*ambient,1.),trainCol.a);
  }
  if(detail>.001){
   vec3 bg=texture2D(first,tex,3.8).rgb;
   c=mix(c,bg*.13+vec3(.015,.049,.103),detail);
  }
  vec2 dep=texture2D(depth,tex).rg;
  gl_FragDepth=detail>.02?.9999:clamp((75.+164.*(dep.x+dep.y/255.)+.033-.01)/259.99,0.,.9999);
  gl_FragColor=vec4(c,1.);
 }
`}))
screen.frustumCulled=false;screen.renderOrder=-10000;root.add(screen)
const loader=new T.TextureLoader()
let loaded={},momentId=0,darkness=.1
function getPlate(id){
 if(!loaded[id])loaded[id]=loader.loadAsync(weakDevice||renderer.capabilities.maxTextureSize<7020?images[id].replace('/terrain/','/small-'):images[id]).then(tex=>{
  if(id==='depth'){tex.minFilter=tex.magFilter=T.NearestFilter;tex.generateMipmaps=false}
  return tex
 })
 return loaded[id]
}
async function lighting(){
 let id=++momentId,now=new Date(),{s,v,w,u}=sky(now),p=+$('time').value
 if(p>=0){v=w=p;u=0}
 if(u===0)w=v
 let [a,b,d]=await Promise.all([getPlate(v),getPlate(w),getPlate('depth')])
 if(id!==momentId)return
 uniforms.depth.value=d;uniforms.first.value=a;uniforms.second.value=b;uniforms.coef.value=u
 let values=[.15,.02,.08,.36,.78,1]
 darkness=mix(values[v],values[w],u);uniforms.ambient.value=darkness
 $('clock').textContent=p<0?fmt(now)+' NYC':'Preview'
 $('clock').title='New York · Sunrise '+fmt(s.sunrise)+' · Sunset '+fmt(s.sunset)
}


