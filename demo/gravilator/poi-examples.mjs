// Initial angle, orbital speed, pivot motion and release regime are independent.
const trials=[
  ['Hanging weight','At equilibrium the scale reads the weight of the head.','angle: 0'],
  ['Small oscillation','Time a full swing and compare it with the small-angle estimate.','angle: 4'],
  ['Horizontal release','The head starts at zero tension and accelerates downwards.','angle: 90'],
  ['Inverted drop','The head falls through the grip point before the cord catches it.','angle: 180'],
  ['Sideways fall','An oblique slack fall becomes a swing when the cord tightens.','angle: 128'],
  ['Over the top','Watch how much the tension drops at the top of a complete turn.','omega: 10.6'],
  ['Interrupted turn','The initial push reaches above the hand but the tether goes slack.','omega: 8.6'],
  ['Dying orbit','Drag turns a continuous rotation into a slack interval and then a swing.','omega: 13, drag: 0.45'],
  ['Slow return','Strong damping suppresses repeated crossings of the vertical.','angle: 54, drag: 9'],
  ['Conical orbit','Sideways speed keeps a constant angle. Rotate the view.','angle: 60, sideways: 2.9713633234594523'],
  ['Precessing ellipse','The plane of successive passes turns around the vertical.','angle: 72, sideways: 1.15'],
  ['Skew fall','Follow the out-of-plane motion after a slack catch.','angle: 141, sideways: 0.7, azimuth: 35'],
  ['Tilting spiral','Drag drains a precessing orbit towards the vertical.','angle: 54, sideways: 1.6, drag: 0.6'],
  ['Driven swing','A horizontal movement of the grip excites a hanging head.','angle: 0, drag: 0.08','sway: [0.14, 0, 0], cycle: 1.55'],
  ['Vertical pump','A vertical drive changes the amplitude of a small initial swing.','angle: 8','sway: [0, 0.11, 0], cycle: 0.78'],
  ['Moving drop','The grip accelerates downward fast enough to unload the cord.','angle: 0','sway: [0, 0.24, 0], cycle: 0.82'],
  ['Circular grip','The grip orbits horizontally. Inspect the lag of the head.','angle: 0, drag: 0.25','sway: [0.17, 0, 0], orbit: [0, 0, 0.17], cycle: 1.35'],
  ['Counterdrive','The hand travels against a strong initial rotation.','omega: -11','sway: [0.15, 0, 0], orbit: [0, 0.13, 0], cycle: 0.9'],
  ['Oblique pump','A slanted grip path changes the plane of a fast swing.','omega: 5, azimuth: 65','sway: [0.11, 0.12, -0.07], cycle: 1.2'],
  ['Opposite turns','Both hands rotate poi in opposite directions and different planes.','omega: 11',null,'omega: -11, azimuth: 90'],
  ['Swing and fall','The taut and slack cords produce different forces at the same time.','angle: 47',null,'angle: 145'],
  ['Orbit and swing','Compare a horizontal orbit to a pendulum in a vertical plane.','angle: 60, sideways: 2.9713633234594523',null,'angle: 70, azimuth: 90'],
  ['Free and damped','Compare the energy in two initially identical swings.','angle: 65',null,'angle: 65, drag: 0.4'],
  ['Coupled grip','Two independent tethers share one driven grip. Compare their phases.','angle: 35','sway: [0.08, 0, 0], cycle: 1.3','angle: -30, azimuth: 90, sideways: 0.8',true]
]
export const pendulums=trials.map(([name,note,initial,drive,other,shared])=>{
  const code=['Gravilator.scene(duration: 8, gravity: 9.81) do',
    '  hand :R, at: [0.5, 1.5, 0]'+(drive?', '+drive:''),
    '  poi :P, hand: :R, length: 0.6, mass: 0.12, '+initial]
  if(other){
    if(!shared) code.push('  hand :L, at: [-0.5, 1.5, 0]')
    code.push('  poi :Q, hand: '+(shared ? ':R' : ':L')+', length: 0.6, mass: 0.12, '+other)
  }
  return {name,note,group:'Poi dynamics',code:[...code,'end'].join('\n')}
})
