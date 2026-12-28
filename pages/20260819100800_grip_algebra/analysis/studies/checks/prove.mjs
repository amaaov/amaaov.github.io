// Run each negated assertion separately. A solver timeout or unknown is a failure.
// Free reals are universally quantified in the property being checked.
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
export let count=0
export function prove(name,vars,hypothesis,goal,result='unsat'){
  const declarations=vars.split(' ').map(v=>'(declare-const '+v+' Real)').join('\n')
  const input='(set-logic ALL)\n'+declarations+'\n(assert '+hypothesis+')\n(assert (not '+goal+'))\n(check-sat)\n'
  const run=spawnSync('z3',['-in'],{input,encoding:'utf8',timeout:8000})
  assert.equal(run.status,0,name+' solver failure '+run.stdout)
  assert.equal(run.stdout.trim(),result,name)
  if(result==='unsat')count++
}

