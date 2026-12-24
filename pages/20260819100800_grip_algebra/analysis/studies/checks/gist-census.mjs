// Inputs are the three pinned GitHub API responses in tutorial, records, list order.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { scheduleEvents } from '../../../siteswap.js'
import { profile, census } from './dwell.mjs'

const versions=[
  ['0ba12f4b61e02b8e7c8d13f8052a3bf8','a8bf808bcf1fd1125b31e38a79eee848f90ff7fa'],
  ['5c8d40bcd5d489c11d260397a6860dcd','17de152fa29debf0aa1b8b4cc86b86cd0dba46a5'],
  ['8647059','8a7bd7c512ea9211f346102b0f3b75b29327c38a'],
]
const [tutorial,practice,list]=versions.map(([id,rev],i)=>{
  const g=JSON.parse(readFileSync(process.argv[i+2],'utf8'))
  assert.equal(g.id,id)
  assert.equal(g.history[0].version,rev)
  assert.equal(Object.keys(g.files).length,1)
  const [file]=Object.values(g.files)
  assert.ok(!file.truncated && Buffer.byteLength(file.content)===file.size)
  return file.content.trimEnd().split(/\r?\n/)
})

const rejected=new Map()
const cache=new Map(),ledger=[],groups={tutorial:[],practice:[],list:[]}
function inspect(word){
  if(cache.has(word)) return cache.get(word)
  // Older transition wrappers, prose, explicit hold/throw modifiers and
  // standalone punctuation are outside the chosen notation.
  if(!/^[0-9a-dxLR!*,()[\]]+$/.test(word)||/\([0-9a-d]+\)/.test(word)) return 'syntax'
  try { scheduleEvents(word,true,0) } catch (error) {
    const reason=error.message.replace(/ at beat [0-9]+$/,'')
    if(!['no prop available','prop landing with no toss','unexpected end of siteswap',
      'siteswap ball count must be a positive integer'].includes(reason)) throw error
    rejected.set(word,reason)
    return 'scheduler'
  }
  const row=profile(word) // Never classify a failed cross-check as an exclusion.
  cache.set(word,row)
  return row
}
function add(source,line,index,word,declared){
  const row=inspect(word)
  const status=typeof row==='string'?row:'checked'
  ledger.push({source,line:line+1,index,word,status,reason:rejected.get(word),declared,objects:row.n,
    count:row.count,sign:row.sign,route:row.route})
  if(status==='checked') groups[source].push(row)
  return row
}

const comparisons=[]
tutorial.forEach((line,i)=>{
  const lesson=line.match(/^(\d+)\. Siteswap (\S+)/)
  const links=[...line.matchAll(/!\[(.*?)\]\(https:\/\/jugglinglab\.org\/anim\?[^\s]*?\bpattern=([^;\s]+);/g)]
  assert.equal(links.length,line.split('pattern=').length-1,'tutorial line '+(i+1))
  links.forEach(([,label,word],j)=>{
    const goal=add('tutorial',i,j+1,word)
    if(!lesson||label!=='goal')return
    const title=inspect(lesson[2])
    const match=typeof title==='string'||typeof goal==='string'?'unresolved':
      title.n!==goal.n?'inventory':title.route===goal.route?'route':
      title.count===goal.count?'count':title.sign===goal.sign?'sign':'distinct'
    comparisons.push([Number(lesson[1]),lesson[2],word,title.n,goal.n,match])
  })
})
const records=practice.slice(2)
records.forEach((line,i)=>{
  const trick=line.split('|')[1].trim()
  const token=trick.match(/^((?:\d+ (?:ball|club|ring|poi),? )+)([0-9[(]\S*)/)
  if(token) add('practice',i+2,1,token[2],token[1].split(',').reduce((n,s)=>n+parseInt(s),0))
})
const numbers={Two:2,Three:3,Four:4,Five:5,Six:6,Seven:7}
list.forEach((line,i)=>{
  if(i%3===2)assert.equal(line,'')
  if(i%3!==1)return
  const heading=list[i-1]
  const n=numbers[heading.split(' ')[0]]??Number(heading.match(/(\d) Ball/)[1])
  line.trim().split(/\s+/).forEach((word,j)=>add('list',i,j+1,word,n))
})
if(process.argv.includes('--ledger')) for(const row of ledger) console.error(JSON.stringify(row))
const all=Object.values(groups).flat()
const sources=Object.fromEntries(Object.entries(groups).map(([name,rows])=>{
  const data=ledger.filter(r=>r.source===name)
  return [name,{tokens:data.length,syntax:data.filter(r=>r.status==='syntax').length,
    scheduler:data.filter(r=>r.status==='scheduler').length,...census(rows)}]
}))
// The launch/destination profile must refine each timed observation.
function determines(rows,from,to){
  const values=new Map()
  for(const row of rows){
    if(values.has(row[from]))assert.equal(values.get(row[from]),row[to],row.word)
    values.set(row[from],row[to])
  }
}
for(const key of ['count','sign','clipped','live']) determines(all,'route',key)
const long=all.filter(r=>r.longCount)
determines(long,'count','longCount')
determines(long,'longCount','count')
determines(all,'clipped','count')
function splits(rows,from,to){
  const outputs=new Map()
  for(const row of rows){
    if(!outputs.has(row[from]))outputs.set(row[from],new Set())
    outputs.get(row[from]).add(row[to])
  }
  return [...outputs.values()].filter(s=>s.size>1).length
}
const longDwell={occurrences:long.length,routes:new Set(long.map(r=>r.route)).size,
  counts:new Set(long.map(r=>r.count)).size,shortSigns:new Set(long.map(r=>r.sign)).size,
  longSigns:new Set(long.map(r=>r.longSign)).size,
  shortClassesSplitting:splits(long,'sign','longSign'),
  longClassesMerging:splits(long,'longSign','sign'),
  with423:[...new Set(long.filter(r=>r.sign===cache.get('423').sign).map(r=>r.word))].sort()}
const shared=key=>{
  const sets=Object.values(groups).map(rows=>new Set(rows.map(r=>r[key])))
  return [...sets[0]].filter(k=>sets.every(s=>s.has(k))).length
}
const schedulerErrors=Object.fromEntries([...new Set(rejected.values())].map(reason=>
  [reason,ledger.filter(row=>row.reason===reason).length]))
console.log(JSON.stringify({sources,union:census(all),longDwell,schedulerErrors,
  common:Object.fromEntries(['word','route','count','sign'].map(k=>[k,shared(k)])),
  records:{rows:records.length,catches:records.filter(r=>r.endsWith(' catches |')).length,
    durations:records.filter(r=>/\d+:\d+ \|$/.test(r)).length,
    balanced:records.filter(r=>r.includes('balanced')).length,
    word423:groups.practice.filter(r=>r.word==='423').length},
  disagreements:ledger.filter(r=>r.objects&&r.declared&&r.declared!==r.objects)
    .map(r=>[r.source,r.line,r.index,r.word,r.declared,r.objects]),
  comparisonTotals:Object.fromEntries([...new Set(comparisons.map(r=>r.at(-1)))].map(k=>
    [k,comparisons.filter(c=>c.at(-1)===k).length])),
  comparisons},null,2))
