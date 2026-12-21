import fs from 'node:fs'
import {fontFiles} from '../public/catalog.mjs'
fs.mkdirSync('public/font-licenses',{recursive:true})
for (const id of Object.values(fontFiles)) {
  const folder='node_modules/@fontsource/'+id
  const file=id+'-latin-400-normal.woff'
  fs.copyFileSync(folder+'/files/'+file,'public/'+file)
  fs.copyFileSync(folder+'/LICENSE','public/font-licenses/'+id+'.txt')
}
for(const weight of [400,500,600,700,800]){
 const file='dm-sans-latin-'+weight+'-normal.woff2'
 fs.copyFileSync('node_modules/@fontsource/dm-sans/files/'+file,'public/'+file)
}
