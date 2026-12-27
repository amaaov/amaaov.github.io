const test=require('node:test')
const assert=require('node:assert/strict')
global.window={}
require('./records.js')
require('./graph.js')
const graph=window.network(window.holdingAtlas)

test('rank repeated mentions and vary both filters without editing raw counts',()=>{
  const questions=(filter,strict)=>graph.search('','Question',filter,strict)
  assert.equal(questions('repeat').length,47)
  assert.equal(questions('faint').length,17)
  assert.deepEqual(questions('repeat',true),['Q42','Q50','Q47','Q61'])
  assert.equal(questions('faint',true).length,14)
  assert.ok(graph.match('Q61','repeat') && graph.match('Q61','faint'))
  assert.deepEqual(graph.signals.Q61,[3,1,0])
  assert.equal(graph.search('Q80','','all')[0],'Q80')
  assert.deepEqual(graph.search('zz-nothing','Question','all'),[])
})

test('paths keep direction and use the minimum number of hops',()=>{
  assert.equal(graph.path('Q80','Q91')[0].out,true)
  assert.equal(graph.path('Q91','Q80')[0].out,false)
  assert.deepEqual(graph.path('Q80','Q80'),[])
  assert.equal(graph.path('Q83','file:drop_zero.txt').length,1)
  const small=window.network({version:1,nodes:{a:[],b:[],c:[],d:[],e:[]},signals:{},
    edges:[['a','b','link'],['b','c','link'],['c','d','link'],['d','a','link']]})
  assert.equal(small.path('a','c').length,2)
  assert.equal(small.path('a','e'),null)
})

test('no evidence score is inferred from filenames, references or editorial proposals',()=>{
  assert.equal(graph.signals['ref:Kac'],undefined)
  assert.deepEqual(graph.signals.Q80,[1,1,8])
  assert.equal(graph.adj.get('Q61').filter(e=>e.kind==='context for'&&e.out).length,0)
  assert.ok(graph.adj.get('Q61').some(e=>e.kind==='compare duration floors'))
})
