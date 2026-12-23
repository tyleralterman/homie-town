'use strict'
const $=id=>document.getElementById(id),main=$('screen'),topBar=$('top'),dialog=$('panel'),world=$('live'),art=$('art')
let data,me,people,route='',sound=localStorage.htSound!=='off',ctx,timer,pending=false,studio
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const attr=(a,b)=>a===b?' selected':''
const btn=(key,title,c='',id='')=>'<button type="button" class="'+c+'" data-act="'+key+'" data-id="'+esc(id)+'">'+title+'</button>'
const submit=t=>'<button class="primary">'+t+'</button>'
const header=(name,actions='')=>'<div class="between"><h2>'+name+'</h2>'+actions+'</div>'
const input=(name,label,v='',max=120,attrs='')=>'<label>'+label+'<input name="'+name+'" maxlength="'+max+'" value="'+esc(v)+'" '+attrs+'></label>'
const area=(name,label,v,max=300)=>'<label>'+label+'<textarea name="'+name+'" maxlength="'+max+'">'+esc(v)+'</textarea></label>'
const check=(name,t,on)=>'<label class="check"><input name="'+name+'" type="checkbox" '+(on?'checked':'')+'>'+t+'</label>'
const select=(name,label,list,v)=>'<label>'+label+'<select name="'+name+'">'+list.map(a=>{const [k,t]=Array.isArray(a)?a:[a,a];return '<option value="'+esc(k)+'"'+attr(k,v)+'>'+esc(t)+'</option>'}).join('')+'</select></label>'
const by=id=>people.find(p=>p.id===id),other=()=>people.filter(p=>p!==me)
const face=p=>p.photo?'<img class="face" alt="" src="'+esc(p.photo)+'">':'<span class="face" style="background:'+({Meadow:'#f6d391',Sunset:'#f8b397',Night:'#a7cfdf',Lilac:'#ddc1ef'}[p.theme]||'#ffdaa4')+'">'+esc(p.name.slice(0,1).toUpperCase())+'</span>'
const tags=p=>'<div class="row">'+p.tags.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>'
const common=(p,q=me)=>p.tags.filter(t=>q.tags.some(x=>x.toLowerCase()===t.toLowerCase()))
function suggest(p=me){
 return people.filter(q=>q!==p&&q!==me).map(q=>[q,common(q,p)]).filter(a=>a[1].length).sort((a,b)=>b[1].length-a[1].length).slice(0,3)
}
const row=(p,why='',act='profile')=>btn(act,face(p)+'<span class="grow">'+esc(p.name)+'<small>'+esc(why||p.tags.slice(0,3).join(' · ')||p.house)+'</small></span>↗','person',p.id)
const groupMatches=p=>suggest(p).map(([q,topics])=>row(q,topics.join(' · '))).join('')
function ring(win=false){
 if(!sound)return
 try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()
 for(const [i,f] of (win?[523,659,784,1047]:[480]).entries()){
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.06
  o.frequency.value=f;o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(.032,t);g.gain.exponentialRampToValueAtTime(.0001,t+(win?.26:.09));o.start(t);o.stop(t+.27)
 }}catch{}
}
function toast(text,win=false){
 clearTimeout(timer);$('notice').textContent=text;timer=setTimeout(()=>$('notice').textContent='',3300)
 if(!win)return
 ring(true);if(reduced.matches)return
 for(let i=0;i<24;i++){
  const el=document.createElement('i');el.className='spark';el.textContent=i%2?'✦':'✿';el.style.cssText='left:50%;bottom:110px;color:'+['#d27645','#f0ae32','#2f9585'][i%3]
  document.body.append(el)
  el.animate([{opacity:1},{opacity:0,transform:'translate('+(Math.random()-.5)*360+'px,'+(-70-Math.random()*220)+'px) rotate(100deg)'}],{duration:700+i*18,easing:'ease-out'}).onfinish=()=>el.remove()
 }
}
function error(e){
 const box=(dialog.open?dialog:main).querySelector('.error')
 if(box){box.textContent=e.message;box.scrollIntoView({block:'nearest'})}else toast(e.message)
}
async function api(b){
 const res=await fetch('/api',b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{})
 const v=await res.json()
 if(!b&&me&&!v.me){location.reload();return}
 if(v.error)throw Error(v.error)
 if(b?.op==='code')return
 data=v;people=v.people||[];me=by(v.me)
}
const errors='<div class="error" role="alert"></div>'
function form(content,action){
 return '<form class="stack" data-form="'+action+'">'+content+errors+'</form>'
}
function show(title,body){
 park();dialog.innerHTML='<div class="stack">'+header(title,btn('close','×','close'))+body+'</div>'
 dialog.querySelector('.close').setAttribute('aria-label','Close')
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
 if(!dialog.querySelector('.error'))dialog.insertAdjacentHTML('beforeend',errors)
}
function park(){if(art.parentNode!==document.body){art.hidden=true;document.body.append(art)}}
dialog.onclose=()=>{if(!dialog.open&&dialog.contains(art))park()}
const logo='<div class="brand"><i>✴</i>Homie Town</div>'
let phone='',step=0,draft,angle=0,photo
function login(code=false){
 const demo=data.demo
 main.innerHTML='<div class="login"><div class="panel stack">'+logo+
 (code?'<h1>Check your phone</h1><p>'+(demo?'Demo code <b>123456</b>':'If your number is on the list, you’ll get a six-digit code.')+'</p>'+form(input('code','Code for '+esc(phone),'',6,'inputmode="numeric" autocomplete="one-time-code" required pattern="[0-9]{6}"')+submit('Enter town')+btn('phone','Change number','ghost')+btn('resend','Send again','ghost'),'login'):
 '<h1>Welcome home</h1><p>Sign in with the number your friend has on the town list.</p>'+
 (demo?'<div class="demo"><b>Local demo · No texts sent</b><br>Explore with fictional residents.</div>':'')+
 form(input('phone','Mobile number',demo?'+12025550100':phone,24,'type="tel" autocomplete="tel" required placeholder="+1 202 555 0100"')+submit('Get a code')+'<small>We’ll text one sign-in code. Other texts are optional. Message and data rates may apply.</small>','code')+
 (demo?'<details><summary>Try a different resident</summary><div class="row">'+['Juniper','Pip','Marigold','Otter','Kit'].map((n,i)=>btn('demo',n,'',String(i+1))).join('')+'</div></details>':''))+'</div></div>'
 if(code){
  const e=document.querySelector('[name=code]');e.focus()
  e.oninput=()=>{if(/^\d{6}$/.test(e.value))e.form.requestSubmit()}
 }
}
const topics=['Art','Music','Tea','Walking','Meditation','Writing','Dance','Games','Gardening','Cooking','Film','Design']
function tagEditor(){
 const all=[...new Set([...draft.tags,...topics])]
 return '<div class="row">'+all.map(t=>'<button type="button" class="chip" aria-pressed="'+draft.tags.includes(t)+'" data-act="tag" data-id="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div>'+input('more','Other interests','',180,'placeholder="Pottery, cycling…"')+'<small>Separate with commas. Choose up to 12.</small>'
}
function readTags(f){
 draft.tags=[...new Set([...draft.tags,...f.more.split(',').map(a=>a.trim()).filter(Boolean)])]
 if(draft.tags.length>12)throw Error('Choose up to 12 interests.')
}
function onboarding(){
 park()
 const stages=['What should we call you?','What do you enjoy?','Make yourself at home']
 const body=step===0?input('name','Display name',draft.name,48,'autocomplete="nickname" required')+'<small>Only people on the town list can see your profile.</small>':step===1?'<p>Pick a couple to find people with something in common.</p>'+tagEditor():preview()+'<div class="row">'+btn('shuffle','✦ Surprise me')+btn('onHouse','Switch avatar / house','ghost')+'</div><small>You can change every detail later.</small>'
 main.innerHTML='<div class="login"><section class="panel stack">'+logo+'<div class="progress">'+stages.map((_,i)=>'<i class="'+(step>=i?'on':'')+'"></i>').join('')+'</div><h1>'+stages[step]+'</h1>'+form(body+submit(step===2?'Get my keys ✦':'Continue')+(step?'<div class="between">'+btn('previous','Back','ghost')+btn('finish','Skip to town','ghost')+'</div>':btn('logout','Sign out','ghost')),'onboard')+'</section></div>'
 if(step===2)renderStudio()
}
function preview(){return '<div class="studio" id="studio">'+btn('rotate','↻ Turn')+'</div>'}
let editMode='avatar',editor,applied=''
async function renderStudio(){
 const host=$('studio')
 if(!host)return
 if(!studio)studio=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='/studio.js';script.onload=resolve;script.onerror=reject;document.head.append(script)
 })
 host.prepend(art);art.hidden=false
 await studio
 if(host.isConnected)window.previewStyle(draft.style,editMode,angle)
}
function shuffle(){
 const s=draft.style,r=a=>a[Math.floor(Math.random()*a.length)]
 const color=()=>r(['#287671','#e49242','#c44f68','#36628a','#884964','#616332'])
 if(editMode==='avatar')Object.assign(s,{look:Math.floor(Math.random()*30),style:r(['bob','short','curls','long','ringlets']),shirt:color()})
 else Object.assign(s,{paint:color(),roof:color(),shape:r(['shop','dome','tower','cottage'])})
 renderStudio()
}
const dreamTitle='What dreams are you trying to achieve right now?'
const hint='Think love, friends, work, collaborations, fun, God, mysticism, spirituality, what’s blocking you, or anything else.'
function edit(key){
 editor=key;draft=structuredClone(me);photo=undefined;applied=''
 const p=draft,s=p.style
 const slot=(kind,label,k)=>select(k,label,[['','None'],...data.pieces.filter(a=>a.slot===kind).map(a=>[a.id,a.name])],s[k])
 const color=(k,label)=>input(k,label,s[k],7,'type="color"')
 let body='',title=''
 if(key==='avatar'||key==='house'){
  editMode=key;angle=0
  const avatar=key==='avatar'
  title=avatar?'Your avatar':'Your house'
  body=preview()+input('prompt','Describe your style','',160,'placeholder="'+(avatar?'Blond curls, blue shirt, glasses':'Pink shop, teal roof, flowers')+'"')+
   '<div class="row">'+btn('apply','Preview words','primary')+btn('shuffle','✦ Surprise me')+'</div><small>Uses built-in styles and colours. Open details to fine-tune.</small>'+
   '<details><summary>Details</summary><div class="grid two section">'+(avatar?
   select('style','Hair',['short','curls','bob','crop','long','straight','ringlets','tight crop','bald'],s.style)+select('look','Outfit',Array.from({length:30},(_,i)=>[i,'Outfit '+(i+1)]),s.look)+color('skin','Skin')+color('locks','Hair colour')+color('shirt','Outfit colour')+slot('head','Accessory','pin')+check('glasses','Glasses',s.glasses)+check('beard','Beard',s.beard):
   select('shape','Building',['cottage','tower','dome','shop'],s.shape)+slot('garden','Garden','garden')+color('paint','Walls')+color('roof','Roof'))+'</div></details>'
  if(!avatar)body+=input('house','House name',p.house,50)+area('service','What do you offer here?',p.service)
 }else if(key==='bio'){
  title='Your profile'
  body=input('name','Name',p.name,48,'required')+area('bio','About you',p.bio,450)+'<div id="portrait">'+face(me)+'</div><label>Choose a photo<input type="file" accept="image/*" id="image"></label>'+btn('clearPhoto','Remove photo','ghost')+select('status','Relationship status',[['','Keep this blank'],'Single','In a relationship','Married','It’s complicated'],p.status)
 }else if(key==='tags'){title='Your interests';body=tagEditor()}
 else if(key==='dream'){title='Dreamlining';body=area('dream',dreamTitle,p.dream,700)+'<small>'+hint+'</small>'}
 else if(key==='news'){title='Life update';body=area('news','What’s new?',p.news,240)}
 else if(key==='page'){title='Make it yours';body=select('theme','Page colours',['Meadow','Sunset','Night','Lilac'],p.theme)+area('extra','Anything else you’d like to share?',p.extra,600)}
 else if(key==='links'){title='Around the web';body='<div id="links" class="stack">'+p.links.map(linkFields).join('')+'</div>'+btn('linkAdd','＋ Add link')}
 else if(key==='dates'){title='Open to dates';body='<p>Only other adults who opt in will see this. Your relationship status is separate.</p>'+check('adult','I’m at least 18',p.dating)+check('dating','Show me in Open to dates',p.dating)}
 show(title,form(body+submit('Save changes'),'edit'))
 if(key==='links'&&!p.links.length)addLink()
 if(['avatar','house'].includes(key)){
  renderStudio()
  dialog.querySelector('details').onchange=()=>{readStyle();renderStudio()}
 }
 if(key==='bio')$('image').onchange=upload
}
function linkFields(l={}){
 return '<div class="stack tight rule">'+input('label','Link name',l.label,40)+input('url','Website',l.url,600,'type="url" placeholder="https://" required')+select('where','Show on',['Both','House','Profile'],l.where)+btn('drop','Remove','ghost')+'</div>'
}
function addLink(){
 if($('links').children.length>=6)throw Error('Up to six links.')
 $('links').insertAdjacentHTML('beforeend',linkFields());$('links').lastElementChild.querySelector('input').focus()
}
async function upload(){
 const file=$('image').files[0]
 if(!file)return
 const save=dialog.querySelector('.primary');save.disabled=true
 try{
 const img=await createImageBitmap(file),c=document.createElement('canvas'),s=Math.min(img.width,img.height)
 c.width=c.height=320;c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,320,320)
 img.close();photo=c.toDataURL('image/jpeg',.82)
 $('portrait').innerHTML=face({...me,photo})
 }catch{error(Error('Choose another image.'))}finally{save.disabled=false}
}
function readStyle(){
 const s=draft.style
 for(const el of dialog.querySelectorAll('details [name]'))s[el.name]=el.type==='checkbox'?el.checked:el.name==='look'?Number(el.value):el.value
}
function previewWords(){
 const s=draft.style,txt=dialog.querySelector('[name=prompt]').value.toLowerCase()
 const colors={red:'#b33540',green:'#3a7c44',pink:'#ed87a3',teal:'#127f7a',blue:'#3363a8',yellow:'#fbbe45',gold:'#ebad35',white:'#fff4db',brown:'#773c2a',black:'#241b2b',orange:'#d26e30',purple:'#694b95',blonde:'#ebb856',blond:'#ebb856',grey:'#958f87'}
 let hit=false
 const apply=(k,v)=>{s[k]=v;hit=true}
 for(const word of txt.split(/[,;]| and /)){
  for(const [c,v] of Object.entries(colors))if(word.includes(c))apply(editMode==='avatar'?/hair|blond|cur(l|ly)|bob|locks/.test(word)?'locks':'shirt':word.includes('roof')?'roof':'paint',v)
  if(editMode==='avatar'){
   for(const style of ['bald','short','bob','crop','long','straight','curls','ringlets','tight crop'])if(word.includes(style)||style==='curls'&&word.includes('curly'))apply('style',style)
   for(const k of ['glasses','beard'])if(word.includes(k))apply(k,!/no |without/.test(word))
   if(word.includes('flower'))apply('pin','sunpin')
  }else{
   for(const k of ['shop','tower','dome','cottage'])if(word.includes(k))apply('shape',k)
   if(word.includes('flower'))apply('garden','planter')
  }
 }
 if(!hit)throw Error('Try a colour or choose from Details.')
 dialog.querySelector('.error').textContent=''
 applied=dialog.querySelector('[name=prompt]').value
 syncControls()
}
function syncControls(){
 for(const el of dialog.querySelectorAll('details [name]')){if(el.type==='checkbox')el.checked=draft.style[el.name];else el.value=draft.style[el.name]}
 renderStudio()
}
const editBtn=(key,t='Edit')=>btn('edit',t,'ghost',key)
const links=(p,where)=>p.links.filter(l=>[where,'Both'].includes(l.where)).map(l=>'<a class="btn" target="_blank" rel="noopener noreferrer" href="'+esc(l.url)+'">'+esc(l.label)+' ↗</a>').join('')
function account(){
 show('My corner','<div class="stack">'+row(me,'View my profile')+'<div class="grid two">'+editBtn('avatar','My avatar')+editBtn('house','My house')+editBtn('bio','Profile & photo')+editBtn('tags','Interests')+editBtn('news','Life update')+editBtn('dream','Dreamlining')+editBtn('links','Web links')+editBtn('page','Page style & text')+editBtn('dates','Open to dates')+btn('prefs','Text alerts')+'</div><div class="between rule">'+btn('sound','Sound '+(sound?'on':'off'),'ghost')+btn('logout','Sign out','ghost')+'</div></div>')
}
function nav(){
 const active=route.split('/')[0]
 topBar.hidden=false
 topBar.innerHTML=logo+'<nav>'+[['town','⌂','Town'],['contacts','☷','Contacts'],['areas','⌖','Areas'],['gather','✣','Gather']].map(([k,i,t])=>'<button data-act="go" data-id="'+k+'" '+(active===k?'aria-current="page"':'')+'><b aria-hidden="true">'+i+'</b>'+t+'</button>').join('')+'</nav><div class="right row">'+btn('go','Inbox'+(data.events.some(e=>e.at>data.lastSeen)?' <i class="dot"></i>':''),'','inbox')+btn('account',face(me)+' Me')+'</div>'
}
function go(path){
 if(dialog.open)dialog.close()
 if(location.hash==='#'+path)render()
 else location.hash=path
}
function wrap(body,narrow=false){
 main.innerHTML='<div class="wrap stack '+(narrow?'narrow':'')+'">'+body+'</div>'
}
let desired=null,scenery='lanterns'
function townReady(){
 const w=world.contentWindow
 if(!w.castReady)return
 w.actOnResident=id=>{
  const p=by(id)
  if(!p)return
  if(p===me)return show('My avatar',btn('meetList','Meet someone','primary')+editBtn('avatar','Edit avatar')+btn('door','My house','',p.id))
  show(esc(p.name),reason(p)+'<div class="row">'+btn('meet','Go say hi','primary',id)+btn('gift','🎁 Gift','',id)+btn('prank','🎉 Prank','',id)+talk(p)+'</div>')
 }
 w.onDoor=id=>{if(by(id))house(id);else venue(id)}
 w.onViewProfile=id=>go('person/'+id)
 w.sceneEnded=()=>{$('scene').innerHTML=''}
 w.populateTown(people,data.places,me.id)
 if(desired){
  const action=desired;desired=null;action(w)
 }
}
function visit(action){desired=action;go('town')}
function village(){
 const w=world.contentWindow
 w.tySleep=false
 const first=suggest()[0]
 $('nearby').innerHTML=first?header('Common ground')+row(first[0],first[1].join(' · ')):row(me,'Personalise your profile')
 main.innerHTML='<div class="bar">'+btn('meetList','✦ Meet someone','gold')+btn('door','My house','',me.id)+btn('edit','My avatar','','avatar')+btn('build','＋ Build')+'</div>'
 if(!world.getAttribute('src')){
  world.onload=()=>{world.contentWindow.onCastReady=townReady;townReady()}
  world.src='/map.html'
 }else townReady()
}
function venue(id){
 const v=data.places.find(p=>p.id===id)
 if(!v)return
 $('scene').innerHTML='<div class="tile stack tight">'+header(esc(v.name),btn('done','Done'))+'<p>'+esc(v.about)+'</p><div class="row">'+btn('play',esc(v.action),'primary',v.id)+(v.owner===me.id?btn('remove','Remove place','warn',id):'')+'</div></div>'
}
function house(id){
 const p=by(id)
 $('scene').innerHTML='<div class="tile stack tight">'+header(esc(p.house||p.name+'’s house'),btn('done','Done'))+
 (p.service?'<p>'+esc(p.service)+'</p>':'')+'<div class="row">'+links(p,'House')+btn('profile',esc(p.name)+' ↗','',p.id)+(p===me?editBtn('house','Decorate')+(p.gift?btn('open','🎁 Unwrap','primary'):''):btn('gift','🎁 Leave a gift','primary',id))+'</div></div>'
}
function meet(p,mode){
 visit(w=>{
  w.meetUp(p.id,mode,scenery)
  $('scene').innerHTML='<div class="tile stack tight">'+header(esc(p.name),btn('done','Done'))+reason(p)+'<div class="row">'+talk(p)+(mode==='meet'?btn('scenery','↻ Scenery','',p.id):'')+'</div></div>'
 })
}
function reason(p){
 const both=common(p),topic=both[0]
 const q=({art:'What do you wish you had more time to make?',meditation:'What practice do you keep coming back to?',music:'Which track would you play for me first?',tea:'What tea do you love to share?',writing:'What are you working on right now?',dance:'Where would you take a friend dancing?'})[topic?.toLowerCase()]
 return (topic?'<b>'+esc(both.join(' · '))+'</b>':'')+'<p>'+esc(q||(topic?'How did you get into '+topic+'?':'What’s been on your mind lately?'))+'</p>'
}
function talk(p){
 if(p.talk==='connected')return data.demo?'<b>Demo number · '+esc(p.number)+'</b>':'<a class="btn primary" href="sms:'+esc(p.number)+'">Text '+esc(p.number)+'</a>'
 if(p.talk==='sent')return '<small>Request sent</small>'+btn('pass','Withdraw','ghost',p.id)
 if(p.talk==='closed')return '<small>Request closed</small>'
 return btn('talk',p.talk==='received'?'Respond':'I’d like to talk','primary',p.id)
}
function profile(p){
 if(!p)return go('contacts')
 const self=p===me, matches=groupMatches(p)
 wrap('<div class="row">'+btn('go','← Contacts','ghost','contacts')+(self?btn('account','Edit my profile','primary'):'')+'</div>'+
 '<section class="hero stack '+p.theme.toLowerCase()+'"><div class="row">'+face(p)+'<div class="grow"><h1>'+esc(p.name)+'</h1>'+esc([p.status,p.dating?'Open to dates':''].filter(Boolean).join(' · '))+'</div></div>'+tags(p)+(p.bio?'<p class="prose">'+esc(p.bio)+'</p>':'')+'<div class="row">'+links(p,'Profile')+btn('door','⌂ '+esc(p.house||'Visit house'),'',p.id)+(self?editBtn('avatar','My avatar'):talk(p))+'</div></section>'+
 (p.dream||self?'<section class="tile dream stack tight">'+header('✿ Dreamlining',self?editBtn('dream'):'')+(p.dream?'<p class="big prose">'+esc(p.dream)+'</p>':'<p>'+dreamTitle+'</p><small>'+hint+'</small>')+(!self?'<div class="row">'+btn('help','Offer help','',p.id)+btn('intro','Introduce someone','',p.id)+'</div>':'')+'</section>':'')+
 (!self?'<section class="tile stack tight">'+header(common(p).length?'Common ground':'Say hello')+reason(p)+'<div class="row">'+btn('meet','Go say hi','primary',p.id)+btn('gift','🎁 Gift','',p.id)+btn('prank','🎉 Prank','',p.id)+(!p.dream?btn('intro','Introduce someone','',p.id):'')+'</div></section>':'')+
 (p.news||self?'<section class="tile stack tight">'+header('Latest news',self?editBtn('news','Update'):'')+'<p class="prose">'+esc(p.news||'Share a life update with town.')+'</p></section>':'')+
 (p.extra?'<section class="tile prose">'+esc(p.extra)+'</section>':'')+
 (matches?header(self?'People to talk to':'Shared interests with '+esc(p.name))+'<div class="grid">'+matches+'</div>':''),true)
}
function contacts(){
 wrap('<div class="between"><h1>Contacts</h1>'+btn('profile','My profile','',me.id)+'</div><input id="search" type="search" aria-label="Find a friend" placeholder="Search names, interests or services"><div id="results" class="grid"></div>')
 const update=()=>{const q=$('search').value.trim().toLowerCase()
 $('results').innerHTML=other().filter(p=>[p.name,...p.tags,p.service,p.house].join(' ').toLowerCase().includes(q)).sort((a,b)=>a.name.localeCompare(b.name)).map(p=>row(p)).join('')||'<p>No matching residents yet.</p>'}
 $('search').oninput=update;update()
}
const districts=['College','Storybook','Writing','River','Spirituality','Dance','Orchard','Fun','Experiments']
function areas(){
 wrap('<div class="between"><h1>Areas</h1>'+btn('build','＋ Build a place','primary')+'</div>'+header('On the map')+'<div class="grid">'+data.places.map(v=>'<section class="tile stack tight"><h3>'+esc(v.name)+'</h3><p>'+esc(v.about)+'</p>'+btn('venue','Visit ↗','',v.id)+'</section>').join('')+'</div>'+
 header('Around town')+'<div class="row">'+districts.map((n,i)=>btn('district',n,'chip',i)).join('')+'</div>'+header('Houses & services')+'<div class="grid">'+people.map(p=>row(p,p.house||p.service||'At home','door')).join('')+'</div>')
}
function gather(){
 const suggested=groupMatches(me)
 wrap('<div class="between"><h1>Gather</h1>'+btn('edit','My interests','','tags')+'</div>'+header('People to talk to')+(suggested?'<div class="grid">'+suggested+'</div>':'<p>Choose some interests to see what you share.</p>')+
 '<div class="row">'+btn('meetList','Meet on the Green','primary')+btn('introStart','Connect two friends')+btn('dates','Open to dates')+'</div>'+
 header('What’s new',editBtn('news','Post an update'))+'<div class="grid">'+(people.filter(p=>p.news).sort((a,b)=>b.updated-a.updated).map(p=>row(p,p.news)).join('')||'<p>Life updates will appear here.</p>')+'</div>'+header('Dreams you could help with')+'<div class="grid">'+other().filter(p=>p.dream).map(p=>row(p,p.dream)).join('')+'</div>')
}
const alertNames={match:'Number exchanges',talk:'Someone wants to talk',help:'Offers of help',intro:'Introductions',gift:'Presents',prank:'Pranks',life:'Spontaneous avatar adventures'}
function inbox(){
 wrap('<div class="between"><h1>Inbox</h1>'+btn('prefs','Text alerts')+'</div>'+
 (me.gift?btn('door','🎁 A present is waiting at home','primary',me.id):'')+
 (data.events.map(e=>{
 const p=by(e.from),q=by(e.other)
 if(!p)return ''
 const title={match:'You both said yes',talk:'Wanted to talk',prank:'Sent a confetti prank',gift:'Left you a present',intro:'Suggested an introduction',help:'Offered help',life:'Your avatar'}[e.type]
 return '<section class="tile stack tight"><small>'+title+' · '+new Date(e.at).toLocaleDateString()+'</small>'+row(p,e.body||undefined)+
 (q?row(q):'')+'<div class="row">'+(e.type==='life'?btn('replay','Play moment','',e.id):talk(q||p))+(e.type==='prank'?btn('replay','Play prank','',e.id):'')+'</div></section>'
 }).join('')||'<div class="tile">No messages yet. Your requests and surprises will appear here.</div>'),true)
 if(data.events.some(e=>e.at>data.lastSeen))api({op:'seen'}).then(nav).catch(error)
}
function render(){
 clearTimeout(timer);$('notice').textContent='';park();dialog.close()
 route=location.hash.slice(1)||'town'
 $('village').hidden=true;topBar.hidden=true;main.innerHTML=''
 if(!me)return login()
 if(!me.name){step=0;draft=structuredClone(me);return onboarding()}
 nav();scrollTo(0,0)
 if(route!=='town'&&world.contentWindow){world.contentWindow.tySleep=true;world.contentWindow.goHome?.()}
 if(route==='town'){$('village').hidden=false;return village()}
 if(route.startsWith('person/'))return profile(by(route.slice(7)))
 ;({contacts,areas,gather,inbox}[route]||contacts)()
}
function buildPlace(){
 if(!data.plots.length)return toast('All community plots are taken.')
 draft=structuredClone(me);editMode='house'
 show('Build a place',form(preview()+input('name','Name','',50,'required placeholder="The poetry cabin"')+input('about','What happens here?','',200)+select('action','Visitor action',['Dance','Read','Wave','Sip tea'])+select('plot','Available plots',data.plots.map(k=>[k,'Plot '+k]))+btn('shuffle','✦ Change building')+'<small>Only empty plots are available. You can remove your own building later.</small>'+submit('Add to town'),'build'))
 renderStudio()
}
function personSelect(skip){
 return select('other','Choose a friend',other().filter(p=>p.id!==skip).map(p=>[p.id,p.name]))
}
function connect(id){
 if(other().length<2)throw Error('You need two friends in town for an introduction.')
 show('Introduce '+esc(by(id).name),form(personSelect(id)+area('body','What might they have in common?','',220)+'<small>Both get a suggestion. They decide whether to exchange numbers.</small>'+submit('Suggest an introduction'),'intro'))
 dialog.querySelector('form').dataset.id=id
}
function prefs(){
 show('Text alerts',form('<p>Choose what you’d like to get by SMS. Everything lands in your inbox.</p><div>'+Object.entries(alertNames).map(([k,t])=>check(k,t,data.prefs[k])).join('')+'</div><small>Number exchanges include their phone number and profile link. Optional, recurring texts. Frequency varies. Message and data rates may apply. Reply STOP to opt out.</small>'+submit('Save preferences'),'prefs'))
}
async function finish(){
 await api({op:'profile',profile:draft})
 if(location.hash&&location.hash!=='#town')render();else go('town')
 toast('✦ You got the keys!',true)
}
async function send(formNode){
 const f=Object.fromEntries(new FormData(formNode)),job=formNode.dataset.form
 if(job==='code'){phone=f.phone;await api({op:'code',phone});return login(true)}
 if(job==='login'){await api({op:'login',phone,code:f.code});return render()}
 if(job==='onboard'){
  if(step===0){draft.name=f.name.trim();if(!draft.name)throw Error('Choose a name.')}
  if(step===1)readTags(f)
  if(step===2)return finish()
  step++;return onboarding()
 }
 if(job==='edit'){
  if(editor==='tags')readTags(f)
  else if(editor==='dates'){
   if(f.dating&&!f.adult)throw Error('Please confirm you’re at least 18.')
   draft.adult=!!f.adult;draft.dating=!!f.dating
  }else if(editor==='links'){
   draft.links=[...$('links').children].map(el=>Object.fromEntries([...el.querySelectorAll('[name]')].map(n=>[n.name,n.value])))
  }else if(['house','avatar'].includes(editor)){
   if(f.prompt&&f.prompt!==applied)previewWords();readStyle();if(editor==='house')Object.assign(draft,{house:f.house,service:f.service})
  }else Object.assign(draft,f)
  draft.adult=draft.dating
  await api({op:'profile',profile:draft,photo})
 }else if(job==='prefs')await api({op:'prefs',prefs:Object.fromEntries(Object.keys(f).map(k=>[k,true]))})
 else if(job==='build'){
  await api({op:'place',...f,plot:Number(f.plot),style:draft.style})
  const v=data.places.find(v=>v.plot===Number(f.plot));visit(w=>w.exploreDoor(v.id));toast('✦ Built in town!',true);return
 }else await api({op:job,to:formNode.dataset.id,...f})
 render();toast(job==='edit'?'✦ Saved':job==='prefs'?'Text preferences saved':'In their inbox',true)
}
async function act(a,id,b){
 const p=by(id)
 switch(a){
 case 'close':return dialog.close()
 case 'phone':return login()
 case 'resend':await api({op:'code',phone});return login(true)
 case 'demo':phone='+1202555010'+id;await api({op:'login',phone,code:'123456'});return render()
 case 'logout':await api({op:'logout'});location.replace('/');return
 case 'sound':sound=!sound;localStorage.htSound=sound?'on':'off';return account()
 case 'account':return account()
 case 'go':return go(id)
 case 'profile':return go('person/'+id)
 case 'edit':return edit(id)
 case 'previous':step--;return onboarding()
 case 'tag':
  if(draft.tags.length>=12&&!draft.tags.includes(id))throw Error('Choose up to 12 interests.')
  draft.tags=draft.tags.includes(id)?draft.tags.filter(t=>t!==id):draft.tags.concat(id)
  b.setAttribute('aria-pressed',draft.tags.includes(id));return
 case 'finish':return finish()
 case 'onHouse':editMode=editMode==='house'?'avatar':'house';return renderStudio()
 case 'rotate':angle+=Math.PI/3;return renderStudio()
 case 'shuffle':if(dialog.open&&dialog.querySelector('[name=prompt]')){dialog.querySelector('[name=prompt]').value='';applied=''}shuffle();if(dialog.open&&editor&&dialog.querySelector('details'))syncControls();return
 case 'apply':return previewWords()
 case 'linkAdd':return addLink()
 case 'drop':b.parentElement.remove();return
 case 'clearPhoto':photo='';$('portrait').innerHTML=face({...me,photo:''});$('image').value='';return
 case 'prefs':return prefs()
 case 'dates':return me.dating?show('Open to dates','<div class="stack">'+(other().filter(p=>p.dating).map(p=>row(p)).join('')||'<p>No other matches yet.</p>')+editBtn('dates','My preference')+'</div>'):edit('dates')
 case 'build':return buildPlace()
 case 'district':return visit(w=>w.visitDistrict(Number(id)))
 case 'venue':case 'door':return visit(w=>w.exploreDoor(id))
 case 'play':world.contentWindow.meetUp(id,'place');return venue(id)
 case 'done':world.contentWindow.goHome();$('scene').innerHTML='';return
 case 'remove':if(confirm('Remove your place and free the plot?')){await api({op:'remove',id});$('scene').innerHTML='';return go('areas')}return
 case 'meetList':case 'introStart':{
  const choice=a==='meetList',best=suggest().map(([p])=>p)
  return show(choice?'Meet on the Green':'Who would you like to introduce?',(choice?'<small>Meet in the game. Only “I’d like to talk” can share a number.</small>':'')+([...best,...other().filter(p=>!best.includes(p))].map(p=>row(p,common(p).join(' · '),choice?'meet':'intro')).join('')||'<p>No neighbours yet.</p>'))
 }
 case 'intro':return connect(id)
 case 'help':show('Offer help',form('<p>'+esc(p.dream)+'</p>'+area('body','How could you help?','',300)+submit('Send offer'),'help'));dialog.querySelector('form').dataset.id=id;return
 case 'scenery':{const list=data.pieces.filter(a=>a.slot==='green')
  scenery=list[(list.findIndex(a=>a.id===scenery)+1)%list.length].id;return meet(p,'meet')}
 case 'meet':return meet(p,'meet')
 case 'replay':{
  const e=data.events.find(e=>e.id===id)
  if(e.type==='life')return visit(w=>{w.replayLife(e.body);$('scene').innerHTML='<div class="tile between">You '+esc(e.body)+btn('done','Done')+'</div>'})
  return visit(w=>{w.meetUp(e.from,'received');$('scene').innerHTML='<div class="tile between">Confetti from '+esc(by(e.from).name)+btn('done','Done')+'</div>'})
 }
 case 'talk':
  return show(p.talk==='received'?esc(p.name)+' would like to talk':'Talk to '+esc(p.name)+'?',reason(p)+'<p>Once both of you say yes, you’ll each get the other’s phone number and profile. You can then text directly.</p><div class="row">'+btn('yes','I’d like to talk','primary',id)+(p.talk==='received'?btn('pass','Pass','',id)+btn('close','Later','ghost'):btn('close','Cancel'))+'</div>')
 case 'yes':case 'pass':
  await api({op:a==='yes'?'talk':'pass',consent:true,to:id});go('person/'+id)
  toast(by(id).talk==='connected'?'You both said yes!':a==='yes'?'Request sent':'Request closed',a==='yes');return
 case 'open':await api({op:'open'});render();house(me.id);return toast('✿ A lucky flower for you!',true)
 case 'gift':case 'prank':
  return show(a==='gift'?'Leave a present?':'Pop confetti?',row(p)+'<small>They’ll get a notification in town and a text if enabled.</small>'+btn(a==='gift'?'give':'pop',a==='gift'?'Leave at the door':'Send prank','primary',id))
 case 'give':case 'pop':
  await api({op:a==='give'?'gift':'prank',to:id})
  if(a==='give')visit(w=>w.exploreDoor(id));else meet(by(id),'prank')
  return toast(a==='give'?'🎁 Delivered':'🎉 Surprise!',true)
 }
}
async function perform(fn){
 if(pending)return
 pending=true
 try{await fn()}catch(e){error(e)}finally{pending=false}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(b){ring();perform(()=>act(b.dataset.act,b.dataset.id,b))}
})
document.addEventListener('submit',e=>{e.preventDefault();perform(()=>send(e.target))})
window.onhashchange=render
window.addEventListener('resize',()=>{if($('studio'))renderStudio()})
setInterval(async()=>{
 if(document.hidden||!me?.name||pending||dialog.open)return
 try{
  const prev=data.version
  await api()
  if(!me)return location.reload()
  if(data.version!==prev){
   if(route==='town'){nav();townReady()}
   else if(document.activeElement.tagName!=='INPUT')render()
  }
 }catch{}
},15000)
api().then(render).catch(e=>{main.textContent=e.message})
