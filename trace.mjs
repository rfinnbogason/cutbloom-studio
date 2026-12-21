import sharp from 'sharp'
import tracer from 'imagetracerjs'

export async function traceMask(source, resolution, units, threshold, invert=false){
  const {data,info}=await sharp(source,{limitInputPixels:40000000})
    .flatten({background:'white'}).resize(resolution,resolution,{fit:'fill'})
    .toColourspace('srgb').ensureAlpha().raw().toBuffer({resolveWithObject:true})
  for(let i=0;i<data.length;i+=4){
    const light=(299*data[i]+587*data[i+1]+114*data[i+2])/1000
    const value=(invert?light>=threshold:light<threshold)?0:255
    data[i]=data[i+1]=data[i+2]=value
  }
  const options=tracer.checkoptions({
    pal:[{r:0,g:0,b:0,a:255},{r:255,g:255,b:255,a:255}],
    colorquantcycles:1,pathomit:8,ltres:0.5,qtres:0.5,
    scale:units/resolution,roundcoords:3,strokewidth:0
  })
  const traced=tracer.imagedataToTracedata({data,width:info.width,height:info.height},options)
  return traced.layers[0].map((p,i)=>p.ishole?'':tracer.svgpathstring(traced,0,i,options).match(/\bd="([^"]*)"/)?.[1]||'').filter(Boolean).join(' ')
}
