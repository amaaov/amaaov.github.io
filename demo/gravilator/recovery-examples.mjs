import {choices} from './space/properties.mjs'

export const recoveries=[
  ['stand','Stand then cascade','Collect all three, stand upright, then throw.'],
  ['rise','Cascade while rising','Start the first crossing throw while straightening.'],
  ['foot','Foot lift to cascade','Collect A and B. Roll C from the left shoe to the right, lift the knee and send C to the left hand.']
]

export function recoveryScore(mode,floor='mat'){
  const study=recoveries.find(([id])=>id===mode)
  if(!study||!choices.floor.includes(floor))throw Error('Choose a recovery and landing surface.')
  const code=`Gravilator.scene(duration: 12, recovery: :${mode}, floor: :${floor}, turn: :still, yaw: 137, pitch: 10, ambient: 0.53, trail: 0.14) do
  hand :L, at: [-0.34, 1.18, -0.45]
  hand :R, at: [0.34, 1.18, -0.45]
  ball :A, hand: :R, radius: 0.056
  ball :B, hand: :L, radius: 0.056
  ball :C, hand: :R, radius: 0.056
end`
  return {code,kinds:['ball','ball','ball'],motion:study[1]+' · '+floor}
}
