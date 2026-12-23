import {test} from 'node:test'
import assert from 'node:assert/strict'
import {change, snapshot, newTown, spontaneous, message} from '../town.mjs'
import {validatePlaces, places, homePlot, freePlots} from '../places/index.mjs'
import {validate} from '../workshop/validate.mjs'
import {designs} from '../workshop/designs.mjs'
import {readFileSync} from 'node:fs'
import * as T from 'three'
test('No phone disclosure before two yeses, no duplicates or leaks to others',()=>{
 const s=newTown(true),[a,b,c]=s.members
 a.prefs.match=b.prefs.match=b.prefs.talk=true
 const ask={op:'talk',to:b.id,consent:true}
 const view=(a,b)=>snapshot(s,a).people.find(p=>p.id===b.id)
 assert.throws(()=>change(s,a,{...ask,consent:false}))
 assert.equal(change(s,a,ask).length,1)
 assert.equal(change(s,a,ask).length,0)
 assert.equal(view(b,a).talk,'received')
 assert(!JSON.stringify(snapshot(s,b)).includes(a.phone))
 const events=change(s,b,{...ask,to:a.id})
 assert.equal(events.length,2)
 for(const [i,p] of [b,a].entries()){
  const m=message(s,events[i],'https://example.org')
  assert(m.body.includes(p.phone)&&m.body.includes(p.id)&&m.to!==p.phone)
 }
 assert.equal(view(a,b).number,b.phone)
 assert.equal(view(b,a).number,a.phone)
 assert(!JSON.stringify(snapshot(s,c)).includes(a.phone))
 assert.equal(change(s,a,ask).length,0)
 assert.equal(view(a,b).dating,undefined)
 assert(view(b,b).dating)
})
test('Pass closes the pair and introductions do not grant contact access',()=>{
 const s=newTown(true),[a,b,c]=s.members
 change(s,c,{op:'intro',to:a.id,other:b.id})
 assert.equal(snapshot(s,b).events.length,1)
 const ask={op:'talk',to:b.id,consent:true}
 change(s,a,ask);change(s,b,{op:'pass',to:a.id})
 change(s,b,{...ask,to:a.id})
 assert(!JSON.stringify(snapshot(s,b)).includes(a.phone))
})
test('Gift, help, prank, spontaneous events and opt-in text routing',()=>{
 const s=newTown(true),[a,b]=s.members
 for(const op of ['gift','help','prank'])assert.equal(change(s,a,{op,to:b.id,body:'Hello'}).length,0)
 assert(b.gift);change(s,b,{op:'open'});assert(!b.gift)
 change(s,b,{op:'prefs',prefs:{life:true}})
 assert.equal(spontaneous(s,100000000).length,1)
 assert.equal(spontaneous(s,100000001).length,0)
 assert.equal(snapshot(s,b).events.length,4)
})
test('Fresh plots only, private identities stay server-side',()=>{
 const s=newTown(true),[a,b]=s.members
 const req={op:'place',name:'Gallery',plot:freePlots[0],owner:b.id}
 change(s,a,req)
 const id=s.venues[0].id
 assert.throws(()=>change(s,b,req))
 assert.throws(()=>change(s,a,{...req,plot:places[0].plot}))
 assert.throws(()=>change(s,b,{op:'remove',id}))
 change(s,a,{op:'remove',id});assert(!s.venues.length)
 const plots=Function('T',readFileSync('engine/lanes.js','utf8')+';return survey().plots')(T)
 const reserved=[...places.map(p=>p.plot),...freePlots,...Array.from({length:172},(_,i)=>homePlot(i))]
 assert.equal(new Set(reserved).size,reserved.length)
 assert(reserved.every(n=>plots[n]))
 assert.throws(()=>validatePlaces([...places,places[0]]))
 assert.throws(()=>validate([...designs,designs[0]]))
})
