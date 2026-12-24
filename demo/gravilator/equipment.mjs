// Named equipment fixes the geometry but leaves the surface and pose editable.
export const equipment={
  pipe:{shape:'pipe',radius:0.14,height:0.48,turns:0},
  club:{shape:'club',radius:0.13,turns:1},
  ring:{shape:'ring',radius:0.18,turns:1},
  scarf:{shape:'scarf',radius:0.21,drag:4,flutter:0.09},
  paper:{shape:'paper',radius:0.14,drag:2.2,flutter:0.13},
  cotton:{shape:'cotton',radius:0.087,drag:1.6,flutter:0.035},
  bubble:{shape:'bubble',radius:0.11,drag:6,flutter:0.05,roughness:0.08},
  diabolo:{shape:'diabolo',radius:0.1,spin:[0,720,0],travel:0.7}
}

export const emitters={
  wind:{speed:2.4,spread:0.08,radius:0.32,count:22,life:1,color:'92efda'},
  gas:{speed:1.1,spread:0.42,radius:0.09,count:32,life:1.5,color:'98d8a1'},
  steam:{speed:0.8,spread:0.28,radius:0.08,count:36,life:1.4,color:'d5eaff'},
  water:{speed:4,spread:0.045,radius:0.045,count:42,life:0.8,color:'49bcff'},
  rain:{speed:1.5,spread:0.04,radius:1.25,count:60,life:0.65,color:'8acfff'},
  shower:{speed:2.1,spread:0.6,radius:0.16,count:50,life:0.55,color:'61dffa'},
  light:{radius:0.09,intensity:1.4,color:'fff2bd'},
  laser:{radius:0.05,length:3,intensity:1,color:'ff375e'},
  lens:{radius:0.24,focus:0.8,color:'9cdeff'},
  radiation:{speed:1.1,life:1.2,radius:0.08,count:5,color:'c6a4ff'},
  radiator:{speed:0.7,spread:0.12,radius:0.25,count:22,life:1.1,intensity:0.55,color:'ff934b'}
}
export function sourceDefaults(type){
  const down=type==='rain'||type==='shower'
  const direction=down?[0,-1,0]:type==='water'?[1,1,0]:
    ['gas','steam','radiator'].includes(type)?[0,1,0]:[1,0,0]
  return {type,position:[0,down?2.4:1,0],direction,visible:1,...emitters[type]}
}
export function sourceFields(type){
  const keys=['type','position']
  if(!['light','radiation'].includes(type)) keys.push('direction')
  return [...keys,...Object.keys(emitters[type]),'visible']
}
