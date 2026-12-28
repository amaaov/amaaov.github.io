import {recoveries,recoveryScore} from './recovery-examples.mjs'
import {gestures,handStudy} from './hand-examples.mjs'
import {bodyTurns} from './turn-examples.mjs'
import {cascades} from './cascades.mjs'
import {spinExamples} from './spin-examples.mjs'
import {siteswaps} from '../siteswaps.mjs'
import {siteswapScore} from './siteswaps.mjs'
import {materialStudies} from './material-examples.mjs'
import {workshop} from './equipment-examples.mjs'
import {extremes} from './extremes.mjs'
import {studies} from './studies.mjs'
import {pendulums} from './poi-examples.mjs'

const field = `  hand "L", at: [-0.38, 1, 0]
  hand "R", at: [0.38, 1, 0]`

export const examples = {
  Cascade: `Gravilator.scene(duration: 2.4, gravity: 9.81) do
  hand "L", at: [-0.48, 1, 0], release: [-0.22, 1, 0]
  hand "R", at: [0.48, 1, 0], release: [0.22, 1, 0]

  ball "A", hand: "R"
  ball "B", hand: "L"
  ball "C", hand: "R"

  toss "A", from: "R", to: "L", at: 0, flight: 1
  toss "B", from: "L", to: "R", at: 0.4, flight: 1
  toss "C", from: "R", to: "L", at: 0.8, flight: 1
  toss "A", from: "L", to: "R", at: 1.2, flight: 1
  toss "B", from: "R", to: "L", at: 1.6, flight: 1
  toss "C", from: "L", to: "R", at: 2, flight: 1
end`,

  Exchange: `Gravilator.scene(duration: 1.6) do
${field}
  ball "A", hand: "R"
  ball "B", hand: "L"
  # Try 0.79 or 0.81 for A
  toss "A", from: "R", to: "R", at: 0, flight: 0.8
  toss "B", from: "L", to: "L", at: 0.8, flight: 0.8
end`,

  Toss: `Gravilator.scene(duration: 1.5) do
  hand "R", at: [0.3, 1, 0]
  ball "A", hand: "R"
  toss "A", from: "R", to: "R", at: 0, flight: 1
end`,

  Poi: `Gravilator.scene(duration: 5, gravity: 9.81) do
  hand :R, at: [0.3, 1.5, 0]
  poi :P, hand: :R, length: 0.6, angle: 65
end`,

  Duet: `Gravilator.scene(duration: 4) do
${field}
  poi :P, hand: :L, length: 0.45, omega: 12
  ball :A, hand: :R
  toss :A, from: :R, to: :R, at: 0, flight: 1.1
  toss :A, from: :R, to: :R, at: 2, flight: 0.75
end`
}
examples['Fixed hands']=examples.Cascade.replace(/, release: \[.*\]/g,'')

export const descriptions={}
const intro=[
  'Compare six crossing throws with Fixed hands.',
  'Trade the held identity at 0.8 s. Change the first flight to split the catch and release.',
  'A single vertical return isolates the effect of gravity on the apex.',
  'A head released from rest gains speed as it falls. Watch the pull at the bottom.',
  'A rotating tether stays held while the other hand alternates two different throws.',
  'A collision control with exactly the same grip trace as Cascade.'
]
Object.keys(examples).forEach((key,i)=>descriptions[key]={family:'Essentials',group:'Essentials',note:intro[i]})
for(const {name,code,group,note,mixed} of [...extremes,...pendulums,...studies]){
  if(Object.hasOwn(examples,name)) throw new Error('Duplicate example '+name)
  examples[name]=code
  descriptions[name]={mixed,family:group==='Extreme ensembles'?'Extreme':group==='Poi dynamics' ? 'Poi' : 'Studies',group,note}
}

descriptions.Duet.mixed=true
examples['Depth pass']=`Gravilator.scene(duration: 2.4, gravity: 9.81, yaw: 16, pitch: 12, lens: 28, power: 0.6, ambient: 0.17) do
  light :Rose, type: :point, color: "ff7257", intensity: 1.4, position: [-0.75, 1.6, 0.55]
  light :Ice, type: :spot, color: "69cbff", intensity: 2, position: [0.85, 2.7, 0.6], direction: [-0.85, -0.7, -0.6], cone: 38
  hand :Near, at: [0.55, 1, 1.1]
  hand :Far, at: [-0.55, 1, -1.1]
  ball :A, hand: :Near, radius: 0.095
  ball :B, hand: :Far, radius: 0.095
  toss :A, from: :Near, to: :Far, at: 0, flight: 1
  toss :B, from: :Far, to: :Near, at: 0.2, flight: 0.8
  toss :A, from: :Far, to: :Near, at: 1.2, flight: 1
  toss :B, from: :Near, to: :Far, at: 1.4, flight: 0.8
  mesh :Hoop, shape: :ring, position: [0, 2, 0], radius: 0.54, color: "85b8ef", metallic: 0.6
  key :Hoop, at: 0, rotation: [0, 35, 0]
  key :Hoop, at: 1.2, rotation: [0, -30, 0]
end`
descriptions['Depth pass']={family:'Essentials',group:'Essentials',
  note:'Compare two equal balls passing through depth. Select Rose or Ice in Scene to change the lighting.'}

for(const [name,note,code] of [...workshop,...materialStudies]){
  examples[name]=code
  descriptions[name]={family:'Studio',group:'Props and sources',note}
}

for(const {name,code,note,group,mixed} of cascades){
  examples[name]=code
  descriptions[name]={family:'Cascades',group,note,mixed}
}

for(const {name,code,note,group,prop} of bodyTurns){
  examples[name]=code
  descriptions[name]={family:'Body turns',group,note,mixed:prop==='Poi'}
}

for(const {name,code,note,mixed} of spinExamples){
  examples[name]=code
  descriptions[name]={family:'Spins',group:'Spins and poi',note,mixed}
}

for(const [mode,name,note] of recoveries){
  examples[name]=recoveryScore(mode).code
  descriptions[name]={family:'Recovery',group:'Full drop',note:note+' Change the landing surface in Scene.'}
}

for(const name of gestures.keys()){
  const {code,motion}=handStudy(name)
  examples[name]=code
  descriptions[name]={family:'Hands',group:'Hand paths',note:motion+' · Study the grip keys in Scene.'}
}

for(const [count,word,title] of siteswaps){
  const group='Siteswaps · '+count+(count===1?' ball':' balls')
  const name=word==='3'?'Cascade':word+' · '+title
  if(word!=='3'){
    if(Object.hasOwn(examples,name)) throw new Error('Duplicate example '+name)
    examples[name]=siteswapScore(word)
  }
  let note=name+'. '
  if(word==='3') note='3 · '+descriptions.Cascade.note
  else if(word.includes('(')){
    note+='Both hands act together.'
    if(word.includes('x')) note+=' x crosses.'
    if(word.endsWith('*')) note+=' * mirrors the sequence.'
  }else if(word.includes('[')) note+='Brackets group throws from one hand.'
  else if(word==='53444') note+='Follow the five. The score shows the rhythm without an overhand throw.'
  else note+='0 is a rest, 1 a quick pass and 2 a hold.'
  descriptions[name]={family:'Siteswaps',group,word,note}
}
