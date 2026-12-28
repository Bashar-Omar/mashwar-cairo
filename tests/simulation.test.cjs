const test = require('node:test')
const assert = require('node:assert/strict')
const Runner = require('../game/simulation.js')

function step(g, frames) {
  for (let i = 0; i < frames; i++) g.step(1 / 120)
}

test('replaying a seed reproduces road, rooftop and awning geometry', () => {
  const a = new Runner(1975), b = new Runner(1975)
  assert.deepEqual(a.segs, b.segs)
  assert.deepEqual(a.obs, b.obs)
  assert.notDeepEqual(a.obs, new Runner(972).obs)
  for (const kind of ['stair','roof','slab','awning'])
    assert.ok(a.segs.some(s => s.kind === kind))
})

test('release cuts a jump and the buffer waits for contact', () => {
  const a = new Runner(), b = new Runner()
  a.press()
  b.press()
  b.release()
  step(a, 48)
  step(b, 48)
  assert.ok(a.y > b.y)
  step(a, 56)
  a.release()
  a.press()
  assert.ok(a.buffer > 0)
  step(a, 15)
  assert.equal(a.events.filter(e => e === 'jump').length, 2)
})

test('stairs can be climbed and awnings bounce the courier back up', () => {
  const g = new Runner()
  const stair = g.segs.find(s => s.kind === 'stair')
  g.x = stair.x0
  g.press()
  assert.equal(g.seg, stair)
  step(g, 100)
  assert.ok(g.y > 0)
  const pad = g.segs.find(s => s.kind === 'awning')
  Object.assign(g, { x: pad.x0 + 0.05, y: pad.y0 + 0.01, vy: -2, air: true, seg: null })
  step(g, 2)
  assert.ok(g.bounced && g.vy > 0)
})

test('throw has a windup, uses one parcel and rewards three catches', () => {
  const g = new Runner()
  g.speedK = 1
  g.streak = 2
  const house = { paint: 0 }
  g.people = [{ x: 4, y: 0, house, paint: 0 }]
  g.obs = []
  assert.ok(g.aim())
  assert.ok(g.throwParcel())
  assert.equal(g.throwParcel(), false)
  assert.equal(g.parcels, 4)
  step(g, 8)
  assert.equal(g.shots.length, 0)
  step(g, 105)
  assert.equal(g.delivered, 1)
  assert.equal(g.score, 30)
  assert.equal(g.parcels, 6)
  assert.equal(house.painting, true)
})

test('a hit drops parcels and protects briefly against repeated damage', () => {
  const g = new Runner()
  g.x = 3.61
  step(g, 1)
  assert.equal(g.parcels, 3)
  assert.ok(g.invuln > 0)
  step(g, 20)
  assert.equal(g.parcels, 3)
  assert.equal(g.state, 'run')
})

test('an empty bag ends a run on collision and locks out throws', () => {
  const g = new Runner()
  g.parcels = 0
  g.x = 3.61
  step(g, 1)
  assert.equal(g.state, 'over')
  assert.equal(g.throwParcel(), false)
})
