import {fontFiles,fontNames} from './public/catalog.mjs'
import {createIcons,icons} from 'lucide'
import opentype from 'opentype.js'
import {demo,shapes,shapeGroups,colors,layer,content,render,teal} from './public/art.mjs'
const $=s=>document.querySelector(s), el=id=>$('#'+id), on=(id,fn)=>el(id).onclick=fn, icon=n=>'<i data-lucide="'+n+'"></i>',refresh=()=>createIcons({icons}),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const fonts={},paper=el('paper'),design=el('design'),sel=el('selection'),view=el('viewport'),lib=el('library'),dlg=$('dialog'),layers=el('layers')
let d,rev=0,id,zoom=1,drag,busy=false,panel=innerWidth>900?'Shapes':'',timer
function toast(t){let o=$('output');o.hidden=false;o.textContent=t;clearTimeout(timer);timer=setTimeout(()=>o.hidden=true,3500)}
async function api(path,data){
 let r=await fetch('/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
 if(!r.ok)throw Error(await r.text())
 return r.json()
}
window.onunhandledrejection=e=>toast(e.reason.message)
const current=()=>d.layers.find(l=>l.id===id)
function accept(s){if(!s.d)return;d=s.d;for(let l of d.layers)if(!l.image&&!l.path&&!l.font&&!Object.hasOwn(shapes,l.name))l.font='Script';rev=s.rev;el('undo').disabled=!s.undo;el('redo').disabled=!s.redo;el('project').value=d.title;draw()}
async function save(op){
 busy=true;el('status').textContent='Saving…'
 try{accept(await api('save',{rev,d:op?undefined:d,op}));el('status').textContent='Saved locally'}
 catch(e){toast(e.message);rev=0;accept(await api('state'));el('status').textContent='Restored'}
 finally{busy=false}
}
function fit(){
 let m=innerWidth>900?84:40,n=Math.max(120,Math.min(view.clientWidth,view.clientHeight)-m)*zoom
 paper.style.width=paper.style.height=n+'px';el('percent').textContent=Math.round(zoom*100)+'%'
}
function position(){
 let l=current();sel.hidden=!l||l.hidden
 if(l)Object.assign(sel.style,{left:l.x/10+'%',top:l.y/10+'%',width:l.w/10+'%',height:l.h/10+'%',transform:'rotate('+l.angle+'deg)'})
}
function canvas(){
 design.innerHTML=render(d,fonts,true);design.style.backgroundSize=100/d.size+'% '+100/d.size+'%';position()
}
function thumb(l){return '<svg class="thumb" viewBox="0 0 100 100" fill="'+l.color+'">'+content(l,fonts)+'</svg>'}
function btn(key,img,title){return '<button id="'+key+'" title="'+title+'" aria-label="'+title+'">'+icon(img)+'</button>'}
function draw(){
 canvas()
 let l=current()
 el('size').textContent=d.size+' × '+d.size+' in'
 el('bar').innerHTML=l?(l.image?'<button class="primary" id="trace">'+icon('scan-line')+'Trace image</button>':'<input type=color title="Color" id=paint value="'+l.color+'">')+
 (l.font?'<input id=word maxlength=150 value="'+esc(l.name)+'"><select id=font>'+Object.keys(fonts).map(f=>'<option '+(f===l.font?'selected':'')+'>'+f+'</option>').join('')+'</select>':'')+
 ['w','h','angle'].map((k,i)=>['W','H',icon('rotate-cw')][i]+' <input aria-label="'+k+'" id="'+k+'" type=number step="0.1" value="'+ +(l[k]*(i===2?1:d.size/1000)).toFixed(2)+'">'+(i===2?'°':'in')).join('')+btn('center','align-center','Center on mat')+btn('close','x','Deselect'):
 '<button id=mat>'+icon('square-dashed')+' '+d.size+' × '+d.size+' in '+icon('chevron-down')+'</button><span class=line></span><button id=preview>'+icon('eye')+' Preview</button><div class=space></div><button id=toggle>'+icon('layers')+' Layers</button>'
 if(l){
 on('close',()=>choose());on('center',()=>{l.x=(1000-l.w)/2;l.y=(1000-l.h)/2;save()})
 if(l.image)on('trace',()=>trace(l))
 else {el('paint').oninput=e=>{l.color=e.target.value;canvas()};el('paint').onchange=()=>save()}
 if(l.font){el('word').onchange=e=>{l.name=e.target.value.trim()||l.name;save()};el('font').onchange=e=>{l.font=e.target.value;save()}}
 for(let k of ['w','h','angle'])el(k).onchange=e=>{l[k]=k==='angle'?+e.target.value:Math.max(1,e.target.value*1000/d.size);save()}
 }else{
 on('mat',()=>modal('Mat size',[6,8,10,12,24].map(n=>[n+' × '+n+' inches',()=>{d.size=n;save()}]),'Artwork scales with the mat.'))
 on('preview',()=>modal('Design preview',[],render(d,fonts).replace('<svg ','<svg style="width:100%;height:auto" ')))
 on('toggle',()=>{if(innerWidth<=900)layers.classList.toggle('open');else layers.hidden=!layers.hidden})
 }
 layers.innerHTML='<h2>Layers <small>'+d.layers.length+'</small></h2>'+(l?'<div class=tools>'+btn('up','arrow-up','Bring forward')+btn('down','arrow-down','Send backward')+btn('dup','copy','Duplicate')+btn('del','trash-2','Delete')+'</div>':'')+
 [...d.layers].reverse().map(a=>'<div draggable=true data-key="'+a.id+'" class="row '+(a===l?'selected':'')+'">'+icon('grip-vertical')+thumb(a)+'<span>'+esc(a.name)+'</span><button title="Toggle visibility">'+icon(a.hidden?'eye-off':'eye')+'</button></div>').join('')
 if(l){
 let i=d.layers.indexOf(l)
 on('up',()=>move(i,i+1));on('down',()=>move(i,i-1));on('dup',()=>add({...l,x:l.x+30,y:l.y+30,id:crypto.randomUUID()}));on('del',()=>{d.layers.splice(i,1);id=null;save()})}
 for(let row of layers.querySelectorAll('.row')){
 let k=row.dataset.key,i=d.layers.findIndex(a=>a.id===k)
 row.onclick=()=>choose(k);row.querySelector('button').onclick=e=>{e.stopPropagation();d.layers[i].hidden=!d.layers[i].hidden;save()}
 row.ondragstart=e=>e.dataTransfer.setData('text/plain',k)
 row.ondragover=e=>e.preventDefault();row.ondrop=e=>{e.preventDefault();move(d.layers.findIndex(a=>a.id===e.dataTransfer.getData('text/plain')),i)}
 }
 refresh()
}
function move(i,j){if(i>=0&&j>=0&&j<d.layers.length){d.layers.splice(j,0,d.layers.splice(i,1)[0]);save()}}
function choose(k){id=k;draw()}
function add(l){d.layers.push(l);id=l.id;if(innerWidth<=900)show('');save()}
view.onpointerdown=e=>{
 let g=e.target.closest('[data-id]'),resize=e.target.tagName==='B'
 if(!resize)choose(g?.dataset.id);if(innerWidth<=900){show("");layers.classList.remove("open")}
 let l=current();if(!l)return
 view.setPointerCapture(e.pointerId)
 drag={resize,x:e.clientX,y:e.clientY,l:{...l}}
}
view.onpointermove=e=>{
 if(!drag)return
 let {l,x,y,resize}=drag,a=current(),dx=(e.clientX-x)*1000/paper.offsetWidth,dy=(e.clientY-y)*1000/paper.offsetWidth
 if(resize){let f=Math.max(.1,1+(dx*l.w+dy*l.h)/(l.w*l.w+l.h*l.h));a.w=l.w*f;a.h=l.h*f}
 else{a.x=l.x+dx;a.y=l.y+dy}
 drag.changed=true;position()
 let g=design.querySelector('[data-id="'+id+'"]')
 g.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+a.angle+' '+a.w/2+' '+a.h/2+') scale('+a.w/100+' '+a.h/100+')')
}
view.onpointerup=view.onpointercancel=()=>{if(drag?.changed)save();drag=null}
function modal(title,actions=[],info=''){
 dlg.innerHTML='<h2>'+title+btn('dismiss','x','Close')+'</h2>'+info+actions.map(([text],i)=>'<button class="wide outline" id="action'+i+'">'+text+'</button>').join('')
 on('dismiss',()=>dlg.close());actions.forEach(([,fn],i)=>on('action'+i,()=>{dlg.close();fn()}));refresh();dlg.showModal()
}
const tabs={Shapes:'shapes',Text:'type',Upload:'cloud-upload',Designs:'layout-template',AI:'sparkles'}
function show(tab){
 panel=tab;lib.hidden=!tab
 $('nav').innerHTML=Object.entries(tabs).map(([n,i])=>'<button class="'+(n===tab?'active':'')+'" id="tab'+n+'">'+icon(i)+n+'</button>').join('')
 for(let n in tabs)on('tab'+n,()=>n==='AI'?connect():show(panel===n?'':n))
 lib.innerHTML='<h2>'+tab+btn('hide','x','Collapse')+'</h2><div id=options></div>';on('hide',()=>show(''))
 let box=el('options')
 if(tab==='Shapes'){
 box.innerHTML='<input id=search placeholder="Search shapes"><div id=results></div>'
 function search(){
 let names=Object.keys(shapes),q=el('search').value.toLowerCase()
 el('results').innerHTML=Object.entries(shapeGroups).map(([t,group])=>{
 let list=group.filter(n=>n.toLowerCase().includes(q))
 return list.length?'<h3>'+t+'</h3><div class=tiles>'+list.map(n=>'<button title="'+n+'" id="shape'+n+'">'+thumb(layer(n,0,0,1,1,colors[names.indexOf(n)%colors.length]))+'</button>').join('')+'</div>':''}).join('')||'<p>No matching shapes</p>'
 names.forEach((n,i)=>{if(el('shape'+n))on('shape'+n,()=>add(layer(n,400,400,200,200,colors[i%colors.length])))})
 }
 el('search').oninput=search;search()
 }
 if(tab==='Text'){
 box.innerHTML='<input id=words maxlength=150 placeholder="Type something"><p>Pick a style to add text</p>'
 for(let font of fontNames){
 let l={...layer(font,250,400,500,180),font}
 let b=document.createElement('button');b.className='wide outline';b.title=font;b.innerHTML=thumb(l).replace('viewBox','style="width:130px;height:45px" preserveAspectRatio="none" viewBox');b.onclick=()=>{
 let name=el('words').value.trim()||'Hello',bb=fonts[font].getPath(name,0,0,100).getBoundingBox()
 let ratio=(bb.x2-bb.x1)/(bb.y2-bb.y1)||1,w=Math.min(660,220*ratio),h=w/ratio
 add({...l,id:crypto.randomUUID(),name,x:(1000-w)/2,y:(1000-h)/2,w,h})};box.append(b)}
 }
 if(tab==='Upload'){box.innerHTML='<button class="wide drop" id=browse>'+icon('image-plus')+'Choose an image</button><p>Drop a picture anywhere or paste it with Ctrl + V. Select Trace image to make a single-color cut layer.</p>';on('browse',()=>el('upload').click())}
 if(tab==='Designs'){
 box.innerHTML='<button class="wide outline" id=blank>New blank mat</button><button class="wide outline" id=sample>Good vibes</button><button class="wide outline" id=load>Open project</button><p>Switching designs replaces the canvas. Save a project copy from File to keep it.</p>'
 on('blank',blank);on('sample',()=>{d=demo();save()});on('load',()=>el('upload').click())
 }
 refresh()
}
function blank(){d={title:'Untitled',size:12,layers:[]};save()}
function connect(){
 modal('Connect AI',[['ChatGPT direct connection',setupChatGpt],['Claude Desktop or local MCP',setupMcp],['Paste a design from chat',()=>pasteDesign()]],'<p>Connect an assistant to edit this canvas. Try asking it to trace a picture, add text and show a preview.</p>')
}
async function setupChatGpt(){
 const {mcpServers:{CutBloom:config}}=await api('setup')
 const command='"'+config.command.replaceAll('\\','/')+'" "'+config.args[0].replaceAll('\\','/')+'" --chatgpt'
 modal('Connect ChatGPT',[['Copy local MCP command',async()=>{await navigator.clipboard.writeText(command);toast('Command copied')}]],'<p>Use the command below with an OpenAI Secure MCP Tunnel. In ChatGPT, add CutBloom as a custom MCP server using that tunnel. Then select CutBloom in chat, attach a picture and ask ChatGPT to import it.</p><textarea readonly aria-label="CutBloom MCP command">'+esc(command)+'</textarea><p>Setup requires a tunnel ID, a runtime key and custom MCP permissions. See the ChatGPT setup guide in the CutBloom GitHub repository.</p>')
}
function pasteDesign(raw=''){
 modal('Design with AI',[], '<p>Copy the instructions into your chat, then describe your design or attach a picture. Paste the JSON reply below.</p><button id=copyPrompt class="wide outline">Copy instructions</button><textarea id=reply aria-label="AI design" placeholder="Paste the design here"></textarea><p role=alert id=problem></p><button id=review class="wide primary">Preview design</button>')
 el('reply').value=raw
 on('copyPrompt',async()=>{
 const prompt='Create editable CutBloom art from my request or picture. Return only JSON like {"layers":[{"name":"Heart","x":250,"y":250,"w":500,"h":500,"color":"#ff3366","angle":0}]}. Use a 1000 by 1000 square, top-left origin, numeric coordinates and sizes, degrees, hex colors, bottom layer first. Each name must be a shape ('+Object.keys(shapes).join(', ')+'), or text with a font field (' + fontNames.join(', ') + '), or a custom shape with a path field (closed SVG path data in local 0 to 100 coordinates). At most 80 layers. Keep artwork inside the mat. If no subject is provided ask me for one.'
 try{await navigator.clipboard.writeText(prompt);el('copyPrompt').textContent='Copied'}catch{el('reply').value=prompt;el('reply').select()}
 })
 on('review',()=>{
 try{
 const raw=el('reply').value.trim()
 if(raw.length>500000)throw Error('Use a smaller design.')
 const input=JSON.parse(raw.replace(/^`{3}(json)?\s*/i,'').replace(/`{3}$/,''))
 if(!Array.isArray(input?.layers)||!input.layers.length||input.layers.length>80)throw Error('Use a design with 1 to 80 layers.')
 const items=input.layers.map((v,i)=>{
 const bad=()=>{throw Error('Check the name, shape, color and dimensions of layer '+(i+1)+'.')}
 if(!v||typeof v.name!=='string'||!v.name.trim()||v.name.length>150||typeof v.color!=='string'||!/^#[a-f0-9]{6}$/i.test(v.color))bad()
 let {name,x,y,w,h,color,angle=0,font,path}=v
 if(![x,y,w,h,angle].every(n=>Number.isFinite(n)&&Math.abs(n)<=5000)||w<1||h<1)bad()
 const item=layer(name,x,y,w,h,color,angle)
 if(path!==undefined){
 if(typeof path!=='string'||!/^M[MmLlCcQqZzHhVvSsAaTtEe0-9+., \n-]+$/i.test(path))bad()
 item.path=path
 }else if(font!==undefined){if(!fontNames.includes(font))bad();item.font=font}
 else if(!Object.hasOwn(shapes,name))bad()
 return item
 })
 const preview=render({...d,layers:items},fonts).replace('<svg ','<svg style="width:100%;height:260px" ')
 dlg.close()
 modal('Preview design',[['Add to current mat',()=>{d.layers.push(...items);id=null;save()}],['Replace current design',()=>{d.layers=items;id=null;save()}],['Back',()=>pasteDesign(raw)]],preview+'<p>'+items.length+' editable layers. You can undo either change.</p>')
 }catch(e){el('problem').textContent=e instanceof SyntaxError?'Paste the full JSON reply, including both braces.':e.message}
 })
}
async function setupMcp(){
 let cfg=JSON.stringify(await api('setup'),null,2)
 modal('Connect AI',[['Copy configuration',async()=>{await navigator.clipboard.writeText(cfg);toast('Copied')}]],'<p>Keep CutBloom running. Add this MCP server to your local AI client’s configuration and restart the client.</p><textarea readonly>'+esc(cfg)+'</textarea><p>Try “Show my canvas and add a gold star in the upper left.” Connected clients can read and edit this project. Use Undo to reverse edits.</p><p>Cloud clients need a secure HTTPS bridge. See README for details.</p>')
}
async function upload(file){
 if(!file)return
 if(file.name.endsWith('.json')){let next=JSON.parse(await file.text());d=next;id=null;await save();return}
 let image=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})
 let a=await api('picture',{image})
 add({...layer('Image',(1000-a.w)/2,(1000-a.h)/2),...a})
}
async function trace(l){
 modal('Trace image',[],'<div id=result></div>Threshold<input id=level type=range min=1 max=254 value=150><label><input type=checkbox style="width:auto" id=invert> Invert</label><button class="primary wide" id=apply>Replace with cut path</button>')
 let next,seq=0
 async function update(){
 let n=++seq;el('apply').disabled=true
 try{let {path}=await api('trace',{image:l.image,threshold:+el('level').value,invert:el('invert').checked})
 if(n!==seq||!dlg.open)return
 next={...l,image:undefined,path,name:'Trace'};el('result').innerHTML=thumb(next).replace('<svg','<svg style="width:100%;height:230px"');el('apply').disabled=false}
 catch(e){if(el('result'))el('result').textContent=e.message}
 }
 el('level').onchange=el('invert').onchange=update;on('apply',()=>{Object.assign(l,next);dlg.close();save()});update()
}
function download(ext,data,type){
 let a=document.createElement('a');a.download=d.title+'.'+ext;a.href=URL.createObjectURL(type?new Blob([data],{type}):data);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function png(){
 let img=new Image(),c=document.createElement('canvas');c.width=c.height=3000
 img.onload=()=>{c.getContext('2d').drawImage(img,0,0,3000,3000);c.toBlob(b=>download('png',b));URL.revokeObjectURL(img.src)}
 img.src=URL.createObjectURL(new Blob([render(d,fonts)],{type:'image/svg+xml'}))
}
on('fileMenu',()=>modal('File',[['New blank mat',blank],['Open project or picture',()=>el('upload').click()],['Save project copy',()=>download('json',JSON.stringify(d),'application/json')],['Restore sample',()=>{d=demo();save()}]]))
async function cut(){
 toast('Merging visible colors…')
 let result=await api('cut',{rev})
 download('cut.svg',result.svg,'image/svg+xml')
 toast('Cut SVG ready')
}
on('exportBtn',()=>modal('Export design',[['Cut SVG · merge by color',cut],['Layered SVG · keep separate',()=>download('svg',render(d,fonts),'image/svg+xml')],['Download PNG · 3000 px',png]],'<p>Cut SVG traces each visible color and clips to the mat. Fine details may change. Layered SVG keeps overlaps and converts text to paths. Preview before cutting.</p>'+(d.layers.some(l=>l.image&&!l.hidden)?'<p>Photos remain embedded. Trace images first for cutting.</p>':'')))
on('ai',connect);on('undo',()=>save('undo'));on('redo',()=>save('redo'))
on('grid',()=>{design.classList.toggle('grid');el('grid').classList.toggle('active')})
on('minus',()=>{zoom=Math.max(.3,zoom-.1);fit()});on('plus',()=>{zoom=Math.min(4,zoom+.1);fit()});on('fit',()=>{zoom=1;fit()})
el('project').onchange=e=>{d.title=e.target.value||'Untitled';save()}
el('upload').onchange=e=>{upload(e.target.files[0]);e.target.value=''}
window.ondragover=e=>e.preventDefault();window.ondrop=e=>{e.preventDefault();upload(e.dataTransfer.files[0])};window.onpaste=e=>{
 if(dlg.open||['INPUT','TEXTAREA'].includes(e.target.tagName))return
 const text=e.clipboardData.getData('text/plain').trim()
 if(e.clipboardData.files.length)upload(e.clipboardData.files[0])
 else if(/^<svg[\s>]/i.test(text))upload(new File([text],'art.svg',{type:'image/svg+xml'}))
 else if(text.includes('"layers"'))pasteDesign(text)
}
window.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&!dlg.open){e.target.blur();return}
 if(dlg.open||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return
 let ctrl=e.ctrlKey||e.metaKey
 if(ctrl&&e.key.toLowerCase()==='z'){e.preventDefault();el(e.shiftKey?'redo':'undo').click()}
 if(e.key==='Escape')choose()
 if(current()&&['Delete','Backspace'].includes(e.key))el('del').click()
 if(current()&&ctrl&&e.key==='d'){e.preventDefault();el('dup').click()}
}
async function init(){
 await Promise.all(Object.entries(fontFiles).map(async([name,f])=>fonts[name]=opentype.parse(await (await fetch(f+'-latin-400-normal.woff')).arrayBuffer())))
 accept(await api('state'));show(panel);new ResizeObserver(fit).observe(view)
 setInterval(async()=>{if(!busy&&!drag&&!dlg.open&&!$('input:focus')){let old=rev,s=await api('state?rev='+rev);if(!busy&&!drag&&old===rev&&s.d){accept(s);toast('Canvas updated')}}},1000)
}
init()
