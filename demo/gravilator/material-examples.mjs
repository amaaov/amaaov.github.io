export const materialStudies=[
  ['Thread the bore','Follow the pearl through an open pipe and the nested rings. Compare their outside diameters and walls.',
`Gravilator.scene(duration: 2, gravity: 0.3, contacts: 1, yaw: 49, pitch: 16) do
  hand :Near, at: [0,1,1.3]
  hand :Far, at: [0,1,-1.3]
  hand :Gate, at: [0,1,-0.36]
  hand :Mouth, at: [0,1,0.55]
  pipe :Bore, hand: :Gate, diameter: 0.52, thickness: 0.04, height: 0.62, rotation: [90,0,0], color: "5cdbe6", metallic: 0.4
  ring :Outer, hand: :Mouth, diameter: 1.24, thickness: 0.08, color: "ffb54d"
  ring :Inner, hand: :Mouth, parent: :Outer, diameter: 0.78, thickness: 0.05, color: "ff769e"
  ball :Pearl, hand: :Near, diameter: 0.23, color: "fdffdb"
  toss :Pearl, from: :Near, to: :Far, at: 0, flight: 1
  toss :Pearl, from: :Far, to: :Near, at: 1, flight: 1
end`],
  ['Turning gate','At 0.33 s the edge catches the ball. Set the ring’s Y spin to 180 degrees per second to pass through.',
`Gravilator.scene(duration: 2, gravity: 0.1, contacts: 1, yaw: 50, pitch: 15) do
  hand :A, at: [0,1,-1]
  hand :B, at: [0,1,1]
  hand :C, at: [0,1,0]
  ring :Gate, hand: :C, diameter: 0.6, thickness: 0.04, spin: [0,250,0], color: "9bffcb"
  ball :P, hand: :A, diameter: 0.1, mass: 0.2
  toss :P, from: :A, to: :B, at: 0, flight: 1
  toss :P, from: :B, to: :A, at: 1, flight: 1
end`],
  ['Orbital assembly','The small hoop and its ball travel with the outer ring. Change the local offset to shift the orbit.',
`Gravilator.scene(duration: 4, yaw: 14, pitch: 8) do
  hand :Hub, at: [0,1,0]
  ring :Wheel, hand: :Hub, diameter: 1.6, thickness: 0.064, spin: [0,0,90], metallic: 0.55
  ring :Orbit, hand: :Hub, parent: :Wheel, offset: [0.41,0,0], diameter: 0.55, thickness: 0.038, spin: [0,0,-270]
  ball :Sun, hand: :Hub, parent: :Orbit, diameter: 0.18, offset: [0.135,0,0]
end`],
  ['Braid and release','Two loaded cords wind together. Follow the individual bends at 2 s and their release after 3 s.',
`Gravilator.scene(duration: 5, tangles: 1, yaw: 24, pitch: 16) do
  hand :L, at: [-0.1,1,0]
  hand :R, at: [0.1,1,0]
  poi :A, hand: :L, length: 0.8, angle: -32, sideways: 1.6, viscosity: 0.6, thickness: 0.024, radius: 0.037
  poi :B, hand: :R, length: 0.8, angle: 32, sideways: -1.6, viscosity: 0.6, thickness: 0.024, radius: 0.037
end`],
  ['Wind tunnel','Compare the pinned scarf and cotton shell. Change the wind, mass, viscosity and flexibility.',
`Gravilator.scene(duration: 3, yaw: 32, pitch: 12, distance: 2.8, target: [0,1,0]) do
  hand :Silk, at: [-0.4,1,0]
  hand :Fibre, at: [0.4,1,0]
  scarf :Veil, hand: :Silk, diameter: 0.78, height: 0.96, mass: 0.028, flexibility: 0.9, viscosity: 0.65, color: "f486c1"
  cotton :Tuft, hand: :Fibre, diameter: 0.56, mass: 0.02, flexibility: 0.74, viscosity: 0.5
  source :Fan, type: :wind, position: [-0.75,1,-1], direction: [0.48,0,1], radius: 0.75, speed: 2.8, count: 16
end`]
]
