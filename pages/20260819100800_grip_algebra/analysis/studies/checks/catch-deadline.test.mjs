import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../../../../../demo/gravilator/compiler.mjs'
import {examples} from '../../../../../demo/gravilator/examples.mjs'
import {handAt, observe, pose} from '../../../../../demo/gravilator/model.mjs'

test('the catch bounds use the unedited Stand then cascade drop', () => {
  const scene = compile(examples['Stand then cascade'])
  const c = scene.props.find(p => p.id === 'C')
  const trace = observe(scene)
  assert.equal(scene.gravity, 9.81)
  assert.equal(c.flights.find(f => f.land).at, 320)
  for (let tick = 320; tick <= 495; tick++) {
    assert.equal(trace.signs[tick], 'α')
    assert.deepEqual(handAt(scene, 'L', tick), [-0.42, 1.02, -0.24])
    assert.deepEqual(scene.performer(tick).shoulder('L'), [-0.189, 1.465, 0])
    if (tick > 420) continue
    const s = (tick - 320) / 100
    const expected = [0.1 - 0.165*s, 1.18 + 3.781*s - 4.905*s*s, -0.45 + 0.07*s]
    const {position, held, support} = pose(scene, c, tick)
    assert.equal(held, null)
    assert.equal(support, tick === 420 ? 'floor' : undefined)
    expected.forEach((v, i) => assert.ok(Math.abs(position[i]-v) < 1e-12))
  }
})
