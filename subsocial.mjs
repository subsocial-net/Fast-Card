export const repository='https://github.com/subsocial-net/Fast-Card'
export const matches=url=>typeof url==='string'&&url.trim().replace(/\/$/,'').toLowerCase()===repository.toLowerCase()
export function mount(container,url,reviewed,request){
 if(!matches(url)||typeof reviewed?.html!=='string')throw Error('Unsupported package')
 const frame=document.createElement('iframe')
 frame.title='Fast Card'
 frame.setAttribute('sandbox','allow-scripts')
 frame.referrerPolicy='no-referrer'
 frame.style.cssText='display:block;border:0;width:100%;height:min(90vh,840px)'
 // The local adapter mirrors the production Relay v1 envelope.
 if(location.origin!=='https://subsocial.net'||!request)throw Error('Use index.html directly for offline practice')
 let port
 frame.onload=()=>{
  port?.close()
  const ch=new MessageChannel()
  port=ch.port1
  const active=port
  active.onmessage=async({data:m})=>{
   if(!m||typeof m.requestId!=='string'||!['state','event'].includes(m.action))return
   try{
    const result=await request(m.action==='event'?{key:m.data.match,action:m.data}:{})
    active.postMessage({requestId:m.requestId,match:result.key,state:result.state,waiting:result.waiting})
   }catch{active.postMessage({requestId:m.requestId,error:true})}
  }
  frame.contentWindow.postMessage('subsocial:topic-relay:v1','*',[ch.port2])
 }
 frame.srcdoc=reviewed.html
 container.replaceChildren(frame)
 return ()=>{frame.onload=null;port?.close();frame.remove()}
}
