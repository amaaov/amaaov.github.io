// Run the actual inline browser script against a minimal event/DOM harness.
// This checks UI logic and generated markup. A browser is needed for pixel-level QA.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const doc=readFileSync(new URL('../arithmetic.html',import.meta.url),'utf8')
const script=doc.match(/<script>([\s\S]+?)<\/script>/)[1]
const elMap=new Map()
class Element{
 constructor(){this.listeners={};this.innerHTML='';this.value='';this.checked=false;this.hidden=false;this.dataset={}}
 addEventListener(type,f){this.listeners[type]=f}
 querySelector(){return null}
 querySelectorAll(){return []}
 scrollIntoView(){}
 focus(){}
 remove(){}
 appendChild(){}
 click(){}
}
for(const m of doc.matchAll(/<[^<>]*?\bid="([^"]+)"[^<>]*>/g)){
 const e=new Element();e.value=m[0].match(/value="([^"]*)"/)?.[1]||''
 e.hidden=m[0].includes(' hidden')
 elMap.set(m[1],e)
}
const elem=id=>{assert(elMap.has(id),'Unknown element '+id);return elMap.get(id)}
const dom=new Element();dom.getElementById=elem;dom.createElement=()=>new Element();dom.body=new Element()
let downloads=[]
const ctx={document:dom,setTimeout:()=>{},URL:{createObjectURL:blob=>{downloads.push(blob);return 'blob:'}},Blob,URLSearchParams,console}
runInNewContext(script,ctx)
const click=data=>dom.listeners.click({target:{closest:()=>({dataset:data})}})
const ev=()=>elem('inputs').listeners.input()
const visible=()=>{assert.equal(elem('error').hidden,true,elem('error').textContent);assert(!elem('result').hidden)}
const html=id=>elem(id).innerHTML
visible()
assert.match(html('summary'),/2 unmatched returns/)
click({k:'8'});visible();assert.match(html('summary'),/96 = 4 × 24/)
let pages=0
for(let i=0;i<13;i++){
 click({ex:String(i)});visible()
 for(let tab of ['flow','factors','rule','loss']){
  click({tab});visible();const outputs=html('view')+html('summary')+html('scales')
  assert(outputs.length>450)
  assert(!/NaN|undefined|\[object Object\]|Infinity/.test(outputs),String(i)+' '+tab)
  pages++
 }
}
click({ex:'3'});click({rotation:'[513]'});visible();assert.match(html('summary'),/9 = 1 × 9/)
click({ex:'3'});click({swap:'2'});visible();assert.equal(elem('a').value,'531')
click({ex:'11'});visible();assert.match(html('view'),/1 of 4/)
click({shift:'1',flip:'0'});visible();assert.match(html('summary'),/2 unmatched/)
click({ex:'12'});visible()
dom.listeners.change({target:{id:'which',value:'1'}})
assert.match(html('view'),/value="1" selected/)
elem('a').value='2[22]';ev();visible();assert.match(html('view'),/No scheduled release/)
dom.listeners.change({target:{id:'keep',checked:false}})
assert.match(html('view'),/Active inventory/)
elem('a').value='[0]';ev();assert(!elem('error').hidden)
elem('a').value='5(2,4)1';ev();visible()
elem('csv').listeners.click();elem('json').listeners.click()
assert.equal(downloads.length,2)
assert.equal(JSON.parse(await downloads[1].text()).score.props,3)
assert.equal((await downloads[0].text()).trim().split('\n').length,9)
console.log(pages+' view/preset combinations, swap, phase change, hold, loss, syntax recovery and exports passed in the DOM harness.')
