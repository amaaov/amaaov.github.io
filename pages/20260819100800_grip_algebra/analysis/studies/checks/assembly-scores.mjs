// One root per named grip. The four equal slots are 00, 01, 10, 11
// on A and B. C records their xor. Complement the three columns together.
const even=['000','011','101','110']
export function witness(complement,mode){
  const commands=[]
  for(const [i,id] of ['A','B','C'].entries()){
    commands.push(`hand :H${id}, at: [${i-1},1,0]`,`ring :${id}, hand: :H${id}, diameter: 0.6`)
    const free=even.map(row=>(row[i]==='0')!==complement)
    for(let j=0;j<4;j++) if(free[j]&&!free.at(j-1)){
      const flight=free[(j+1)%4]?2:1
      commands.push(`toss :${id}, from: :H${id}, to: :H${id}, at: ${j}, flight: ${flight}`)
    }
  }
  if(mode==='copy') commands.push('ball :D, hand: :HA, parent: :A')
  if(mode==='fixed') commands.push('hand :HD, at: [0,0.5,0.5]','ball :D, hand: :HD')
  return 'Gravilator.scene(duration: 4, gravity: 3) do\n  '+commands.join('\n  ')+'\nend'
}
