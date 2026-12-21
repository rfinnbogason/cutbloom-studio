const fs=require('fs'),path=require('path')
const out='windows/stage/'
fs.rmSync(path.resolve(out),{recursive:true,force:true})
const copy=(src,dest=src)=>{fs.mkdirSync(path.dirname(out+dest),{recursive:true});fs.cpSync(src,out+dest,{recursive:true})}
copy(process.execPath,'runtime/node.exe')
copy('attachments.mjs','runtime/attachments.mjs')
copy('trace.mjs','runtime/trace.mjs');copy('flower.ico');copy('LICENSE','licenses/CutBloom.txt');fs.mkdirSync(out+'runtime/public',{recursive:true});for(const file of fs.readdirSync('public'))if(/\.(html|js|mjs|css|woff)$/.test(file)||/^dm-sans-latin-(400|500|600|700|800)-normal\.woff2$/.test(file)||file==='font-licenses')copy('public/'+file,'runtime/public/'+file)
const seen=new Set()
function include(name,base=''){
 let p=base
 while(!fs.existsSync(path.join(p,'node_modules',name,'package.json'))){
 if(!p||p==='.')throw Error(name)
 p=path.dirname(p)
 }
 const loc=path.join(p,'node_modules',name)
 if(seen.has(loc))return
 seen.add(loc)
 const meta=JSON.parse(fs.readFileSync(path.join(loc,'package.json')))
 fs.cpSync(loc,out+'runtime/'+loc,{recursive:true,filter:f=>path.basename(f)!=='node_modules'})
 for(const sub in meta.dependencies||{})if(!(sub in (meta.optionalDependencies||{})))include(sub,loc)
 for(const sub in meta.optionalDependencies||{})if(fs.existsSync('node_modules/'+sub)&&!sub.includes('wasm'))include(sub,loc)
}
for(const mod of ['@modelcontextprotocol/sdk','express','opentype.js','imagetracerjs','sharp','zod'])include(mod)

let src=fs.readFileSync('server.mjs','utf8')
.replace("process.chdir(process.env.CUTBLOOM_TEST||fileURLToPath(new URL('.',import.meta.url)))", "const home=process.env.LOCALAPPDATA+'/CutBloomStudio';fs.mkdirSync(home,{recursive:true});process.chdir(home)")
.replace('process.env.CUTBLOOM_TEST?47313:47314','47316')
.replace("fs.writeFileSync('connector.key',token)","if(!fs.existsSync('connector.key'))fs.writeFileSync('connector.key',token)")
.replace("if(process.argv.includes('--start'))", "if(process.argv.includes('--stop')){try{if((await (await fetch(url+'/setup')).json()).mcpServers.CutBloom.args[0]===process.argv[1])await fetch(url+'/shutdown',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:'{}'})}catch{}}else if(process.argv.includes('--start'))")
.replace("app.post('/mcp'", "app.post('/shutdown',(req,res)=>{if(req.headers.authorization!=='Bearer '+token)return res.sendStatus(401);res.end();setTimeout(()=>process.exit(0),100)})\napp.post('/mcp'")
fs.writeFileSync(out+'runtime/server.mjs',src)
copy('windows/claude.cjs','runtime/claude.cjs')
console.log(seen.size+' dependencies')
