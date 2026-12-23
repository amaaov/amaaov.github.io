import {variation} from './variation.mjs'
import {landscape} from './scenery.mjs'
import {sprite,design} from './sprites.mjs'
import {sample,clamp} from './engine.mjs'

// Each prop keeps the same palette (and bit position) across every throw.
const inks=['#ff6376','#52ebff','#ffcd48','#cd94ff','#59e790','#ff994c','#fcfbec']
const palettes=[
  ['#200f34','#861e50','#c82552','#f13a52','#ff6363','#ffa08d','#fff8dc','#ff87a6'],
  ['#061541','#12428e','#1079cb','#09b9e8','#39e7fa','#9efcff','#f7ffff','#68edff'],
  ['#361332','#b7481a','#f08318','#ffa420','#ffd33d','#ffef79','#fffde4','#ffe35b'],
  ['#180d35','#492682','#7734aa','#a15de1','#c384ff','#efd4ff','#ffffff','#e1b4ff'],
  ['#082232','#127054','#11a067','#26c074','#59e790','#aeffc7','#fffde3','#78ffca'],
  ['#411531','#992e26','#cf4725','#f96921','#ff994c','#ffc492','#fffbea','#ff9255'],
  ['#1a204a','#4a5488','#7f92b5','#b4cfe4','#e9f4f9','#faffff','#ffffff','#bedaf7']
]
const pattern=[
  '      000000      ',
  '    0045555400    ',
  '   045555544430   ',
  '  04566654444330  ',
  ' 0456665444443330 ',
  ' 0566654444443330 ',
  '045665444444333220',
  '045554444443333220',
  '045544444433333220',
  '044444444333332210',
  '034444443333322210',
  '033444333333222710',
  ' 0333333332222710 ',
  ' 0233322222227110 ',
  '  02222222277110  ',
  '   011777771110   ',
  '    0011111100    ',
  '      000000      '
]
export function orb(index){
  const palette=palettes[index]
  const runs=palette.map(()=>'')
  pattern.forEach((s,y)=>[...s].forEach((v,x)=>{if(v!==' ')runs[Number(v)]+='M'+x+' '+y+'h1v1h-1z'}))
  const d=runs.map((r,j)=>'<path d="'+r+'" fill="'+palette[j]+'"/>').join('')
  return '<svg aria-hidden="true" viewBox="0 0 18 18" shape-rendering="crispEdges">'+d+'</svg>'
}
const balls=palettes.map(p=>sprite(18,18,rect=>{
  pattern.forEach((s,y)=>[...s].forEach((v,x)=>{if(v!==' ')rect(x,y,1,1,p[Number(v)])}))
}))

function pad(type) {
  const lit=type===1,hit=type===2,miss=type===3
  const edge='#030a20',shadow='#132644',steel='#3e5b85',light='#9db9dd',shine='#ecf8ff'
  const bright=miss?'#ff808c':lit?'#fff16c':hit?'#b3ff96':'#4cfaff'
  const glow=miss?'#c83263':lit?'#ff9b27':hit?'#32df9c':'#04addb'
  const dim=miss?'#642047':lit?'#924625':hit?'#19797c':'#106296'
  return sprite(50,16,r=>{
    const twin=(x,y,w,h,c)=>{r(x,y,w,h,c);r(50-x-w,y,w,h,c)}
    // Silhouette and undercarriage
    r(1,1,48,8,edge);r(0,3,50,5,edge);r(2,7,46,3,edge);r(4,9,42,2,edge)
    r(7,10,36,2,edge);r(11,12,28,1,edge);r(17,12,16,2,edge);r(20,14,10,1,edge)
    r(3,5,44,4,steel);r(5,9,40,1,shadow);r(8,10,34,1,steel);r(12,11,26,1,shadow)
    r(13,11,24,1,glow);r(18,12,14,1,dim);r(21,13,8,1,bright)
    // Translucent-looking stepped top.
    r(4,0,42,1,edge);r(5,1,40,3,dim);r(6,1,38,1,bright)
    r(7,1,36,1,shine);r(5,2,40,1,bright);r(6,3,38,1,glow)
    r(7,4,36,1,dim);r(8,5,34,1,edge);r(10,6,30,3,shadow)
    r(9,8,32,1,edge);r(10,9,30,1,steel);r(15,9,20,1,light)
    twin(8,2,3,1,shine);twin(15,2,3,1,shine)
    // Bevels, wings and fasteners.
    twin(1,3,8,4,edge);twin(2,1,4,2,edge);twin(2,2,4,2,light)
    twin(3,1,2,2,shine);twin(1,3,4,1,shine);twin(1,4,5,2,light)
    twin(2,6,5,1,steel);twin(3,7,4,1,shadow);twin(6,4,1,2,shine)
    twin(3,5,2,1,steel);twin(6,7,2,2,edge);twin(6,8,2,1,light)
    twin(8,6,3,2,light);twin(9,6,2,1,shine);twin(7,5,3,1,steel)
    twin(8,8,3,1,steel);twin(10,9,2,1,light)
    twin(7,10,4,1,dim);twin(8,10,3,1,bright);twin(13,6,6,1,dim)
    twin(13,7,6,1,glow);twin(15,7,4,1,bright)
    r(20,5,10,4,edge);r(21,9,8,1,edge);r(22,10,6,1,edge)
    r(21,6,8,1,glow);r(22,7,6,1,bright);r(23,8,4,1,bright);r(24,9,2,1,glow)
    r(23,6,4,1,shine)
    twin(1,3,1,1,edge)
  })
}
const plates=[0,1,2,3].map(pad)
const PI=Math.PI
const rand=(i)=>{const a=Math.sin(i*173.47+11.64)*47251.789;return a-Math.floor(a)}
const positions=[.25,2.52,2.25,2.25,.25,1.35,3.25]
// A frame timestamp can precede performance.now() from the latest input.
const effectAge=(now,effect)=>Math.max(0,now-effect.now)/1000

export class Scene {
  constructor(canvas,el){
    this.canvas=canvas
    this.g=canvas.getContext('2d')
    this.el=el
    this.ripples=[null,null]
    this.sparks=[]
    Object.assign(this,{balls,inks,palettes,plates,lights:['#09dfff','#ffb125','#5bffab','#ff5e80']})
    this.resize()
  }
  remix(seed){
    this.seed=seed
    this.theme=variation(seed)
    Object.assign(this,design(this.theme))
    this.el.style.setProperty('--ice',this.palettes[1][5])
    this.el.style.setProperty('--gold',this.palettes[0][5])
    this.paintLand()
  }
  paintLand(){
    if(!this.theme||!this.h||!this.w)return
    this.backdrop=landscape(this.seed,this.theme.land,this.w,this.h)
  }
  resize(){
    const w=this.w=this.el.clientWidth,h=this.h=this.el.clientHeight
    const scale=this.zoom=Math.min(devicePixelRatio||1,2,Math.max(1,2400/w))
    this.canvas.width=w*scale;this.canvas.height=h*scale
    this.g.setTransform(scale,0,0,scale,0,0)
    this.g.imageSmoothingEnabled=false
    const tall=this.tall=w/h<.88
    const narrow=this.narrow=w/h<1.17
    this.pw=Math.round(tall?Math.min(w*.247,h*.151):Math.min(w*.157,h*.216))
    this.bsize=Math.round(this.pw*.369)
    this.unit=Math.max(1.3, this.pw/50)
    const gap=tall?w*.285:Math.min(w*(this.narrow?.254:.22),h*.408)
    this.pads=[w/2-gap,w/2+gap]
    this.padY=Math.round(h*(tall?.615:.68))
    this.apex=Math.round(h*(tall?.325:.324))
    this.el.style.setProperty('--pos',this.pads[0]+'px')
    this.el.style.setProperty('--deck',this.padY+'px')
    this.el.style.setProperty('--padSize',this.pw+'px')
    this.el.style.setProperty('--h',h+'px')
    this.el.classList.toggle('tall',tall)
    this.el.classList.toggle('narrow',this.narrow)
    this.guidesKey=null
    this.paintLand()
  }
  clearFX(){
    this.ripples=[null,null]
    this.sparks=[]
  }
  flash(mask,good,now,color) {
    const style=this.theme?.pad
    for(let i=0;i<2;i++) if(mask & (1<<i)){
      this.ripples[i]={now,good}
      for(let j=0;j<(good?22:9);j++) {
        const a=style===0?PI*(.17+.66*(j%2)):style===1?PI*(.4+Math.random()*.2):Math.random()*PI
        this.sparks.push({x:this.pads[i]+(Math.random()-.5)*this.pw*.7,y:this.padY,
          dx:Math.cos(a)*(.4+Math.random()*.38),dy:-Math.sin(a)*(.25+Math.random()*.65),
          ink:good?['#fff9c6',color||this.lights[0],this.theme?this.palettes[2][5]:'#ffe75d'][j%3]:'#ff677c',
          size:1+Math.random()*1.75,now,ttl:.24+Math.random()*.28})
      }
    }
  }
  dot(x,y,c,size,a=1){
    const g=this.g
    g.fillStyle=c
    g.globalAlpha=clamp(a)
    const s=Math.max(1,Math.round(size))
    g.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s)
    g.globalAlpha=1
  }
  glow(x,y,r,color,strength,w=1){
    const g=this.g
    g.save()
    g.translate(x,y)
    g.scale(w,1)
    g.globalAlpha=strength
    const grad=g.createRadialGradient(0,0,0,0,0,r)
    grad.addColorStop(0,color)
    grad.addColorStop(1,'transparent')
    g.fillStyle=grad
    g.fillRect(-r,-r,r*2,r*2)
    g.restore()
  }
  star(x,y,r,a,ink){
    this.dot(x,y,ink,r*1.6,a)
    for (const dir of [-1,1]){
      this.dot(x+dir*r*1.5,y,ink,r,a*.9)
      this.dot(x,y+dir*r*1.5,ink,r,a*.9)
      this.dot(x,y+dir*r*2.35,ink,r*.77,a*.7)
    }
  }
  environment(t) {
    const {w,h,unit:u}=this
    if(this.backdrop){
      this.g.drawImage(this.backdrop,0,0,w,h)
      const {land}=this.theme
      const color=['#ff85cb','#ffcd72','#ddffff','#ffbadf'][land]
      for(let i=0;i<61;i++){
        const phase=rand(this.seed+i)
        const y=(phase+t*(land===1?.036:.027))%1
        const x=rand(i+47)*w+Math.sin(phase*14+t*.61)*w*.052
        const a=.46+.39*Math.sin(i+t*(.5+phase))
        if(land===0){
          this.g.fillStyle=color
          this.g.globalAlpha=a*.54
          this.g.fillRect(x,y*h,u*.52,u*3)
          this.g.globalAlpha=1
        }else if(land===1)this.star(x,(1-y)*h,u*.66,a,color)
        else this.dot(x,y*h,color,u*(land===3?1.64:.86),a)
      }
      return
    }
    for(let i=0;i<39;i++) {
      const x=rand(i)*w, y=rand(90+i)*h*.46
      const a=.5+.5*Math.sin(t*(.45+rand(i+9))+i*3)
      if(i%6===0) this.star(x,y,(.47+rand(i+82)*.45)*u,a*.9,'#c9eeff')
      else this.dot(x,y,'#b3e4ff',u*.62,a*.9)
    }
    for(let i=0;i<20;i++) {
      const x=rand(i+47)*.19*w+(i%2?.8*w:0)+Math.sin(i+t*.58)*w*.018
      const y=(.63+.32*rand(i+57))*h+Math.cos(i+t*.8)*h*.016
      const a=(.5+.5*Math.sin(i+t*(1+rand(i+80))))*.96
      this.glow(x,y,u*3.1,'#ffb541',a*.43)
      this.dot(x,y,'#ffe062',u,a)
    }
    // Shimmer on the water.
    for(let i=0;i<52;i++){
      const x=rand(i+54)*w,y=h*(.655+rand(i+134)*.275)
      const a=.45+.45*Math.sin(t*1.4+i)
      this.g.fillStyle='rgba(69,193,237,'+(a*.26)+')'
      this.g.fillRect(x,y,u*(rand(i+11)*9+1),Math.max(1,u*.39))
    }
  }
  flight(a,u,p) {
    const {pads,pw,bsize,apex,padY}=this
    const k=4*u*(1-u)
    const highest=p.index===0?2.5:p.highest
    const h=padY-bsize/2-apex
    // Equal-height ballistic arcs, vertically fitted to the screen. Lift a
    // one-beat zip slightly on the display so it is legible above the pads.
    const ratio=a.flight/highest
    const rise=Math.max(.155,ratio**2)*h
    const spread=(slot,count)=>(slot-(count-1)/2)*Math.min(bsize*1.12,pw/count)
    const w=spread(a.slot,a.multi)*(1-u)+spread(a.toSlot,a.targetMulti)*u
    const from = pads[a.from],to = pads[a.to]
    const side = a.from===0?1:-1
    let x
    if(a.from===a.to) {
      // The same hand throws inside and receives outside. Separate sockets.
      const offset=a.multi>1?.095:.29
      x=from+w+side*pw*offset*(1-2*u)-side*k*pw*(a.multi>1?.12:.2)
    } else {
      x=from+w+(to-from)*u+side*pw*(a.h===1?.06:a.multi>1?.1:.285)
    }
    return {x,y:padY-bsize/2+this.unit*.65-rise*k}
  }
  routeDots(p,home) {
    const {w,h,g,unit:u}=this
    const key=p.index+':'+p.ratio+':'+home
    if(key!==this.guidesKey){
      this.guidesKey=key
      const seen=new Set(),dots=this.dots=[]
      for(const a of p.launches) {
        const id=[a.from,a.to,a.h,a.slot,a.multi,a.toSlot,a.targetMulti].join('/')
        if(seen.has(id)) continue
        seen.add(id)
        if(home && p.index===3 && a.h===1) continue
        let prev=this.flight(a,0,p),offset=0
        for(let i=1;i<=200;i++){
          const point=this.flight(a,i/200,p)
          offset+=Math.hypot(point.x-prev.x,point.y-prev.y)
          if(offset>=Math.max(8,u*4.25)){
            if(!dots.some(v=>Math.hypot(point.x-v.x,point.y-v.y)<u*2.6)) dots.push(point)
            offset=0
          }
          prev=point
        }
      }
    }
    const size=Math.max(2,Math.round(u*1.08))
    for(const {x,y} of this.dots){
      this.dot(x,y+size*.5,'#001c43',size+1,.63)
      this.dot(x,y,this.theme?this.palettes[1][5]:'#bfeaff',size,home?.78:.51)
    }
  }
  deck(i,t,due,pressed,now) {
    const g=this.g,u=this.unit,x=this.pads[i],pw=this.pw,y=this.padY
    const wave=this.ripples[i],age=wave?effectAge(now,wave):10
    const type=age<.26?(wave.good?2:3):pressed?2:due>0?1:0
    const color=this.lights[type]
    const press=wave&&age<.23?Math.sin(PI*age/.23)*1.6:0
    const dy=(pressed?.95:press)*u
    this.glow(x,y+6*u,10*u,color,.29,2.9)
    g.fillStyle='#06132f85'
    g.beginPath()
    g.ellipse(x,y+19*u,pw*.49,1.9*u,0,0,PI*2)
    g.fill()
    for(let j=0;j<12;j++){
      const fx=(rand(j)*.82-.41)*pw
      const f=(t*(.55+rand(j+6)*.8)+rand(j+1))%1
      this.dot(x+fx,y+u*(12+9*f),color,u*(f>.65?.6:1),.6*(1-f))
    }
    if(due>0){
      this.glow(x,y-2*u,15*u,color,due*.55,2)
      const z=1-clamp(due)
      for(let j=0;j<2;j++) {
        const pos=x+(j===0?-1:1)*(.51+z*.13)*pw
        for(let k=0;k<4;k++){
          const px=pos+(j===0?-1:1)*k*u
          this.dot(px,y+u*(4+k),color,2*u,.97)
          this.dot(px,y+u*(4-k),color,2*u,.97)
        }
      }
    }
    g.drawImage(this.plates[type],Math.round(x-pw/2),Math.round(y+dy),pw,Math.round(u*16))
    this.glow(x,y+u*1.5+dy,u*2.2,color,type?.6:.32,12)
    if(age<.32){
      g.strokeStyle=color
      g.globalAlpha=(1-age/.32)*.85
      g.lineWidth=u
      g.beginPath()
      g.ellipse(x,y+u*2,pw*(.35+age*1.5),pw*age*.75,0,0,PI*2)
      g.stroke()
      g.globalAlpha=1
    }
  }
  trail(b,p,t,home){
    const {bsize:size,unit:u,g}=this
    const pal=this.palettes[b.id]
    const motion=b.a.h===1?.29:(b.a.from===b.a.to?.21:.168)
    const len=Math.min(b.u,motion*(home?1:.85))
    if(len<.013) return
    const path=[]
    for(let i=0;i<47;i++) path.push(this.flight(b.a,b.u-len*i/46,p))
    for(let i=46;i>=0;i--){
      const v=1-i/47,pos=path[i]
      this.dot(pos.x,pos.y,pal[3],size*v*.72,.055+v*.083)
    }
    for(let j=0;j<3;j++){
      for(let i=40-j*5;i>=0;i--){
        const v=1-i/46,pos=path[i],next=path[i+1]
        const angle=Math.atan2(pos.y-next.y,pos.x-next.x)
        const drift=(j-1)*size*.195
        this.dot(pos.x+drift*Math.sin(angle),pos.y-drift*Math.cos(angle),pal[j===1?5:4],u*(.85+1.6*v),v*(j===1?.43:.19))
      }
    }
    for(let i=0;i<23;i++){
      const a=(rand(i+5*b.id)+t*.29)%1
      const point=path[Math.floor(a*46)]
      const x=point.x+(rand(i+15)-.5)*size*1.22
      const y=point.y+(rand(i+22)-.5)*size*1.22
      this.dot(x,y,pal[3+i%3],(i%4===0?2:1)*u,.88*(1-a)+.08)
    }
  }
  draw({p,mode,t,clock,now,due,down,reduced,paths}) {
    const home=mode==='home'
    this.bsize=Math.round(this.pw*Math.min(.369,1.9/p.count))
    const {g,w,h,bsize:size,padY,unit:u}=this
    g.clearRect(0,0,w,h)
    const anim=reduced?0:clock
    this.environment(anim)
    const props=sample(p,home?(positions[p.index]??.25):t,mode==='play')
    if(paths) this.routeDots(p,home)
    for(let i=0;i<2;i++) this.deck(i,anim,due[i],down&(1<<i),now)
    for(const b of props) {
      if(!b.held) {
        if(home && p.index===0) {
          b.u=[.117,.86,.54][b.id]
        }
        if(home && !reduced) b.u+=(.008*Math.sin(anim*1.65+b.id*2.4))
        b.pos=this.flight(b.a,b.u,p)
        if(home) b.pos.y+=Math.sin(anim*1.25+b.id*3)*u*.87
        this.trail(b,p,anim,home)
      } else {
        const buddies=props.filter(c=>c.held && c.side===b.side)
        const slot=buddies.indexOf(b)-(buddies.length-1)/2
        const dock=this.pads[b.side]+slot*Math.min(size*1.035,this.pw/buddies.length)
        const next=b.atStart?b.a:p.routes[b.id].find(a=>a.beat===(b.a.beat+b.a.h)%p.cycle)
        const src=!b.atStart && b.a.kind==='throw'?this.flight(b.a,1,p).x:dock
        const dst=next.kind==='throw'?this.flight(next,0,p).x:dock
        // Carry the prop across the pad during dwell. A long hold or a
        // preloaded prop stays docked until the last half beat before release.
        const u=(b.atStart||b.a.kind==='hold')?clamp(1-(b.atStart?b.a.beat-t:b.a.h-b.age)/.5):b.u
        const x=src+(dst-src)*u*u*(3-2*u)
        const y=padY-size/2+u*(1-u)*4*this.unit+this.unit*.58
        b.pos={x,y}
      }
    }
    for(const b of props) {
      const {x,y}=b.pos
      this.glow(x,y,size*.99,this.inks[b.id],.43)
      g.drawImage(this.balls[b.id],Math.round(x-size/2),Math.round(y-size/2),size,size)
      if(home && !b.held) {
        const sparkle=(.55+.45*Math.sin(anim*2+b.id*2.9))
        this.star(x+size*.5,y-size*.38,u*(1.17+.3*sparkle),sparkle, '#fffce7')
      }
    }
    this.sparks=this.sparks.filter(a=>effectAge(now,a)<a.ttl)
    if(!reduced) for(const a of this.sparks){
      const f=effectAge(now,a)/a.ttl
      this.dot(a.x+a.dx*this.pw*f,a.y+(a.dy*f+.56*f*f)*this.pw,a.ink,a.size*u*(1-.45*f),1-f*f)
    }
    return props
  }
}
