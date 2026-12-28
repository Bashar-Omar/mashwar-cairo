// Run against a local server or the deployed site. Uses real Chromium input.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const url = new URL(process.argv[2] ?? 'http://127.0.0.1:8000')
url.searchParams.set('seed', '187')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  await exercise(1366, 768, false)
  await exercise(390, 844, true)
  await exercise(320, 568, true)
} finally {
  await browser.close()
}

async function exercise(width, height, touch) {
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1
  })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  const activate = id => touch ? page.tap(id) : page.click(id)
  await page.goto(url.href)
  await page.waitForFunction(() => window.ready)
  await activate('#outfit')
  assert.equal(await page.evaluate(() => Wardrobe.nile), false)
  await activate('#outfit')
  await activate('#play')
  await page.waitForFunction(() => Snd.state.ready && G.x > 0.1 && mode === 'play')
  await activate('#sound')
  assert.equal(await page.evaluate(() => Snd.state.muted), true)
  await activate('#sound')

  // Step time explicitly so a slow CI host cannot skip the airborne frames.
  await page.evaluate(() => { window.manual = true })
  const initial = await page.evaluate(() => G.segs.slice(0, 5))
  if (touch) {
    const cdp = await page.context().newCDPSession(page)
    const point = async (selector, id) => {
      const box = await page.locator(selector).boundingBox()
      return { id, x: box.x + box.width / 2, y: box.y + box.height / 2 }
    }
    const left = await point('#jump', 1)
    const right = await point('#toss', 2)
    for (const touchPoints of [[left], [left, right]]) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints })
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } else {
    await page.keyboard.down('Space')
    await page.keyboard.press('x')
    await page.keyboard.up('Space')
  }
  assert.deepEqual(await page.evaluate(() => {
    for (let i = 0; i < 5; i++) tick(0.04)
    return [G.air, !G.holding, G.shots.length, G.parcels, heroFrame()[0] === A.jump]
  }), [true, true, 1, 4, true])

  if (touch) await activate('#pause')
  else await page.keyboard.press('Escape')
  await page.waitForFunction(() => Controls.paused && Snd.state.ctx === 'suspended')
  const paused = await page.evaluate(() => { window.manual = false; return [clock, G.x, G.shots[0].z] })
  await page.setViewportSize({ width: height, height: width })
  await page.waitForFunction(() => cv.width === Math.round(innerWidth * Math.min(devicePixelRatio, 2)))
  assert.equal(await page.evaluate(() => cx.getImageData(5, 5, 1, 1).data[3]), 255)
  assert.deepEqual(await page.evaluate(() => [clock, G.x, G.shots[0].z]), paused)
  await activate('#continue')
  await page.waitForFunction(() => !G.air && Snd.state.ctx === 'running')
  assert.ok(await page.evaluate(() => G.x) > paused[1])

  if (!touch) {
    await page.setViewportSize({ width: 640, height: 360 })
    await activate('#pause')
    await activate('#home')
    await page.evaluate(() => { window.manual = true })
    await activate('#play')
    // Spend remaining parcels and let the next collision end the run.
    await page.evaluate(() => {
      window.manual = true
      for (let i = 0; i < 85 && mode === 'play'; i++) {
        G.throwParcel()
        tick(0.04)
      }
    })
    assert.equal(await page.evaluate(() => mode), 'over')
    await activate('#retry')
    assert.deepEqual(await page.evaluate(() => G.segs.slice(0, 5)), initial)
    assert.equal(await page.evaluate(() => G.parcels), 5)
  }
  await activate('#pause')
  await activate('#home')
  assert.equal(await page.evaluate(() => mode), 'title')
  assert.deepEqual(errors, [])
  console.log(`Passed ${width} × ${height} and rotation, ${touch ? 'touch' : 'keyboard'}`)
  await page.close()
}
