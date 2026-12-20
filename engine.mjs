const suit=c=>c>>4, rank=c=>c%16
function shuffle(a){
 for(let i=a.length-1;i;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function game(now){
 const stock=[], players=[]
 for(let i=0;i<2;i++){
  const deck=shuffle(Array.from({length:52},(_,k)=>16*Math.floor(k/13)+k%13+1))
  const cols=Array.from({length:7},(_,k)=>deck.splice(0,k+1))
  players.push({cols,f:[0,0,0,0],lock:0,rev:0})
  stock.push(...deck)
 }
 return {players,stock:shuffle(stock),used:[],card:null,v:0,next:0,end:now+300000,result:null}
}
function owns(p,c){
 return p.f[suit(c)]>=rank(c)||p.cols.some(a=>a.includes(c))
}
function fits(c,b){
 return b==null?rank(c)===13:rank(b)===rank(c)+1&&(suit(c)%2!==suit(b)%2)
}
function finish(g,t){
 if(g.result!==null)return
 const [a,b]=g.players.map(p=>p.f.reduce((x,y)=>x+y))
 if(a===52||b===52||t>=g.end)g.result=a===b?2:a>b?0:1
}
// from -1 = exposed card, to -1 = foundation, -2 = first legal column
function play(g,i,m,t){
 finish(g,t)
 const p=g.players[i]
 if(!p||g.result!==null||t<p.lock||!m)return false
 const {op,v,from,at,to,rev}=m
 if(op==='flip'){
  if(v!==g.v||t<g.next||!g.stock.length&&!g.used.length)return false
  if(g.card!=null)g.used.push(g.card)
  if(!g.stock.length){g.stock=g.used.reverse();g.used=[]}
  g.card=g.stock.pop();g.next=t+800;g.v++
  return true
 }
 if(op==='follow'){
  if(p.rev!==rev&&p.rev!==rev+1)return false
  const j=p.cols.findIndex(a=>a.at(-1)===m.card)
  if(j<0&&(g.card!==m.card||v!==g.v||from!==-1))return false
  return play(g,i,{op:'move',from:j,at:j<0?0:p.cols[j].length-1,v,rev:p.rev,to:-1},t)
 }
 const shared=from===-1
 if(shared&&(v!==g.v||g.card==null))return false
 if(shared&&owns(p,g.card)){
  p.lock=t+3000
  return true
 }
 if(op!=='move'||rev!==p.rev||![from,at,to].every(Number.isInteger)||
   from< -1||from>6||to< -2||to>6||at<0)return false
 const arr=shared?[g.card]:p.cols[from]
 if(at>=arr.length)return false
 const seq=arr.slice(at),c=seq[0]
 if(!seq.slice(1).every((x,k)=>fits(x,seq[k])))return false
 if(to===-1){
  if(seq.length!==1||p.f[suit(c)]+1!==rank(c))return false
  p.f[suit(c)]++
 }else{
  const dest=p.cols.findIndex((a,j)=>j!==from&&(to===-2||j===to)&&fits(c,a.at(-1)))
  if(dest<0)return false
  p.cols[dest].push(...seq)
 }
 if(shared){g.card=null;g.v++}else arr.splice(at)
 p.rev++;finish(g,t)
 return true
}
function bot(g,t){
 const p=g.players[1]
 const move=(from,at,to)=>play(g,1,{op:'move',v:g.v,rev:p.rev,from,at,to},t)
 for(const [j,a] of p.cols.entries())if(move(j,a.length-1,-1))return
 if(g.card!=null&&!owns(p,g.card)&&t>=g.next-200&&(move(-1,0,-1)||move(-1,0,-2)))return
 for(const [j,a] of p.cols.entries())
  for(let k=1;k<a.length;k++)if(!fits(a[k],a[k-1])&&move(j,k,-2))return
 if(t>=g.next+500)play(g,1,{op:'flip',v:g.v},t)
}
function view(g,i,t){
 finish(g,t)
 const {stock,used,...state}=g
 return structuredClone({...state,left:stock.length+used.length,me:i,time:t})
}
export {game,play,bot,view,finish,owns}
