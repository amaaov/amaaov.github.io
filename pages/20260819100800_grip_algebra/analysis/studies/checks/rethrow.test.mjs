import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {compile} from '../../../../../demo/gravilator/compiler.mjs'
import {examples} from '../../../../../demo/gravilator/examples.mjs'
import {handAt, pose} from '../../../../../demo/gravilator/model.mjs'

const scene = compile(examples['Stand then cascade'])
const c = scene.props.find(p => p.id === 'C')
const near = (a,b) => a.forEach((v,i) => assert.ok(Math.abs(v-b[i]) < 1e-10))

const rows = readFileSync(new URL('../rethrow.csv',import.meta.url),'utf8').trim().split('\n').slice(1)
const number = s => { const [n,d=1] = s.split('/'); return n/d }
const trajectory = (j,name) => rows.map(r => r.split(',')).filter(r => +r[0]===j && r[1]===name)
  .map(r => r.slice(2).map(number))

test('the target is the earlier C cascade throw, after a 40 tick dwell', () => {
  const flights = c.flights
  assert.equal(flights[1].at - flights[0].at - flights[0].duration, 40)
  assert.deepEqual([flights[1].from, flights[1].to, flights[1].duration], ['L','R',80])
  for (let tick = 200; tick <= 280; ++tick) {
    const t = (tick-200)/100
    near(pose(scene,c,tick).position, [-0.15+0.6125*t, 1.18+3.924*t-4.905*t*t, -0.45])
  }
})

test('the common prefix meets descending C and both replies leave the same state', () => {
  for (const [j,latest] of [[1200,4.2555],[1440,4.2605],[1800,4.2655]]) {
    const path = name => trajectory(j, name)
    const shared = path('shared'), stop = path('stop'), launch = path('throw')
    near(shared[0].slice(0,4), [3.34,...handAt(scene,'L',334)])
    const contact = shared.find(r => r[0]===3.94)
    near(contact.slice(1,4),pose(scene,c,394).position)
    near(contact.slice(4),[-0.165,-3.4784,0.07,0,0,0])
    near([shared.at(-1)[0]], [latest])
    for (const reply of [stop,launch]) assert.deepEqual(reply[0],shared.at(-1))
    near(stop.at(-1).slice(4),[0,0,0,0,0,0])
    near(launch.at(-1),[4.34,...handAt(scene,'L',200),0.6125,3.924,0,0,0,0])
  }
})

test('the published knots reproduce and all four real exclusions close', () => {
  const cwd = new URL('.', import.meta.url)
  const knots = execFileSync('ruby',['rethrow.rb'],{cwd,encoding:'utf8'})
  assert.equal(knots,readFileSync(new URL('../rethrow.csv',import.meta.url),'utf8'))
  const results = execFileSync('z3',['-T:15','rethrow.smt2'],{cwd,encoding:'utf8'})
  assert.deepEqual(results.trim().split(/\s+/),Array(4).fill('unsat'))
})

test('10 ms after the split the height gap is below one millimetre', () => {
  for (const j of [1200,1440,1800]) {
    const sample = name => {
      const [a,b] = trajectory(j,name)
      const dt = 0.01, jerk = (b[8]-a[8])/(b[0]-a[0])
      assert.ok(b[0]-a[0] >= dt)
      return a[2]+a[5]*dt+a[8]*dt**2/2+jerk*dt**3/6
    }
    const gap = sample('throw') - sample('stop')
    near([gap],[j*0.01**3/3])
    assert.ok(gap > 0 && gap < 0.001)
  }
})
