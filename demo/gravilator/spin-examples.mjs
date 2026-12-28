import {flower} from './generate/petals.mjs'

const hand='hand :H, at: [0,1.3,0]'
const poi='poi :P, hand: :H, length: 0.6, radius: 0.052'
const toss='toss :P, from: :H, to: :H, at: 0, flight: 1'
const turns=(kind,options)=>hand+'\n  '+kind+' :P, hand: :H, '+options+'\n  '+toss
const grip=(options,head)=>hand+options+'\n  '+poi+', '+head
const circle=', circle: 0.46, turns: 1'
const side='yaw: -76, pitch: 8, projection: :orthographic'
const swing=(kind,sign)=>hand+', circle: 0.17, plane: :side, angle: '+(-90*sign)+', turns: '+sign+'\n  '+
    (kind==='poi'?poi:'club :P, hand: :H')+', style: :no_beat, plane: :side, turns: '+sign/2+
    '\n  toss :P, from: :H, to: :H, at: 0.46, flight: 0.64'
const overhead=`hand :L, at: [-0.38,1.96,0], plane: :side, circle: 0.16, turns: 3, angle: -45
  hand :R, at: [0.38,1.96,0], plane: :side, circle: 0.16, turns: 3, angle: 135
  mesh :Chest, shape: :cylinder, radius: 0.21, height: 0.54, position: [0,1.2,0], color: "416578"
  mesh :Head, radius: 0.14, position: [0,1.64,0], color: "75939f"
  mesh :Facing, radius: 0.04, position: [0,1.64,-0.135], color: "90c6ca"
  poi :A, hand: :L, length: 0.36, plane: :side, style: :no_beat
  poi :B, hand: :R, length: 0.36, plane: :side, style: :no_beat
  poi :C, hand: :L, length: 0.36, plane: :side, style: :no_beat
  toss :A, from: :L, to: :R, at: 0.3, flight: 0.68, extra: 1, tilt: -15
  toss :B, from: :R, to: :L, at: 0.7, flight: 0.68, extra: 1, tilt: 15
  toss :C, from: :L, to: :R, at: 1.1, flight: 0.68, extra: 1, tilt: -15
  toss :A, from: :R, to: :L, at: 1.5, flight: 0.68, extra: 1, tilt: 15
  toss :B, from: :L, to: :R, at: 1.9, flight: 0.68, extra: 1, tilt: -15
  toss :C, from: :R, to: :L, at: 2.3, flight: 0.68, extra: 1, tilt: 15`
const front='yaw: 0, pitch: 0, projection: :orthographic'
const view='yaw: 24, pitch: 18'
const library=[
  ['Club · 1.5 turns','The club lands the other way up. It stays there through the hold.',
    turns('club','turns: 1.5'),view],
  ['Club · double and reverse','Two turns out, two reverse turns back. Edit Turns on either toss.',
    turns('club','turns: 2')+'\n  '+toss.replace('at: 0','at: 1.5')+', turns: -2',view,3],
  ['Club · flat','The long axis stays horizontal. Orbit the camera to check.',
    turns('club','style: :flat'),view],
  ['Club · flat front','The upright club stays in the vertical front plane.',
    turns('club','style: :flat_front'),view],
  ['Club · no-beat','Follow the grip and the weighted end. The hand drives the club into a rising half turn.',
    swing('club',1),side],
  ['Club · horizontal launch','A full turn from a level club. The grip accelerates into release.',
    swing('club',1).replace('style: :no_beat','style: :spin').replace('turns: 0.5','turns: 1')+', launch: 90',side],
  ['Poi · forward no-beat','Facing left in this view. The weight sweeps forward and up before release.',
    swing('poi',1),side],
  ['Poi · reverse no-beat','Facing left in this view. The weight moves backward and up before release.',
    swing('poi',-1),side],
  ['Poi · turning transition','Watch the held reversal. The next swing leaves in a plane turned by 40 degrees.',
    swing('poi',1)+'\n  toss :P, from: :H, to: :H, at: 2, flight: 0.64, turns: -0.5, tilt: 40',view,3.2],
  ['Poi · overhead cascade','Trace the sides of the head. Each hand guides an extra full turn between passes.',
    overhead,'yaw: 30, pitch: 8, projection: :orthographic, target: [0,2,0], distance: 3.9, trail: 0.3',2.4],
  ['Poi · flat and flat front','Compare a horizontal cord with a vertical one in two simultaneous throws.',
    `hand :Left, at: [-0.6,1,0]
  hand :Right, at: [0.6,1,0]
  poi :A, hand: :Left, length: 0.54, style: :flat
  poi :B, hand: :Right, length: 0.54, style: :flat_front
  toss :A, from: :Left, to: :Left, at: 0, flight: 1
  toss :B, from: :Right, to: :Right, at: 0, flight: 1`,view],
  ['Butterfly','Two fixed grips, two opposite rotations. Depth separates the cords at the crossing.',
    `hand :L, at: [-0.12,1,0.12]
  hand :R, at: [0.12,1,-0.12]
  poi :A, hand: :L, length: 0.63, turns: 2, radius: 0.05
  poi :B, hand: :R, length: 0.63, turns: -2, radius: 0.05`,front,3],
  ['Inspin · uniform geometry','One hand circle and four cord rotations in the same direction give three petals.',
    grip(circle,'turns: 4'),front,4],
  ['Antispin · uniform geometry','One hand circle and three opposing cord rotations give four petals.',
    grip(circle,'turns: -3'),front,4],
  ['Poi isolation','The midpoint stays fixed. The hand and head exchange sides around it.',
    grip(', circle: 0.3, turns: 2','angle: 180, turns: 2'),front,3],
  ['Poi · stop and reverse','The hand stops at 1 s. The cord stops at 2 s and reverses at 3 s.',
    grip(circle+', stop: 1','turns: 2, stop: 2, resume: 3, after: -1'),front,4],
  ['Ring · damped flip','Use angular drag to move more of each flip towards the start of the flight.',
    turns('ring','turns: 2, angular_drag: 2'),view]
]

export const spinExamples=library.map(([name,note,body,options,duration=2])=>({
  name,note,code:`Gravilator.scene(duration: ${duration}, ${options}) do
  ${body}
end`,mixed:body.includes('poi ')&&body.includes('toss ')
}))

for(const [name,spin,petals] of [['Inspin flower','inspin',3],['Antispin flower','antispin',4]]){
  const {code}=flower({kind:'poi',spin,petals,plane:'front'},()=>0)
  spinExamples.push({name,code,
    note:'Follow the wrist through the start, steady turns and brake. Try Lock torso in Draw settings.'})
}
