// A move changes one labelled bit. The clock here counts changes, not beats.
// Levels two and three use the budgets in analysis/lean/Juggling/Five.lean.
export const tours = [
  {n:3,budget:6,deadline:3},
  {n:5,budget:20,deadline:7},
  {n:5,budget:26,deadline:5}
]
const pop=Array.from({length:32},(_,m)=>m.toString(2).replaceAll('0','').length)
export class Tour{
  constructor(level){
    Object.assign(this,tours[level])
    this.level=level
    this.min=(this.n-1)/2
    this.ids=Array.from({length:this.n},(_,i)=>i)
    this.masks=pop.map((_,m)=>m).filter(m=>m<(1<<this.n)&&this.inside(m))
    this.first=(1<<this.min)-1
    this.history=[this.first]
    this.adj=[]
    for(const m of this.masks)this.adj[m]=this.ids.map(i=>m^(1<<i)).filter(v=>this.inside(v))
  }
  inside(m){return pop[m]===this.min||pop[m]===this.min+1}
  label(m){return this.ids.map(i=>Number(!!(m&(1<<i)))).join('')}
  get current(){return this.history.at(-1)}
  get steps(){return this.history.length-1}
  get seen(){return new Set(this.history)}
  get solved(){return this.seen.size===this.masks.length && this.current===this.first && this.seam(this.history)}
  get finished(){return this.solved||this.steps===this.budget}
  age(i,walk=this.history){
    let n=0
    for(let k=walk.length-1;k>=0 && !(walk[k]&(1<<i));k--)n++
    return n
  }
  // The repeated endpoint counts only once. Join the initial and final
  // open runs over the cut, including waits that started in the previous lap.
  seam(walk){
    for(const i of this.ids){
      if(this.first&(1<<i))continue
      let length=this.age(i,walk)-1
      for(let j=0;j<walk.length-1 && !(walk[j]&(1<<i));j++)length++
      if(length>this.deadline)return false
    }
    return true
  }
  check(i){
    const value=this.current^(1<<i)
    if(!this.inside(value))return pop[value]<this.min?'low':'high'
    if(this.ids.some(j=>!(value&(1<<j))&&this.age(j)>=this.deadline))return 'late'
    return ''
  }
  move(i){
    if(!this.ids.includes(i)||this.finished)return 'end'
    const result=this.check(i)
    if(!result)this.history.push(this.current^(1<<i))
    return result
  }
  undo(){if(this.steps)this.history.pop()}
  // Bounded search from the player's actual prefix. A completion must have
  // enough steps to see all missing masks, close the walk and meet every wait.
  solution(){
    const a=this.history.slice(),len=this.masks.length
    const search=(seen,count,ages)=>{
      const m=a.at(-1),left=this.budget+1-a.length
      if(m===this.first && count===len && this.seam(a))return a.slice()
      if(left<len-count+1 || pop[m^this.first]>left)return null
      const next=this.adj[m].slice().sort((x,y)=>Number(!!(seen&(1<<x)))-Number(!!(seen&(1<<y))))
      for(const v of next){
        if(left===1 && v!==this.first)continue
        const seenV=seen&(1<<v)
        if(seenV && left===len-count+1 && count<len)continue
        const after=this.ids.map(i=>v&(1<<i)?0:ages[i]+1)
        if(after.some(t=>t>this.deadline))continue
        a.push(v)
        const found=search(seen|(1<<v),count+(seenV?0:1),after)
        a.pop()
        if(found)return found
      }
      return null
    }
    return search(a.reduce((s,m)=>s|(1<<m),0),this.seen.size,this.ids.map(i=>this.age(i)))
  }
}
