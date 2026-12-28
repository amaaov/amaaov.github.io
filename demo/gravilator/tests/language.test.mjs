import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {compile} from '../compiler.mjs'
import {generate} from '../generate/score.mjs'
import {examples} from '../examples.mjs'
import {convert, parse, fromJSON, rewrite} from '../language.mjs'
import {script,scoreFile,readScore} from '../native.mjs'

const source = `Gravilator.scene(duration: 1.5) do
  # The returning ball
  hand :right, at: [0, 1, -0.5]
  ball :a, hand: :right
  toss :a, from: :right, to: :right, at: 0, flight: 1 # one second
end`

test('conversion preserves comments, data and scene semantics',()=>{
  const ex=convert(source,'elixir')
  assert.match(ex,/^scene\(duration: 1.5\)/)
  assert.match(ex,/\|> hand\(:right,/)
  assert.match(ex,/\|> ball\(:a,/)
  assert.match(ex,/\|> toss\(:a,/)
  assert.doesNotMatch(ex,/Gravilator\./)
  assert.match(ex,/# one second/)
  assert.match(ex,/# The returning ball/)
  assert.deepEqual(parse(ex).rows,parse(source).rows)
  assert.equal(convert(ex,'ruby'),source)
  assert.deepEqual(compile(ex).props,compile(source).props)
  assert.throws(()=>fromJSON('[["scene",null,{}],["system","id",{}]]'))
})

test('incomplete or non-literal input never executes',()=>{
  for (const [needle,replace] of [['1.5','1.5, duration: 2'],['1.5','1e40'],['1.5','01.1'],
    ['0, 1','0,,1'],[':a','"#{exit}"'],['end','end\nexit'],['-0.5','system("id")'],
    ['-0.5','-0.5] + [1'],[':right','missing'],['hand :','hand(:'],['flight:', 'unused:']]){
    assert.throws(()=>compile(source.replace(needle,replace)),/Line /)
  }
})

for(const lang of ['ruby','elixir']) test('native '+lang+' executes every score and agrees with the editor',()=>{
  const generated=['free','root','prime','mirror'].map(mode=>generate({mode,size:20,seed:'72227'}).code)
  const inputs=[source,...Object.values(examples),...generated].map(code=>convert(code,lang))
  // Run every standalone build in the same VM without redefining Score.
  const program=inputs.map((code,i)=>{
    const text=script(code,lang,i===0)
    if(lang==='ruby'||!i) return text
    return text.replace('defmodule Score do','defmodule Score'+i+' do')
      .replace('Score.build()','Score'+i+'.build()')
  }).join('\n')
  const folder=mkdtempSync(join(tmpdir(),'gravilator-'))
  const file=join(folder,'library.'+(lang==='ruby'?'rb':'exs'))
  let run
  try {
    writeFileSync(file,program)
    run=spawnSync(lang,[file],{encoding:'utf8',maxBuffer:24*1024*1024})
  } finally {
    rmSync(folder,{recursive:true})
  }
  assert.equal(run.status,0,run.error?.message ?? run.stderr)
  const outputs=run.stdout.trim().split('\n')
  assert.equal(outputs.length,inputs.length)
  outputs.forEach((json,i)=>{
    const rows=parse(inputs[i]).rows
    assert.deepEqual(JSON.parse(json),rows)
    assert.deepEqual(parse(fromJSON(json)).rows,rows)
  })
})

test('boolean and nil atom names must be quoted across runtimes',()=>{
  for(const name of ['true','false','nil']){
    assert.throws(()=>compile(source.replaceAll(':right',':'+name)),/quoted/)
    assert.equal(compile(source.replaceAll(':right','"'+name+'"')).props[0].hand,name)
  }
})

const pipeline=`scene(duration: 2)
|> hand(:left, at: [0, 1, 0])
|> ball(:a, hand: :left)
|> tosses([
  {:a, from: :left, to: :left, at: 0, flight: 0.75}, # first
  {:a, from: :left, to: :left, at: 1, flight: 0.5}
])`

test('grouped throws preserve order, comments and editable source lines',()=>{
  const ruby=convert(pipeline,'ruby')
  assert.match(ruby,/toss :a, .*flight: 0.75 # first/)
  assert.equal(convert(ruby,'elixir'),pipeline)
  const {rows,lines}=parse(pipeline)
  assert.deepEqual(lines,[1,2,3,5,6])
  const edited=rewrite(pipeline,[[3,['toss','a',{...rows[3][2],flight:0.6}]]],
    [['mesh','gate',{shape:'ring'}]])
  assert.match(edited,/flight: 0.6}, # first/)
  assert.match(edited,/\]\)\n\|> mesh\("gate"/)
  assert.equal(compile(edited).props[0].flights[0].duration,60)
  assert.equal(compile(rewrite(edited,[[3,null],[4,null]])).props[0].flights.length,0)
  assert.equal(compile(rewrite(pipeline,[[4,null]])).props[0].flights.length,1)
  assert.equal(rewrite(pipeline,[[4,['toss','a',rows[4][2]]]]),pipeline.replace('{:a, from: :left, to: :left, at: 1','{"a", from: "left", to: "left", at: 1'))
  assert.match(rewrite(pipeline,[[0,['scene',null,{duration:3}]]]),/^scene\(duration: 3\)/)
})

test('incomplete reductions and arbitrary code fail at the offending source line',()=>{
  for(const [text,line] of [[pipeline.slice(0,-2),4],[pipeline.replace('}, #','} #'),6],
    [pipeline.replace('flight: 0.5','flight: 0'),6],[pipeline.replace('{:a','{System.cmd("a", [])'),5],
    [pipeline.replace('tosses','Enum.map'),4],[pipeline.replace('scene(duration: 2)','scene(duration: 2) do'),1]]){
    assert.throws(()=>compile(text),new RegExp('^Error: Line '+line+' '))
  }
})

test('all converted library scores use local stages and round-trip in order',()=>{
  for(const [name,code] of Object.entries(examples)){
    const elixir=convert(code,'elixir')
    assert.doesNotMatch(elixir,/Gravilator\./,name)
    assert.deepEqual(parse(convert(elixir,'ruby')).rows,parse(code).rows,name)
  }
})

test('a native comprehension feeds the same pipeline and imports as three separate throws',()=>{
  const code=`throws = for beat <- 0..2, do: {:a, from: :left, to: :left, at: beat, flight: 0.7}

scene(duration: 3)
|> hand(:left, at: [-0.3, 1, 0])
|> ball(:a, hand: :left)
|> tosses(throws)`
  const run=spawnSync('elixir',['-e',script(code,'elixir')],{encoding:'utf8'})
  assert.equal(run.status,0,run.error?.message??run.stderr)
  const scene=compile(fromJSON(run.stdout))
  assert.deepEqual(scene.props[0].flights.map(f=>[f.at,f.duration]),[[0,70],[100,70],[200,70]])
  assert.throws(()=>parse(code),/Line 1/)
})

test('saved programs and JSON open as editable scores in the selected format',()=>{
  for(const ruby of [source,...Object.values(examples)]){
    const expected=parse(ruby).rows
    for(const format of ['ruby','elixir','json']){
      const text=scoreFile(ruby,format)
      const restored=readScore(text,format)
      assert.deepEqual(parse(restored).rows,expected)
      if(format!=='json') assert.equal(restored,convert(ruby,format))
    }
  }
  const ex=convert(source,'elixir')
  assert.equal(readScore(script(source,'ruby').replace('key light club ring scarf cotton paper bubble diabolo source pipe grip]', 'key]'),'ruby'),source)
  assert.equal(readScore(script(ex,'elixir').replace(':key, :light, :club, :ring, :scarf, :cotton, :paper, :bubble, :diabolo, :source, :pipe, :grip]', ':key]'),'elixir'),ex)
  assert.equal(readScore(ex,'elixir'),ex)
  assert.equal(readScore(source,'ruby'),source)
  assert.equal(readScore(scoreFile(ex,'ruby').replaceAll('\n','\r\n'),'ruby'),source)
  assert.deepEqual(JSON.parse(scoreFile(ex,'json')),parse(source).rows)
  assert.throws(()=>readScore(ex,'ruby'),/Elixir/)
  assert.throws(()=>readScore('puts "before"\n'+script(source,'ruby'),'ruby'))
  assert.throws(()=>readScore(script(ex,'elixir')+'System.halt()','elixir'))
  assert.throws(()=>readScore(script(source.replace('hand :right','hand dynamic()'),'ruby'),'ruby'))
  assert.throws(()=>readScore('{"broken": true}','json'),/Gravilator/)
  assert.throws(()=>readScore('broken','json'),/JSON/)
  assert.throws(()=>readScore('[null]','json'),/Line 1/)
  assert.throws(()=>readScore('[["scene",null,{"duration":2}],["ball","A",null]]','json'),/Line 2/)
})
