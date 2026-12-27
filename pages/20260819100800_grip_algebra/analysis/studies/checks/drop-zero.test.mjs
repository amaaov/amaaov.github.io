import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {applyObjectEvent, objectRelation} from '../../../object_relation.js'
import {occupancyState} from '../../../holding.js'
import {courtPicture} from '../../../toss.js'
import {scheduleEpisode, siteswapCanPlay} from '../../../siteswap_episode.js'

function trace(n, word) {
  const events = {T: 'throw', C: 'catch', D: 'drop', M: 'dump'}
  const props = Array.from({length: n}, () => ({retained: true, returnDue: false}))
  const active = [], inventory = [], sizes = [], heldParity = []
  function record() {
    const held = s => s.retained
    active.push(occupancyState(props.filter(s => objectRelation(s) !== 'abandoned').map(held)))
    sizes.push(props.filter(s => objectRelation(s) !== 'abandoned').length)
    heldParity.push(props.filter(held).length % 2)
    inventory.push(occupancyState(props.map(held)))
  }
  record()
  for (const letter of word) {
    const source = 'TM'.includes(letter) ? 'tained' : 'leased'
    const i = props.findIndex(s => objectRelation(s) === source)
    assert.ok(i >= 0)
    props[i] = applyObjectEvent(props[i], events[letter])
    record()
  }
  return {active, inventory, sizes, heldParity}
}

test('retiring labels adds the empty vertex and changes the pure state counts', () => {
  for (let n = 0; n <= 6; n++) {
    const counts = {'∅':0, 'α':0, 'κ':0, 'ακ':0}
    for (let code = 0; code < 3**n; code++) {
      const states = Array.from({length:n}, (_,i) => Math.floor(code / 3**i) % 3)
      const active = states.filter(x => x !== 0).map(x => x === 2)
      counts[occupancyState(active)]++
    }
    const pure = 2**n-1
    assert.deepEqual(counts, {'∅':1, 'α':pure, 'κ':pure, 'ακ':3**n-1-2*pure})
  }
})

test('the last missed return leaves the inventory free and the task empty', () => {
  assert.deepEqual(trace(1, 'TD'), {active:['κ','α','∅'], inventory:['κ','α','α'], sizes:[1,1,0], heldParity:[1,0,0]})
  assert.deepEqual(trace(1, 'M').active, ['κ','∅'])
  assert.deepEqual(trace(2, 'TD').active, ['κ','ακ','κ'])
  assert.deepEqual(trace(2, 'TTD').active, ['κ','ακ','α','α'])
  assert.deepEqual(trace(3, 'TTD').active, ['κ','ακ','ακ','ακ'])
})

test('the same prefix can mean a recovery or a loss before the zero endpoint', () => {
  assert.deepEqual(trace(3, 'TC').active, trace(3, 'TD').active)
  assert.deepEqual(trace(3, 'TC').active, ['κ','ακ','κ'])
  assert.notDeepEqual(trace(3, 'TCMMM').active, trace(3, 'TDMM').active)
  const changes = signs => signs.filter((sign, i) => sign !== signs[i-1])
  assert.deepEqual(trace(2, 'TCMM').active, ['κ','ακ','κ','κ','∅'])
  assert.deepEqual(trace(2, 'TDM').active, changes(trace(2, 'TCMM').active))
})

test('even both sign channels miss a two-drop difference', () => {
  for (let n = 4; n <= 9; n++) {
    const tail = 'M'.repeat(n-2)
    const losses = trace(n, 'TTDD'+tail)
    const other = trace(n, 'TMMC'+tail)
    assert.deepEqual(losses.active, other.active)
    assert.deepEqual(losses.inventory, other.inventory)
    assert.notDeepEqual(losses.sizes, other.sizes)
    assert.equal(losses.active.indexOf('∅'), n+2)
  }
  assert.deepEqual(trace(4,'TTDDMM').active, ['κ','ακ','ακ','ακ','κ','κ','∅'])
})

test('rendered zero needs the event and input context', () => {
  const picture = (source, timeBeat) => courtPicture({source, timeBeat, dwellRatio:0.75})
  const beat = scheduleEpisode('76', true).break.beat
  const miss = picture('76', beat)
  assert.equal(miss.state, '∅')
  assert.equal(miss.ballCount, 0)
  assert.equal(miss.positions.filter(p => p.abandoned).length, 2)
  assert.equal(picture('2-', 1.99).state, 'κ')
  assert.equal(picture('2-', 2).state, '∅')
  assert.equal(siteswapCanPlay('('), false)
  assert.equal(picture('(', 2).state, '∅')
})

test('the recorded census separates short sessions from ambiguous endings', () => {
  const rows = readFileSync(new URL('../drop_zero.txt',import.meta.url), 'utf8')
    .trim().split('\n').map(line => line.split(' ').map(Number))
  assert.equal(rows.length, 7*7)
  assert.deepEqual(rows.find(([n,t]) => n === 4 && t === 6), [4,6,40,32,1,2,2,1,0,0])
  for (const [index, [n, steps, histories, traces, ambiguous, spread]] of rows.entries()) {
    const [affected, errors, withSizes, sizeSpread] = rows[index].slice(6)
    assert.ok(affected <= histories && errors >= ambiguous && affected >= 2*ambiguous)
    assert.ok(errors <= affected-ambiguous)
    if (!ambiguous) assert.equal(affected,0)
    if (!sizeSpread) assert.equal(withSizes,0)
    assert.ok(0 <= withSizes && withSizes <= affected)
    assert.equal(spread, bound(n,steps,0))
    assert.equal(sizeSpread, bound(n,steps,1))
    assert.equal(n, Math.floor(index/7))
    assert.equal(steps, n+index%7)
    assert.ok(histories >= traces && traces >= ambiguous)
    if (n <= 3 || steps < n+2) assert.equal(ambiguous, 0)
    if (n >= 4 && steps === n+2) assert.ok(ambiguous > 0 && spread === 2)
  }
})

function bound(n, length, extra) {
  return 2*Math.floor(Math.max(0,Math.min(n-2,length-n-extra))/2)
}

test('the bounds are attained and held parity singles out each miss', () => {
  for (let n = 4; n <= 12; n++) for (let length = n+2; length <= n+14; length++) {
    for (const extra of [0,1]) {
      const gap = bound(n,length,extra)
      if (!gap) continue
      const spare = length-n-gap-extra
      const prefix = 'TC'.repeat(Math.floor(spare/2))
      const suffix = 'M'.repeat(n-gap-extra-1) + (spare%2 ? 'TD' : 'M')
      const a = 'T'.repeat(gap+extra) + 'D'.repeat(gap+extra)
      const b = 'T' + 'TC'.repeat(gap/2-1+extra) + 'M'.repeat(gap) + (extra ? 'D' : 'C')
      const pair = [a,b].map(body => {
        const word = prefix+body+suffix
        const seen = trace(n, word)
        assert.equal(word.length,length)
        assert.equal(seen.active.indexOf('∅'),length)
        for (let i=0; i<length; i++) {
          assert.equal(seen.heldParity[i] === seen.heldParity[i+1],word[i] === 'D')
        }
        return seen
      })
      assert.deepEqual(pair[0].active,pair[1].active)
      if (extra) assert.deepEqual(pair[0].sizes,pair[1].sizes)
      assert.equal(a.split('D').length-b.split('D').length,gap)
    }
  }
})

test('delaying removal until all returns end makes removals visible', () => {
  // Include a recovery, a loss, another throw after a removal and an all-dump run.
  for (const word of ['TCMMTTDD', 'TTDCMMM', 'MTDMM', 'MMMM']) {
    const {active} = trace(4,word)
    assert.equal(active.at(-1),'∅')
    for (let i=0; i<word.length; i++) {
      const visible = active[i] === 'κ' && ['κ','∅'].includes(active[i+1])
      assert.equal(visible, word[i] === 'M')
    }
  }
  // Simply banning later throws still admits both of these histories.
  assert.deepEqual(trace(4,'TTDDMM').active,trace(4,'TMMCMM').active)
})
