export const workshop=[
  ['Diabolo traverse','Two stick tips support a spinning diabolo. Follow the axle and its white rotation marker.',
`Gravilator.scene(duration: 3, yaw: -28, pitch: 16) do
  hand :Left, at: [-0.66, 1.45, 0]
  hand :Right, at: [0.66, 1.56, 0]
  diabolo :Spool, hand: :Left, other: :Right, length: 1.86, travel: 0.74, radius: 0.14, color: "ff8048"
end`],
  ['Clubs through rings','Two clubs counter-rotate in separate planes as a ring flips between their paths.',
`Gravilator.scene(duration: 2.8, yaw: 16, pitch: 7) do
  hand :L, at: [-0.74, 1, 0]
  hand :R, at: [0.74, 1, 0]
  club :Coral, hand: :L, offset: [0,0,0.2], turns: -2
  club :Azure, hand: :R, offset: [0,0,-0.2], turns: 2, color: "6fbbff"
  ring :Halo, hand: :L, turns: 1, radius: 0.26, color: "ffdb70"
  toss :Coral, from: :L, to: :R, at: 0, flight: 1.08
  toss :Azure, from: :R, to: :L, at: 0.1, flight: 1.08
  toss :Halo, from: :L, to: :R, at: 0.42, flight: 0.66
  toss :Halo, from: :R, to: :L, at: 1.25, flight: 1.2
  toss :Azure, from: :L, to: :R, at: 1.48, flight: 0.88
  toss :Coral, from: :R, to: :L, at: 1.6, flight: 0.88
end`],
  ['Crosswind','A scarf and folded paper flutter in a jet of wind. Switch Fan off to compare their paths.',
`Gravilator.scene(duration: 3, yaw: -13, pitch: 9, ambient: 0.54) do
  hand :Low, at: [-0.54, 0.75, 0]
  hand :High, at: [0.62, 1.15, 0]
  scarf :Silk, hand: :Low, color: "ff5980", radius: 0.29
  paper :Sheet, hand: :High, color: "fff4d2", radius: 0.2
  source :Fan, type: :wind, position: [-1.25,1.43,0], radius: 0.45
  toss :Silk, from: :Low, to: :High, at: 0, flight: 1.54
  toss :Sheet, from: :High, to: :Low, at: 0.32, flight: 1.1
  toss :Silk, from: :High, to: :Low, at: 1.6, flight: 1.35
  toss :Sheet, from: :Low, to: :High, at: 1.85, flight: 1.05
end`],
  ['Cotton updraft','Cotton crosses two plumes. Compare the spreading gas on the left with rising steam on the right.',
`Gravilator.scene(duration: 2.4, yaw: -8) do
  hand :A, at: [-0.55, 1, 0]
  hand :B, at: [0.55, 1, 0]
  cotton :Tuft, hand: :A, color: "fff9de", radius: 0.13
  source :Mist, type: :gas, position: [-0.55,0.4,0]
  source :Vapor, type: :steam, position: [0.55,0.4,0]
  toss :Tuft, from: :A, to: :B, at: 0, flight: 1.1
  toss :Tuft, from: :B, to: :A, at: 1.3, flight: 1
end`],
  ['Bubble column','Three bubbles drift through a warm updraft from a radiator. Their centres follow scheduled catches.',
`Gravilator.scene(duration: 4, background: "141c33", yaw: 18) do
  hand :Basin, at: [-0.18, 0.6, 0]
  hand :Rim, at: [0.22, 2.15, 0]
  source :Coils, type: :radiator, position: [0,0.26,0], life: 2
  bubble :Sea, hand: :Basin, color: "63fff0", radius: 0.14
  bubble :Sky, hand: :Rim, color: "8aabff", offset: [0.16,0,0.15], radius: 0.1
  bubble :Dawn, hand: :Basin, color: "ff95da", offset: [-0.15,0,-0.13], radius: 0.18
  toss :Sea, from: :Basin, to: :Rim, at: 0, flight: 2.5
  toss :Sea, from: :Rim, to: :Basin, at: 2.6, flight: 1.35
  toss :Sky, from: :Rim, to: :Basin, at: 0, flight: 1.65
  toss :Sky, from: :Basin, to: :Rim, at: 1.8, flight: 2.2
  toss :Dawn, from: :Basin, to: :Rim, at: 0.9, flight: 2
  toss :Dawn, from: :Rim, to: :Basin, at: 3, flight: 1.85
end`],
  ['Fountain arch','Two water jets cross under gravity above a rotating hoop.',
`Gravilator.scene(duration: 4, yaw: 8, pitch: 8) do
  source :East, type: :water, position: [-0.85,0.55,0.15], direction: [0.55,1,0], speed: 4.5
  source :West, type: :water, position: [0.85,0.55,-0.15], direction: [-0.55,1,0], speed: 4.5, color: "7af5da"
  mesh :Hoop, shape: :ring, position: [0,0.85,0], radius: 0.44, rotation: [18,0,0], spin: [0,60,0]
end`],
  ['Rain and shower','Parallel rain falls beside a spreading shower. Change droplet count and lifetime.',
`Gravilator.scene(duration: 3, yaw: -14) do
  source :Cloud, type: :rain, position: [-0.86,2.7,0], radius: 0.75
  source :Spray, type: :shower, position: [0.9,2.7,0], color: "86eeff"
end`],
  ['Laser focus','A convex lens brings parallel laser rays to a focus. Change the focal length or slide the lens.',
`Gravilator.scene(duration: 2, yaw: -14, pitch: 12, background: "10152a", power: 0.35) do
  source :Laser, type: :laser, position: [-1.6,1,0], direction: [1,0,0], radius: 0.18
  source :Glass, type: :lens, position: [-0.18,1,0], direction: [1,0,0], radius: 0.33, focus: 0.74
  source :Lamp, type: :light, position: [-0.54,1.55,0.5], color: "78dfff"
  mesh :Screen, shape: :box, position: [1.4,1,0], scale: [0.04,1,1], radius: 0.45
end`],
  ['Radiant pulses','Expanding rings trace radiation from a point source. Compare wave speed and lifetime.',
`Gravilator.scene(duration: 3, pitch: 36, yaw: 22) do
  source :Signal, type: :radiation, position: [0,1.1,0], life: 1.5
  mesh :Receiver, shape: :box, position: [1.25,1.1,0], color: "e09fff", spin: [0,120,0]
end`]
]
