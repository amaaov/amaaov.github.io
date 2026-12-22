// Small pixel instruments for the three playable pads.
const form=(fill,d)=>`<path fill="${fill}" d="${d}"/>`
const line=(stroke,d,w=2)=>`<path fill="none" stroke="${stroke}" stroke-width="${w}" d="${d}"/>`
const oval=(x,y,w,h,fill)=>`<ellipse fill="${fill}" cx="${x}" cy="${y}" rx="${w}" ry="${h}"/>`
function stringed(){
  let s=form('#2b192d','M7 64L22 15L119 51L119 67L91 79L13 79Z')+
    form('#9a4632','M10 62L23 18L116 51L116 66L90 76L14 76Z')+
    form('#ffa539','M11 61L24 15L116 51V59L90 69L13 69Z')+
    form('#ffda6d','M14 59L26 19L110 51L89 65L14 65Z')+
    line('#ee8b31','M12 60L90 60L111 51M22 35L85 53M18 45L95 55M18 51L86 56')+
    oval(56,47,10,9,'#ffb32f')+oval(56,45,8,7,'#703330')+oval(56,47,6,5,'#281938')+
    line('#7d3828','M25 14L113 47',6)+line('#ffec87','M24 13L114 46')+
    line('#492433','M19 54L81 62',5)
  for(let i=0;i<9;i++){
    const x=27+i*10,y=16+i*3.75
    s+=line('#fff8d2',`M${x} ${y}L${18+i*7.5} ${53+i}`,1.35)
    s+=oval(x,y-2,3.3,3.5,'#512137')+oval(x-1,y-3,1.7,1.6,'#ffd267')
  }
  return `<g transform="rotate(-11 64 44)">${s}</g>`
}
function steel(){
  let s=oval(64,53,53,26,'#101d44')+oval(64,50,53,25,'#2771a0')+
    oval(64,46,54,24,'#1c3556')+oval(64,45,55,23,'#65e2d9')+
    oval(64,42,52,23,'#184069')+oval(64,39,50,24,'#3182a8')+
    oval(63,35,44,21,'#50b0c1')+oval(58,30,34,16,'#7cdecf')
  for(const [x,y,a] of [[37,26,-32],[58,20,-5],[83,24,17],[99,35,45],[93,49,-29],[68,55,0],[42,50,17],[26,39,65]]){
    s+=`<g transform="rotate(${a} ${x} ${y})">`+oval(x,y,10,6,'#b3ffdb')+oval(x,y-1,10,6,'#225079')+oval(x,y,7,4.7,'#337fa1')+oval(x-2,y,4.7,2.4,'#47b4bf')+'</g>'
  }
  return s+oval(64,37,18,11,'#1c567c')+oval(63,35,16,10,'#4e9db0')+oval(64,36,13,7,'#8ff6d6')+oval(64,34,10,7,'#275e85')+oval(63,32,8,5.6,'#57c1c6')+oval(60,30,4.6,2.7,'#e1ffe8')
}
function drum(){
  let s=oval(64,74,26,8,'#351f41')+form('#44203a','M27 21H101L95 44L80 56L89 73L64 80L39 73L48 56L33 44Z')+
    form('#bd4838','M30 22H98L93 44L77 55L85 72L64 77L43 72L51 55L35 44Z')+
    form('#fa8650','M40 23L45 44L57 56L51 74L65 77L64 24Z')+
    form('#872441','M82 34L88 30L80 46L72 55L78 74L70 76L68 55Z')
  for(let i=0;i<=7;i++){
    const x=30+i*9.6
    s+=line('#541e47',`M${x} 23L${48+i*4.1} 54L${x+8} 23`,3)
    s+=line('#ffbf79',`M${x} 23L${48+i*4.1} 54L${x+8} 23`,1)
  }
  return s+oval(64,54,17,4,'#482447')+line('#ff7a66','M46 51L64 54L82 51',3)+
    oval(64,23,39,14,'#5d2648')+oval(64,20,39,14,'#ff647c')+oval(64,18,39,13,'#ffe29c')+oval(64,17,34,9,'#ee945d')+
    oval(64,18,32,8,'#ffbf74')+oval(58,16,19,4,'#ffd497')
}
export const art=[stringed,steel,drum].map(draw=>`<svg viewBox="0 0 128 88" aria-hidden="true" shape-rendering="crispEdges">${draw()}</svg>`)
