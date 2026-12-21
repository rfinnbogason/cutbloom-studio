import {fontFiles,fontNames} from './public/catalog.mjs'
import express from 'express'
import {spawn} from 'node:child_process'
import {setTimeout as delay} from 'node:timers/promises'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {randomBytes} from 'node:crypto'
import sharp from 'sharp'
import {traceMask} from './trace.mjs'
import {downloadPicture} from './attachments.mjs'
import opentype from 'opentype.js'
import {z} from 'zod'
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js'
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js'
import {StreamableHTTPServerTransport} from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import {demo,layer,shapes,render} from './public/art.mjs'
process.chdir(process.env.CUTBLOOM_TEST||fileURLToPath(new URL('.',import.meta.url)))
const port=process.env.CUTBLOOM_TEST?47313:47314,url='http://127.0.0.1:'+port,read=(file,init)=>fs.existsSync(file)?fs.readFileSync(file,'utf8'):init
fs.mkdirSync('Inbox',{recursive:true})
const token=read('connector.key',randomBytes(24).toString('hex'))
fs.writeFileSync('connector.key',token)
const font=z.enum(fontNames),color=z.string().regex(/^#[a-fA-F0-9]{6}$/),num=z.number().min(-5000).max(5000),length=num.min(1)
const item=z.object({id:z.string().uuid(),name:z.string().trim().min(1).max(150),x:num,y:num,w:length,h:length,color,angle:num,hidden:z.boolean().optional(),font:font.optional(),image:z.string().regex(/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/).optional(),path:z.string().regex(/^[Mm][MmLlCcQqZzHhVvSsAaTtEe0-9+., \n-]*$/).optional()})
const doc=z.object({title:z.string().max(100),size:z.number().min(1).max(48),layers:z.array(item).max(300)})
const fields=item.omit({id:true,image:true,path:true}).partial().shape
function connector(chatgpt=false){
 const server=new McpServer({name:'CutBloom',version:'1.0.0'})
 function tool(name,description,inputSchema,_meta){
 const readOnlyHint=['canvas','preview','inbox','svg','cut_svg'].includes(name)
 const annotations={readOnlyHint,destructiveHint:['edit','remove','trace'].includes(name),openWorldHint:name==='import_attachment'}
 server.registerTool(name,{description,inputSchema,annotations,_meta},async args=>{
 if(process.argv.includes('--stdio')||chatgpt)await ensureRunning()
 const r=await fetch(url+'/action',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({name,args})})
 const t=await r.text()
 return {isError:!r.ok,content:[r.ok&&name==='preview'?{type:'image',mimeType:'image/png',data:t}:{type:'text',text:t}]}
 })}
 if(chatgpt){
  const file=z.object({download_url:z.string().url(),file_id:z.string().min(1),mime_type:z.string().optional(),file_name:z.string().optional()})
  tool('import_attachment','Import the image the user attached in ChatGPT into CutBloom as a new layer. Use the returned layer id with trace and edit.',{file,name:item.shape.name.optional()},{'openai/fileParams':['file']})
 }else{
  tool('inbox','List pictures placed in the CutBloom Picture inbox',{})
  tool('import_picture','Place a picture from the CutBloom Picture inbox onto the mat',{filename:z.string()})
 }
 tool('canvas','List layers bottom first. Coordinates 0–1000 from top left. Angles in degrees.',{})
 tool('preview','View current design',{})
 tool('add','Add text (set font), shape ('+Object.keys(shapes).join(', ')+'), SVG path in 0–100 coordinates, or base64 image',{...fields,name:item.shape.name,path:item.shape.path,imageBase64:z.string().optional()})
 tool('edit','Update a layer by id. Change name to edit text.',{id:item.shape.id,...fields})
 tool('remove','Delete one layer',{id:item.shape.id})
 tool('svg','Get SVG source',{})
 tool('trace','Turn one picture into a single-color cut path. Undo in the editor to restore the image.',{id:item.shape.id,threshold:z.number().int().min(1).max(254).default(150),invert:z.boolean().default(false)})
 tool('cut_svg','Get a cut SVG with overlapping shapes merged by visible color',{})
 return server
}
async function ensureRunning(){
 const ready=async()=>{try{return (await (await fetch(url+'/setup',{signal:AbortSignal.timeout(1500)})).json()).mcpServers.CutBloom.args[0]===process.argv[1]}catch{return false}}
 if(await ready())return
 const child=spawn(process.execPath,[process.argv[1]],{windowsHide:true,detached:true,stdio:'ignore'})
 child.unref()
 for(let i=0;i<40;i++){await delay(200);if(await ready())return}
 throw Error('Could not start CutBloom on '+url)
}
if(process.argv.includes('--start'))await ensureRunning()
else if(process.argv.includes('--chatgpt'))await connector(true).connect(new StdioServerTransport())
else if(process.argv.includes('--stdio'))await connector().connect(new StdioServerTransport())
else{
const app=express(),fonts=Object.fromEntries(Object.entries(fontFiles).map(([name,f])=>[name,opentype.loadSync(fileURLToPath(new URL('public/'+f+'-latin-400-normal.woff',import.meta.url)))]))
let d=doc.parse(JSON.parse(read('canvas.json',JSON.stringify(demo())))),rev=Date.now(),undo=[],redo=[]
function save(next,history=undo){
 next=doc.parse(next)
 const json=JSON.stringify(next)
 if(json.length>24000000)throw Error('Project too large. Remove some images.')
 fs.writeFileSync('canvas.tmp',json)
 fs.renameSync('canvas.tmp','canvas.json')
 history.push(d);if(history.length>50)history.shift()
 d=next;rev++
}
async function picture(input){
 const data=Buffer.from(input.split(',').pop(),'base64')
 const img=sharp(data,{limitInputPixels:40000000}).rotate().resize(1600,1600,{fit:'inside',withoutEnlargement:true})
 const {data:png,info}=await img.png().toBuffer({resolveWithObject:true})
 return {image:'data:image/png;base64,'+png.toString('base64'),h:450*info.height/Math.max(info.width,info.height),w:450*info.width/Math.max(info.width,info.height)}
}
app.use((req,res,next)=>{
 if(req.headers.host!=='127.0.0.1:'+port||(req.headers.origin&&req.headers.origin!==url))return res.sendStatus(403)
 if(['/action','/mcp'].includes(req.path)&&req.headers.authorization!=='Bearer '+token)return res.sendStatus(401)
 if(req.method==='POST'&&!req.is('application/json'))return res.sendStatus(415)
 res.set('Cache-Control','no-store');next()
})
app.use(express.json({limit:'36mb'}),express.static(fileURLToPath(new URL('public/',import.meta.url))))
app.post('/mcp',async(req,res)=>{
 const tr=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true})
 const s=connector();res.on('close',()=>s.close())
 await s.connect(tr);await tr.handleRequest(req,res,req.body)
})
app.get('/setup',(req,res)=>res.json({mcpServers:{CutBloom:{command:process.execPath,args:[process.argv[1],'--stdio']}}}))
app.get('/state',(req,res)=>res.json(+req.query.rev===rev?{rev}:{rev,d,undo:!!undo.length,redo:!!redo.length}))
app.post('/save',(req,res)=>{
 if(req.body.rev!==rev)return res.status(409).send('Canvas changed. Please retry.')
 if(req.body.op==='undo'&&undo.length)save(undo.pop(),redo)
 else if(req.body.op==='redo'&&redo.length)save(redo.pop())
 else if(req.body.d){save(req.body.d);redo=[]}
 res.json({rev,d,undo:!!undo.length,redo:!!redo.length})
})
app.post('/picture',async(req,res)=>res.json(await picture(req.body.image)))
app.post('/trace',async(req,res)=>{
 const path=await traceMask(Buffer.from(req.body.image.split(',').pop(),'base64'),900,100,req.body.threshold,req.body.invert)
 if(!path)throw Error('No edges found. Adjust the threshold.')
 res.json({path})
})
app.post('/cut',async(req,res)=>{
 if(req.body.rev!==rev)throw Error('Canvas changed. Reopen export.')
 if(d.layers.some(l=>!l.hidden&&l.image))throw Error('Trace or hide images before cutting.')
 const svg=render(d,fonts),fills=/fill="(#[a-f0-9]{6})"/gi
 const colors=new Set([...svg.matchAll(fills)].map(m=>m[1].toLowerCase()))
 if(colors.size>24)throw Error('Use at most 24 colors for merged cuts.')
 let out=svg.slice(0,svg.indexOf('>')+1)
 for(const color of colors){
 const mask=svg.replace(fills,(_,c)=>c.toLowerCase()===color?'fill="#000"':'fill="#fff"')
 const path=await traceMask(Buffer.from(mask),1800,1000,128)
 if(path)out+='<path fill="'+color+'" fill-rule="evenodd" d="'+path+'"/>'
 }
 if(!out.includes('<path'))throw Error('No visible shapes on mat.')
 res.json({svg:out+'</svg>'})
})
app.post('/action',async(req,res)=>{
 const {name,args:a}=req.body
 if(name==='import_attachment'){
  const pic=await picture((await downloadPicture(a.file)).toString('base64'))
  const name=a.name||a.file.file_name?.trim().slice(0,150)||'ChatGPT image'
  const entry={...layer(name,(1000-pic.w)/2,(1000-pic.h)/2),...pic}
  save({...d,layers:[...d.layers,entry]});redo=[]
  return res.json({id:entry.id,name:entry.name,x:entry.x,y:entry.y,w:entry.w,h:entry.h,type:'image'})
 }
 if(name==='trace'||name==='cut_svg'){
 const before=rev, target=d.layers.find(l=>l.id===a.id)
 if(name==='trace'&&!target?.image)throw Error('Select a picture layer')
 const result=await fetch(url+(name==='trace'?'/trace':'/cut'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(name==='trace'?{...a,image:target.image}:{rev})})
 if(!result.ok)throw Error(await result.text())
 const data=await result.json()
 if(name==='cut_svg')return res.type('text/plain').send(data.svg)
 if(before!==rev)throw Error('Canvas changed. Retry tracing.')
 save({...d,layers:d.layers.map(l=>l===target?{...l,image:undefined,path:data.path}:l)});redo=[]
 return res.json({id:target.id,type:'path'})
 }
 const files=()=>fs.readdirSync('Inbox',{withFileTypes:true}).filter(f=>f.isFile()&&/\.(png|jpe?g|webp|svg)$/i.test(f.name)).map(f=>f.name)
 if(name==='inbox')return res.json(files())
 if(name==='import_picture'){
 if(!files().includes(a.filename))throw Error('Choose a listed Inbox picture')
 const pic=await picture(fs.readFileSync('Inbox/'+a.filename).toString('base64'))
 save({...d,layers:[...d.layers,{...layer(a.filename.slice(0,140),(1000-pic.w)/2,(1000-pic.h)/2),...pic}]});redo=[]
 return res.json(d.layers.at(-1).id)
 }
 if(name==='svg')return res.type('text/plain').send(render(d,fonts))
 if(name==='preview')return res.send((await sharp(Buffer.from(render(d,fonts))).resize(700).flatten({background:'white'}).png().toBuffer()).toString('base64'))
 if(name!=='canvas'){
 const pic=a.imageBase64?await picture(a.imageBase64):{}
 let layers=d.layers.slice(),i=layers.findIndex(l=>l.id===a.id)
 if(name==='add')layers.push({...layer(a.name,275,275,450,450),...pic,...a})
 else if(i<0)throw Error('Unknown layer')
 else if(name==='edit')layers[i]={...layers[i],...a}
 else if(name==='remove')layers.splice(i,1)
 save({...d,layers});redo=[]
 }
 res.json({...d,layers:d.layers.map(({image,path,...l})=>({...l,type:image?'image':path?'path':l.font?'text':l.name}))})
})
app.use((err,req,res,next)=>res.status(400).type('text/plain').send(err.message.slice(0,250)))
app.listen(port,'127.0.0.1',()=>console.log(url))
}
