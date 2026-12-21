import sharp from 'sharp'

const byteLimit=12*1024*1024
const supported=new Set(['jpeg','png','webp','gif','avif'])

export async function downloadPicture(file,request=fetch){
 const url=new URL(file.download_url)
 const domain=url.hostname==='oaiusercontent.com'||url.hostname.endsWith('.oaiusercontent.com')
 const legacy=url.hostname==='oaidalleapiprodscus.blob.core.windows.net'
 if(url.protocol!=='https:'||url.port||url.username||url.password||(!domain&&!legacy)){
  throw Error('Select an actual ChatGPT image attachment.')
 }
 const response=await request(url,{redirect:'error',signal:AbortSignal.timeout(25000)})
 if(!response.ok||!response.body)throw Error('The attachment could not be downloaded. Attach it again.')
 if(Number(response.headers.get('content-length'))>byteLimit)throw Error('Choose an image under 12 MB.')
 const reader=response.body.getReader(),chunks=[]
 let length=0
 try{
  while(true){
   const {value,done}=await reader.read()
   if(done)break
   length+=value.length
   if(length>byteLimit){await reader.cancel();throw Error('Choose an image under 12 MB.')}
   chunks.push(value)
  }
 }finally{reader.releaseLock()}
 const image=Buffer.concat(chunks)
 const info=await sharp(image,{limitInputPixels:40000000}).metadata().catch(()=>null)
 if(!supported.has(info?.format))throw Error('Attach a PNG, JPEG, WebP, GIF or AVIF picture.')
 return image
}
