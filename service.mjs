import {game,play,bot,view,finish} from './engine.mjs'
// One instance per topic, authenticated IDs from the host only.
export function service(){
 let queue=[],ids=[],g,key=0,last=0
 const seen=new Set()
 function tick(t){
  if(g){
   finish(g,t)
   if(g.result===null&&ids.length===1&&t-last>=1050){bot(g,t);last=t}
   if(g.result===null)return
  }
  if(queue.length>=2||queue.some(q=>q.deadline<=t)){
   ids=queue.splice(0,2).map(q=>q.id)
   g=game(t);last=t;key++
  }
 }
 function comment(id,cid,body){
  const t=Date.now()
  tick(t)
  if(!id||!cid||seen.has(cid)||g?.result===null||typeof body!=='string')return
  const cmd=body.trim().toLowerCase()
  if(!['s','sh','sc','c'].includes(cmd))return
  seen.add(cid)
  if(seen.size>4096)seen.delete(seen.values().next().value)
  queue=queue.filter(q=>q.id!==id)
  if(cmd!=='c')queue.push({id,deadline:cmd==='sh'?Infinity:t+(cmd==='s'?15000:0)})
  tick(t)
 }
 function request(id,data={}){
  const t=Date.now()
  tick(t)
  const me=ids.indexOf(id)
  if(g&&me>=0&&data?.key===key&&data.action)play(g,me,data.action,t)
  return {key,waiting:queue.some(q=>q.id===id),state:g?view(g,me,t):null}
 }
 return {comment,request}
}
