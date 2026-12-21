import assert from 'node:assert/strict'
import {game,play,view,bot} from './engine.mjs'
import {service} from './service.mjs'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
for(let n=0;n<100;n++){
 const g=game(0)
 assert.equal(g.stock.length,48)
 for(const p of g.players)assert.equal(new Set(p.cols.flat()).size,28)
 for(let t=0;t<300000;t+=1050)bot(g,t)
 const all=[...g.stock,...g.used,...(g.card?[g.card]:[])]
 for(const p of g.players){
  const cards=p.cols.flat()
  p.f.forEach((r,i)=>{for(let k=1;k<=r;k++)cards.push(i*16+k)})
  assert.equal(new Set(cards).size,cards.length)
  all.push(...cards)
 }
 assert.equal(all.length,104)
 for(const c of all)assert.equal(all.filter(x=>x===c).length,2)
}
const g=game(0)
for(const p of g.players)p.cols=[[18],[],[],[],[],[],[]]
g.stock=[1,1]
assert(play(g,0,{op:'flip',v:0},0))
const take={op:'move',from:-1,at:0,to:-2,v:1,rev:0}
assert(play(g,1,take,1))
assert(!play(g,0,take,2))
assert(!play(g,0,{op:'flip',v:2},799))
assert(play(g,0,{op:'flip',v:2},800))
assert(play(g,1,{op:'touch',from:-1,v:3},810))
assert.equal(g.players[1].lock,3810)
assert(play(g,0,{...take,v:3,to:-1},820))
assert.equal(view(g,0,300000).result,0)
const api=service()
api.comment('a','1','sh');api.comment('b','2','sh')
assert.equal(api.request('b').state.me,1)
assert.equal(api.request(null).state.me,-1)
assert(!('stock' in api.request('a').state))
const html=readFileSync('index.html','utf8')
assert.equal(JSON.parse(readFileSync('fast-card.json')).html,html)
const nodes={},listeners={},box={structuredClone,setInterval(){},performance,document:{
 getElementById:id=>nodes[id]??={textContent:''},addEventListener:(k,f)=>listeners[k]=f}}
box.parent=box.window=box
const run=code=>vm.runInNewContext(code,box)
run(html.split('<script>')[1].split('</script>')[0])
run('local.players[0].cols=[[18],[],[],[],[],[],[]];local.card=1;local.v++;sync()')
const e={button:0,pointerId:1,clientX:20,clientY:20,preventDefault(){},target:{closest:q=>q==='.card'?{dataset:{j:-1,k:0,c:1}}:null}}
listeners.pointerdown(e);box.onpointerup(e)
assert.equal(run('s.players[0].cols[0][1]'),1)
listeners.pointerdown(e)
assert.equal(run('s.players[0].f[0]'),1)
run('local.card=1;local.v++;sync()')
listeners.pointerdown(e)
assert(run('s.players[0].lock>Date.now()'))
const instant=service()
instant.comment('a','01','sc')
assert.equal(instant.request('a').state,null)
instant.comment('a','02','sh')
instant.comment('a','03','sc')
assert(instant.request('a').waiting)
instant.comment('a','04','c')
assert(!instant.request('a').waiting)
instant.comment('a','05','s')
assert.equal(instant.request('a').state.me,0)
const pair=service()
pair.comment('a','11','sh');pair.comment('b','12','s')
assert.equal(pair.request('b').state.me,1)
assert.equal(pair.request('a').state.me,0)
const switcher=service()
switcher.comment('a','21','sh');switcher.comment('a','22','s')
assert.equal(switcher.request('a').state.me,0)
const out=[],dom={},hooks={}
const embedded={parent:{},window:{addEventListener:(k,f)=>hooks[k]=f},
 Date:{now:()=>10000},setTimeout(){},setInterval(){},structuredClone,document:{
 getElementById:id=>dom[id]??={},addEventListener:(k,f)=>hooks[k]=f}}
const evaluate=code=>vm.runInNewContext(code,embedded)
evaluate(html.split('<script>')[1].split('</script>')[0])
const link={postMessage:m=>out.push(m)}
const handshake={source:embedded.parent,origin:'https://subsocial.net',data:'subsocial:topic-relay:v1',ports:[link]}
hooks.message({...handshake,origin:'https://example.org'})
assert.equal(out.length,0)
hooks.message(handshake)
assert.equal(out[0].action,'state')
const reply=(i,state,waiting=false)=>link.onmessage({data:{requestId:out[i].requestId,match:state?'room':null,state,waiting}})
reply(0,null,true)
assert(dom.note.textContent.includes('取消'))
evaluate('pollAt=earliest=0;pump()')
reply(1,instant.request('a').state)
evaluate("earliest=0;send({op:'flip',v:0})")
assert.equal(out[2].action,'event')
assert.equal(out[2].data.match,'room')
assert.equal(out[2].data.op,'flip')
console.log('PASS')
