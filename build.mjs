import fs from 'node:fs'
import {build} from 'esbuild'
import {designs} from './workshop/designs.mjs'
import {validate} from './workshop/validate.mjs'
import {places,validatePlaces} from './places/index.mjs'
validate(designs)
validatePlaces(places)
fs.mkdirSync('dist',{recursive:true})
const read=n=>fs.readFileSync('engine/'+n+'.js','utf8')
const base="import SunCalc from 'suncalc';import {places} from './places/index.mjs';import {designs as pieces} from './workshop/designs.mjs';\n"
const rig=['loom','detail','faces','rig']
const map=[...rig,'cast','rooms-live','extras','backdrop','geography','afterhours','programme','festival','movement','show','interiors','hair','footpaths','residents','cast-hooks','ornaments','world','lanes','neighbourhood','performance','main']
function compile(name,code){
 return build({stdin:{contents:base+code,resolveDir:process.cwd()},bundle:true,outfile:'dist/'+name+'.js',minify:true,legalComments:'inline'})
}
await compile('map',map.map(read).join('\n'))
await compile('studio',[...rig,'hair','lanes','neighbourhood','studio'].map(read).join('\n'))
// Small screens shouldn't have to decode a 7K terrain texture.
const {default:sharp}=await import('sharp')
for(const file of fs.readdirSync('terrain').filter(n=>/^(bg[0-5]\.webp|depth\.png)$/.test(n))){
 const target='dist/small-'+file,src='terrain/'+file
 if(fs.existsSync(target)&&fs.statSync(target).mtimeMs>=fs.statSync(src).mtimeMs)continue
 const image=sharp(src)
 if(file==='depth.png')await image.resize({width:2700,kernel:'nearest'}).png().toFile(target)
 else await image.resize({width:2700}).webp({quality:89}).toFile(target)
}
