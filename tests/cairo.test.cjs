const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const game = path.join(__dirname, '..', 'game')

async function street() {
  const B = { meta: { kit: {} } }
  const context = vm.createContext({
    B,
    img(file) {
      const data = fs.readFileSync(path.join(game, file))
      assert.equal(data.toString('ascii', 8, 12), 'WEBP', file)
      return { width: 400, height: 300 }
    },
  })
  const art = vm.runInContext(fs.readFileSync(path.join(game, 'cairo.js'), 'utf8') + '\nCairo', context)
  await art.load()
  return { art, B, context }
}

test('market sprites and traffic reference available art and use the tyre line as baseline', async () => {
  const { art, B } = await street()
  for (const sprite of Object.values(art.obstacles)) assert.ok(B[sprite])
  const fleet = require('../game/assets/life/life.json').cars
  const cycle = new Set(Array.from({ length: 28 }, (_, index) => art.vehicle(index)))
  for (const name of cycle) assert.ok(B.meta.kit[name] || fleet[name], name)
  for (const [name, m] of Object.entries(B.meta.kit)) {
    assert.ok(cycle.has(name), name)
    assert.equal(m.top, m.h)
    assert.equal(m.len, m.w)
    assert.equal(m.h, m.w * B[name].height / B[name].width)
  }
})

test('the title vehicle exits without adding a traffic or collision entity', async () => {
  const { art, context } = await street()
  for (const [W, H] of [[390, 844], [1280, 720]]) {
    const frames = []
    Object.assign(context, {
      W, H, HX: 0.2 * W, U: Math.min(H * 0.165, W / 6.2), SH: 0.45,
      mode: 'title', G: Object.freeze({ x: 0 }), drawCar: c => frames.push(c),
    })
    art.introRide()
    context.mode = 'play'
    context.tOut = 0.95
    art.introRide()
    context.tOut = 1
    art.introRide()
    const left = c => context.HX + (c.x - (c.z + 0.72) * context.SH) * context.U
    assert.equal(frames.length, 2)
    assert.equal(frames[0].kind, 'tuktuk')
    assert.ok(left(frames[0]) + frames[0].len * context.U <= W)
    assert.ok(left(frames[1]) >= W)
  }
})
