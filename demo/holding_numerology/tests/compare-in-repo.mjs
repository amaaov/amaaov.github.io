import {inspect,grip} from '../src/engine.mjs'
let count=0
for(const s of ['3','02','441','531','55500','72227','27272','2028','20380111']) {
  for(const dwell of [40,50,75]) {
    if(dwell>50 && s.includes('1'))continue
    for(const hold of [true,false]){
      const check=await checkWithRepository(s,dwell,hold)
      count++
      if(!check.agrees){console.error(check);process.exitCode=1}
    }
  }
}
console.log(count+' comparisons completed.')
export async function checkWithRepository(s, dwellPercent=40, holdTwos=true, beatSeconds=0.5) {
  const local=inspect(s)
  if(!local.valid)throw new Error('Provide a nonempty legal decimal word.')
  const test=grip(s,dwellPercent,holdTwos)
  if(!test)throw new Error('Negative flight at this dwell.')
  const [{scheduleEvents},{retentionMetrics}]=await Promise.all([
    import('../../../pages/20260819100800_grip_algebra/siteswap.js'),
    import('../../../pages/20260819100800_grip_algebra/siteswap_metrics.js')
  ])
  const schedule=scheduleEvents(s,holdTwos,local.route+10)
  const report=retentionMetrics({schedule,dwellRatio:dwellPercent/100,beatSeconds,holdTwos})
  const reference=[report.pAlpha,report.pPolymorphy,report.pKappa]
  const maxError=Math.max(...test.shares.map((v,k)=>Math.abs(v-reference[k])))
  return {s,dwellPercent,holdTwos,props:local.b,repoProps:report.objectCount,
    shares:test.shares,reference,maxError,agrees:report.objectCount===local.b && maxError<1e-8}
}
