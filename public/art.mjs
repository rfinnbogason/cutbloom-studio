import {collections} from './catalog.mjs'
export const teal='#10796c',pink='#f56585',gold='#ffb933',orange='#ff763e',purple='#a588df'
function radial(n,r,curve=false){
 let path=''
 for(let i=0;i<n*2;i++){let a=i*Math.PI/n, l=i%2?r:50
 path+=(i?curve&&i%2?' Q50 50 ':' L':'M')+(50+l*Math.sin(a))+' '+(50-l*Math.cos(a))}
 return path+'Z'
}
function flower(n){
 return Array.from({length:n},(_,i)=>'<ellipse cx="50" cy="26" rx="'+(n===6?17:12)+'" ry="26" transform="rotate('+360*i/n+' 50 50)"/>').join('')+'<circle cx="50" cy="50" r="19" fill="'+gold+'"/>'
}
export const shapes={
 Daisy:flower(8), Bloom:flower(6),Leaf:'M0 100Q-4 4 100 0Q98 94 14 99L69 33Z',
 Heart:'M50 96C-52 28 30 -23 50 19C70 -23 152 28 50 96Z',
 Star:radial(5,24),Sparkle:'M50 0Q55 45 100 50Q55 55 50 100Q45 55 0 50Q45 45 50 0',
 Sun:radial(15,38),Moon:'M75 5A49 49 0 1 0 98 72A43 43 0 0 1 75 5Z',
 Bolt:'M54 0H92L59 39H92L18 100L39 55H7Z',
 Circle:'<circle cx="50" cy="50" r="50"/>',Square:'M0 0H100V100H0Z',Triangle:'M50 3L100 97H0Z',
 Arch:'M0 100V50A50 50 0 0 1 100 50V100Z',Diamond:'M50 0L100 50L50 100L0 50Z',Plus:'M34 0H66V34H100V66H66V100H34V66H0V34H34Z'}
Object.assign(shapes,...Object.values(collections))
export const shapeGroups={Nature:['Daisy','Bloom','Leaf',...Object.keys(collections.Nature)], Favorites:['Heart','Star','Sparkle','Sun','Moon','Bolt'], Basics:['Circle','Square','Triangle','Arch','Diamond','Plus'],...Object.fromEntries(Object.entries(collections).filter(([name])=>name!=='Nature').map(([name,group])=>[name,Object.keys(group)]))}
export const colors=[pink,orange,teal,pink,gold,purple,gold,purple,orange,teal,pink,gold,purple,teal,orange]
export function layer(name,x=400,y=400,w=200,h=w,color=teal,angle=0){return {id:crypto.randomUUID(),name,x,y,w,h,color,angle}}
export function demo(){return {title:'Good vibes',size:12,layers:[
 layer('Daisy',76,180,165,165,orange,12),layer('Bloom',775,622,153,153,pink,16),
 layer('Leaf',745,244,112,112,teal,5),layer('Leaf',110,624,91,91,teal,180),
 layer('Sparkle',703,89,92,104,gold),layer('Sparkle',106,462,73,87,pink),layer('Sparkle',376,810,76,81,gold),
 layer('Heart',803,407,89,82,orange,15),
 {...layer('Good',267,191,447,299,pink,-8),font:'Script'},{...layer('Vibes',218,468,539,322,teal,-8),font:'Script'}
]}}
export function content(l,fonts){
 if(l.image)return '<image width="100" height="100" preserveAspectRatio="none" href="'+l.image+'"/>'
 if(l.path)return '<path fill-rule="evenodd" d="'+l.path+'"/>'
 if(!l.font&&Object.hasOwn(shapes,l.name)){let s=shapes[l.name];return s.startsWith('<')?s:'<path d="'+s+'"/>'}
 let p=fonts[l.font||'Script'].getPath(l.name,0,0,100),b=p.getBoundingBox()
 return '<path transform="scale('+100/(b.x2-b.x1||1)+' '+100/(b.y2-b.y1||1)+') translate('+(-b.x1)+' '+(-b.y1)+')" d="'+p.toPathData(2)+'"/>'
}
export function render(d,fonts,preview=false){
return '<svg xmlns="http://www.w3.org/2000/svg" width="'+d.size+'in" height="'+d.size+'in" viewBox="0 0 1000 1000">'+d.layers.filter(l=>!l.hidden).map(l=>'<g '+(preview?'data-id="'+l.id+'"':'')+' fill="'+l.color+'" transform="translate('+l.x+' '+l.y+') rotate('+l.angle+' '+l.w/2+' '+l.h/2+') scale('+l.w/100+' '+l.h/100+')">'+content(l,fonts)+'</g>').join('')+'</svg>'
}
