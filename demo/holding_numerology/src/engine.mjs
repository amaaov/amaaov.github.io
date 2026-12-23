// Decimal vanilla siteswaps. The same pure module runs in the search worker and the score.
export const mod = (a, n) => (a % n + n) % n
const add = (a, b) => a + b
const gcd = (a, b) => b ? gcd(b, a % b) : a
const lcm = (a, b) => a / gcd(a, b) * b
const reverse = s => [...s].reverse().join('')
const smallerPeriod = s => (s+s).indexOf(s, 1)
export function prime(n) {
  // At most fourteen decimal digits. All integers here are exactly representable.
  if (!Number.isSafeInteger(n) || n < 2) return false
  if (n%2 === 0 || n%3 === 0) return n === 2 || n === 3
  for (let d=5; d*d<=n; d+=6) if (n%d === 0 || n%(d+2) === 0) return false
  return true
}
export function reduction(s) {
  let total = Array.from(s, Number).reduce(add, 0)
  const chain=[total]
  while(total>9) {
    total=Array.from(String(total),Number).reduce(add,0)
    chain.push(total)
  }
  return {sum:chain[0],root:total,chain,master:chain.find(x=>[11,22,33].includes(x)) || 0}
}
export function legal(s,k=1) {
  let used=0
  for (let i=0; i<s.length; i++) {
    const bit=1<<((i+k*Number(s[i]))%s.length)
    if (used&bit) return false
    used |= bit
  }
  return true
}
// A state is the set of occupied *future* landing slots just before the beat.
// A hold occupies a slot in this projection even when the object stays in hand.
export function states(a) {
  const high=Math.max(...a,1), n=a.length
  return a.map((_,i)=>{
    let mask=0
    for (let j=1; j<=high; j++) {
      const t=a[mod(i-j,n)]-j
      if (t>=0) mask |= 1<<t
    }
    return mask.toString(2).padStart(high,'0').split('').reverse().join('')
  })
}
// Each orbit of positive slots carries sum(heights)/period objects.
// One trip permutes their labels, so use the LCM of the orbit populations.
export function routing(s) {
  if(typeof s!=="string" || !/^\d{1,14}$/.test(s) || !legal(s)) throw Error("A legal word is needed for routing.")
  const p=smallerPeriod(s), a=Array.from(s.slice(0,p),Number), seen=new Set(), loads=[]
  let turns=1
  for(let i=0; i<p; i++) {
    if(!a[i] || seen.has(i)) continue
    let j=i,sum=0
    do { seen.add(j); sum+=a[j]; j=(j+a[j])%p } while(j!==i)
    loads.push(sum/p)
    turns=lcm(turns,sum/p)
  }
  return {period:p,loads,route:lcm(2,p*turns)}
}
export function inspect(s) {
  if(typeof s!=='string' || !/^\d{1,14}$/.test(s)) throw Error('Use 1 to 14 decimal digits.')
  const a=Array.from(s,Number), n=s.length, red=reduction(s)
  const slots=a.map((h,i)=>(h+i)%n)
  const incoming=slots.map((_,i)=>slots.flatMap((t,j)=>t===i?[j]:[]))
  const collisions=incoming.flatMap((arr,i)=>arr.length>1?[i]:[])
  const empty=!red.sum, valid=!collisions.length && !empty
  const queue=valid ? states(a) : []
  const scales=a.flatMap((_,k)=>legal(s,k)?[k]:[])
  return {s,a,n,scales,...red,slots,incoming,collisions,empty,valid,b:red.sum/n,
    integerPrime:prime(Number(s)),palindrome:reverse(s)===s,queue,
    cyclePrime:valid && new Set(queue).size===n,
    ...(valid ? routing(s) : {})}
}
export const SIGN = ['α','ακ','κ']
export function grip(s, dwell=40, hold=true) {
  // Integer hundredths of one beat. Integrate exactly at all event boundaries.
  // dwell is the percentage of a two-beat hand cycle, from 0 to 100.
  if(typeof s!=='string' || !/^\d{1,14}$/.test(s) || !legal(s) || !Number(s)) throw Error('A nonempty legal siteswap is required.')
  if(!Number.isInteger(dwell) || dwell<0 || dwell>100) throw Error('Dwell must be an integer percentage.')
  const a=Array.from(s,Number), n=a.length, ticks=n*100, b=a.reduce(add,0)/n
  const flight=a.map(h=>h===0 || (h===2 && hold) ? 0 : h*100-2*dwell)
  if (flight.some(t=>t<0)) return null
  let air=0
  const delta=new Map([[0,0],[ticks,0]])
  const event=(t,d)=>delta.set(t,(delta.get(t)||0)+d)
  for(let i=0;i<n;i++) {
    const f=flight[i]
    if(!f) continue
    air+=Math.floor(f/ticks)
    const start=i*100, end=mod(start+f,ticks)
    if(start>end) air++
    event(start,1);event(end,-1)
  }
  const times=[...delta.keys()].sort((a,b)=>a-b), segments=[], durations=[0,0,0], byCount=Array(b+1).fill(0)
  for(let i=0;i<times.length-1;i++) {
    const from=times[i], to=times[i+1]
    air+=delta.get(from)
    const held=b-air, sign=held===0?0:held===b?2:1
    if(held<0 || held>b) throw Error('Inconsistent retention count.')
    byCount[held]+=to-from
    durations[sign]+=to-from
    const prev=segments.at(-1)
    if(prev && prev.held===held) prev.to=to
    else segments.push({from,to,held,sign})
  }
  const entries=[0,0,0], runs=[]
  segments.forEach(({from,to,held,sign},i)=>{
    if(sign!==segments.at(i-1).sign) entries[sign]++
    runs.push({held,dt:to-from})
  })
  if(runs.length>1 && runs[0].held===runs.at(-1).held) runs[0].dt+=runs.pop().dt
  const word=runs.map(r=>r.held+'_'+r.dt)
  const mirror=('|'+[...word,...word].join('|')+'|').includes('|'+word.reverse().join('|')+'|')
  return {ticks,segments,flight,byCount,durations,entries,mirror,shares:durations.map(t=>t/ticks),
    mean:byCount.reduce((x,t,k)=>x+k*t,0)/ticks}
}
export function dateParts(iso) {
  if(!/^\d{4}-\d\d-\d\d$/.test(iso)) return null
  const [y,m,d]=iso.split('-').map(Number)
  return y>0 && m>0 && m<13 && d>0 && d<=daysIn(y,m) ? [y,m,d] : null
}
const pad=(n,w=2)=>String(n).padStart(w,'0')
function daysIn(y,m) {
  const leap=y%4===0 && (y%100!==0 || y%400===0)
  return [0,31,leap?29:28,31,30,31,30,31,31,30,31,30,31][m]
}
function formatDay(y,m,d,f) {
  return f==='dmy' ? d+m+y : f==='mdy' ? m+d+y : y+m+d
}
export function explanation(o) {
  if(o.kind!=='numbers') return ''
  const lengths=o.mask?[o.mask.length]:o.n?[o.n]:[1,2,3,4,5,6,7]
  const num=o.primality==='integer' || o.primality==='both'
  const candidates=[]
  for(const n of lengths) for(let b=1;b<=o.high;b++) {
    const sum=n*b
    if(o.b && o.b!==b) continue
    if(o.primality==='props' && !prime(b)) continue
    if(o.primality==='length' && !prime(n)) continue
    if(o.root && o.root!==sum && !reduction(String(sum)).chain.includes(o.root)) continue
    candidates.push([n,b])
  }
  if(!candidates.length) {
    if(o.root>=11) return 'This digit count and prop count cannot reach '+o.root+' in the reduction. An 11-beat palindrome for '+o.root/11+' props has the required sum.'
    if(o.root && o.b && lengths.length===1 && o.root!==reduction(String(lengths[0]*o.b)).root) {
      const sum=lengths[0]*o.b
      return lengths[0]+' digits × '+o.b+' props fixes the sum at '+sum+' and the digital root at '+reduction(String(sum)).root+'. Try any root.'
    }
    return 'No digit count and prop count fit. Their product must equal the digit sum. Try any root or a different length.'
  }
  if(num && candidates.every(([n,b])=>n*b%3===0 && n*b>3))
    return 'Every possible digit sum here is a multiple of 3 above 3. So every decimal value is composite. Try prime cycles instead.'
  if(num && o.beauty==='palindrome' && lengths.every(n=>n%2===0 && n>2))
    return 'An even-length palindrome is divisible by 11. Try an odd length or a prime cycle.'
  return ''
}
export function canRearrange(s){
  return /^\d{1,14}$/.test(s) && (s.length<=9 || new Set(s).size<=2)
}
export function search(options, limit=5000) {
  const o={kind:'numbers',n:5,high:9,hold:true,dwell:40,scope:'date',from:2000,to:2099,order:'ymd',...options}
  if(o.kind==='numbers'){
    if(!Number.isInteger(o.n) || o.n<0 || o.n>14) throw Error('Use up to 14 beats.')
    if(o.mask && !/^[0-9?]{1,14}$/.test(o.mask)) throw Error('Invalid digit mask.')
    if(o.permute && !canRearrange(o.mask||'')) throw Error('Invalid permutation.')
    const free=o.mask?(o.mask.match(/\?/g)||[]).length:o.n
    if(free>8 && o.beauty!=='palindrome' && o.rule!=='binary') throw Error('Use at most 8 free beats, a palindrome or two different digits.')
  } else if(o.kind==='calendar'){
    if(o.scope==='clock' && !dateParts(o.day)) throw Error('Invalid calendar date.')
    if(o.scope!=='clock' && (!Number.isInteger(o.from)||!Number.isInteger(o.to)||o.from<1||o.to>9999||o.from>o.to)) throw Error('Invalid year range.')
  } else throw Error('Unknown source.')
  if(!Number.isInteger(o.high)||o.high<1||o.high>9) throw Error('Use heights 1 through 9.')
  let count=0
  const hits=[], why=explanation(o)
  if(why) return {count,hits,why}
  const {kind,primality,root,beauty,regime,high,hold,dwell}=o
  function accept(s, label='',checked=false) {
    if(!checked && !legal(s)) return
    const n=s.length, a=Array.from(s,Number), sum=a.reduce(add,0), b=sum/n
    if(!b || (o.b && o.b!==b) || Math.max(...a)>high) return
    if(beauty==='palindrome' && reverse(s)!==s) return
    if(beauty==='dihedral' && !(s+s).includes(reverse(s))) return
    if(beauty==='reverse' && !legal(reverse(s))) return
    if(beauty==='distinct' && new Set(a).size!==n) return
    if(root && !reduction(s).chain.includes(root)) return
    if(primality==='props' && !prime(b)) return
    if(primality==='length' && !prime(n)) return
    if((primality==='integer' || primality==='both') && !prime(Number(s))) return
    if((primality==='cycle' || primality==='both') && new Set(states(a)).size!==n) return
    if(o.rule==='binary' && new Set(s).size!==2) return
    if(o.rule==='reorder' && !a.every(h=>(h-a[0])%n===0)) return
    if(o.rule==='universal' || o.rule==='selective') {
      // The search has already tested 1. Zero always gives the identity.
      const all=a.every((_,k)=>k<2 || legal(s,k))
      if(all!==(o.rule==='universal')) return
    }
    if(beauty==='grip' || regime) {
      const g=grip(s,dwell,hold)
      if(!g || (beauty==='grip' && !g.mirror)) return
      if(regime==='free' && !g.durations[0]) return
      if(regime==='mixed' && g.durations[1]!==g.ticks) return
      if(regime==='held' && !g.durations[2]) return
      if(regime==='all' && g.durations.includes(0)) return
      if(regime==='change' && g.segments.length<2) return
    }
    count++
    if(hits.length<limit) hits.push({s,label})
  }
  if(kind==='numbers') {
    // Landing-slot backtracking prunes collisions before completing the word.
    const pool=o.permute?Array(10).fill(0):null
    if(pool) for(const c of o.mask) pool[+c]++
    for(const n of o.mask?[o.mask.length]:o.n?[o.n]:[1,2,3,4,5,6,7]) {
      const mask=o.mask&&!pool?o.mask:'?'.repeat(n)
      const word=Array(n), total=o.b*n
      function dfs(i,used,sum,alphabet=0) {
        if(i===n) { accept(word.join(''),'',true);return }
        const fixed=mask[i]!=='?' ? +mask[i] : beauty==='palindrome' && i>=Math.ceil(n/2) ? word[n-1-i] : null
        const lo=fixed??0, hi=Math.min(high,fixed??high)
        for(let h=lo; h<=hi; h++) {
          const bit=1<<((i+h)%n)
          if((used&bit) || (pool && !pool[h])) continue
          if(total && (sum+h>total || sum+h+(n-i-1)*high<total)) continue
          if(beauty==='palindrome' && i>=Math.ceil(n/2) && word[n-1-i]!==h) continue
          const next=alphabet | (1<<h)
          if(o.rule==='binary'){
            // Clearing the two lowest set bits must exhaust the alphabet.
            const rest=next & (next-1)
            if(rest & (rest-1))continue
          }
          word[i]=h
          if(pool) pool[h]--
          dfs(i+1,used|bit,sum+h,next)
          if(pool) pool[h]++
        }
      }
      dfs(0,0,0)
    }
  } else if(o.scope==='clock') {
    const [y,m,d]=o.day.split('-')
    const prefix=formatDay(y,m,d,o.order)
    for(let t=0;t<86400;t++) {
      const hh=pad(Math.floor(t/3600)), mm=pad(Math.floor(t/60)%60), ss=pad(t%60)
      accept(prefix+hh+mm+ss,o.day+' '+hh+':'+mm+':'+ss)
    }
  } else {
    for(let y=o.from;y<=o.to;y++) {
      const yr=pad(y,4)
      if(o.scope==='year') { accept(yr,yr);continue }
      for(let m=1;m<=12;m++) {
        const month=pad(m), days=daysIn(y,m)
        for(let d=1;d<=days;d++) {
          const day=pad(d)
          accept(formatDay(yr,month,day,o.order),yr+'-'+month+'-'+day)
        }
      }
    }
  }
  return {hits,count,why:''}
}

// Inputs are held-count histograms in hundredths of a beat, at 49% and 51%.
// Dividing by two gives the exact weights (1,49,0) and (0,49,1).
export function recover(low,high){
  const total=low.reduce(add,0)
  const n=total/100
  if(!Number.isInteger(n) || n<1 || n>14 || low.length!==high.length ||
      high.reduce(add,0)!==total || [...low,...high].some(x=>!Number.isInteger(x) || x<0 || x%2))
    throw Error('Expected two exact readings of the same word.')
  const anchors=[low.map(x=>x/2%49), low.map(x=>Math.floor(x/98)), high.map(x=>x/2%49)]
  if(anchors.some(row=>row.reduce(add,0)!==n) || high.some((x,i)=>Math.floor(x/98)!==anchors[1][i]))
    throw Error('Inconsistent dwell readings.')
  return {anchors}
}
