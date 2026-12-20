export const repository='https://github.com/subsocial-net/Fast-Card'
export const matches=url=>typeof url==='string'&&url.trim().replace(/\/$/,'').toLowerCase()===repository.toLowerCase()
export function mount(container,url,reviewed,request){
 if(!matches(url)||typeof reviewed?.html!=='string')throw Error('Unsupported package')
 const frame=document.createElement('iframe')
 frame.title='Fast Card'
 frame.setAttribute('sandbox','allow-scripts')
 frame.referrerPolicy='no-referrer'
 frame.style.cssText='display:block;border:0;width:100%;height:min(90vh,840px)'
 let port,busy=false,closed=false
 const queue=[]
 function connect(e){
  if(port||e.source!==frame.contentWindow||e.origin!=='null'||e.data!=='fast-card:ready'||!e.ports[0])return
  port=e.ports[0]
  port.onmessage=async({data})=>{
   if(!data||typeof data!=='object')return
   if(busy&&(!data.action||queue.length>=8))return
   queue.push(data)
   if(busy)return
   busy=true
   while(queue.length&&!closed){
    const {key,action}=queue.shift()
    try{port.postMessage(await request({key,action}))}
    catch{port.postMessage({error:true})}
   }
   busy=false
  }
  port.postMessage({linked:true})
 }
 if(request)window.addEventListener('message',connect)
 frame.srcdoc=reviewed.html
 container.replaceChildren(frame)
 return ()=>{closed=true;window.removeEventListener('message',connect);port?.close();frame.remove()}
}
