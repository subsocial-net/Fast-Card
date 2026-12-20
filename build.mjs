import {readFileSync as read,writeFileSync as write} from 'node:fs'
const html=read('template.html','utf8').replace('/*ENGINE*/',()=>read('engine.mjs','utf8').split('export {')[0])
write('index.html',html)
write('fast-card.json',JSON.stringify({html}))
