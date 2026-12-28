// Environment-only Cairo details. World coordinates stay locked to the shop
// apertures while the original window and character animations run underneath.
const Cairo = (() => {
  // Width in courier heights. All four textures are trimmed to the tyre line.
  const widths = { taxi: 2.08, tuktuk: 1.55, microbus: 2.42, watermelon: 2.08 }
  const traffic = [
    'taxi', 'microbus', 'watermelon', 'tuktuk', 'flower', 'icecream',
    'microbus', 'taxi', 'movers', 'watermelon', 'tuktuk', 'micro', 'bus', 'cabrio',
  ]

  const props = [
    'satellite', 'pigeons', 'laundry', 'bougainvillea', 'lanterns',
    'mashrabiya', 'balconies', 'ful', 'cafe', 'oranges', 'produce',
  ]
  const obstacles = { crate: 'oranges', stall: 'produce' }

  async function load() {
    await Promise.all([...Object.keys(widths), ...props].map(async name => {
      const sprite = await img(`assets/cairo/${name}.webp`)
      B[name] = sprite
      const w = widths[name]
      if (!w) return
      const h = w * sprite.height / sprite.width
      B.meta.kit[name] = { w, h, len: w, x0: 0, top: h }
    }))
  }

  // The driver pulls away on Start. Keep the entire departure ahead of the
  // first jump, even on a narrow phone. This vehicle never enters the sim.
  function introRide() {
    const elapsed = mode === 'title' ? 0 : tOut
    if (elapsed >= 1) return
    const z = 1.98
    const left = W * (W > H ? 0.66 : 0.6) + elapsed ** 2 * W * 0.55
    const x = G.x + (left - HX) / U + (z + 0.72) * SH
    drawCar({ kind: 'tuktuk', x, z, len: widths.tuktuk })
  }

  const districts = ['وسط البلد', 'باب اللوق', 'العتبة', 'الحسين', 'الجمالية', 'الدرب الأحمر']
  const shops = {
    up: [
      [5.6, 1.163, 1.94, '#195664', ['فوانيس الحسين', 'فوانيس المعز', 'قفازات النصر']],
      [10.5, 1.163, 1.86, '#933c2a', ['فرن بلدي', 'مخبز الصفا', 'عيش سخن']],
    ],
    flat: [
      [1.60, 1.164, 2.1, '#29435a', ['راديو مصر', 'صوت البلد', 'راديو شريف']],
      [6.30, 1.164, 2.1, '#15645c', ['قهوة رضا', 'قهوة الباشا', 'قهوة الميدان']],
    ],
    down: [
      [5, 1.164, 1.95, '#724437', ['ساعات الفجر', 'ساعات بيومي', 'ساعات رمسيس']],
    ],
  }

  const boards = new Map()
  function sign(label, color, lit) {
    const key = label + Number(lit)
    if (boards.has(key)) return boards.get(key)
    const tile = document.createElement('canvas')
    tile.width = 540
    tile.height = 84
    const c = tile.getContext('2d')
    const paper = lit ? '#ffe2a0' : '#ebe6dc'
    c.fillStyle = lit ? '#502b24' : '#736e74'
    c.fillRect(0, 0, 540, 84)
    c.fillStyle = lit ? color : '#969399'
    c.fillRect(2, 2, 536, 73)
    c.strokeStyle = paper
    c.lineWidth = 2
    c.strokeRect(8, 7, 524, 62)
    c.fillStyle = paper
    c.textAlign = 'center'
    c.font = 'bold 47px Tahoma, "Noto Sans Arabic", sans-serif'
    c.fillText(label, 270, 51, 400)
    for (const x of [40, 500]) {
      c.save()
      c.translate(x, 38)
      c.rotate(Math.PI / 4)
      c.fillRect(-8, -8, 16, 16)
      c.restore()
    }
    boards.set(key, tile)
    return tile
  }

  function lanternShop(x, lit) {
    const left = X(x + 4.66), top = Y(1.0), width = 1.88 * U, height = 0.665 * U
    if (left > W || left + width < 0) return
    cx.drawImage(B.lanterns, left, top, width, height)
    if (!lit) return
    // Local candlelight, clipped inside the glass. Each wick has its own phase.
    cx.save()
    cx.beginPath()
    cx.rect(left, top, width, height)
    cx.clip()
    for (const t of [0.12, 0.31, 0.5, 0.70, 0.89]) {
      const px = left + t * width, py = top + height * 0.59
      const r = U * (0.21 + 0.035 * Math.sin(clock * 5 + 17 * t))
      const glow = cx.createRadialGradient(px, py, 0, px, py, r)
      glow.addColorStop(0, '#fff5b897')
      glow.addColorStop(1, '#f7963000')
      cx.fillStyle = glow
      cx.fillRect(px - r, py - r, 2 * r, 2 * r)
    }
    cx.restore()
  }

  function front(h, lit) {
    const variant = Math.floor(h.a / 32) % 3
    for (const [x, z, w, color, names] of shops[h.art] || []) {
      const board = sign(names[variant], color, lit)
      cx.drawImage(board, X(h.a + x - w / 2), Y(z + 0.14), U * w, 0.295 * U)
    }
    // Keep the drying line clear of the vent and the customer. The same clip
    // as the shopfront reveals each decoration when a delivery restores colour.
    const roof = h.a
    cx.save()
    if (!lit) cx.filter = 'grayscale(1)'
    if (h.art === 'flat') {
      place('bougainvillea', roof + 2.12, 1.36, 0.82)
      place('bougainvillea', roof + 7.58, 1.32, 0.96)
      place('pigeons', roof + 0.6, 2.78, 1.12)
      const sway = Math.sin(clock * 2 + roof) * 0.022
      cx.translate(0, Y(2.78))
      cx.transform(1, 0, sway, 1, 0, 0)
      cx.translate(0, -Y(2.78))
      place('laundry', roof + 8.02, 2.78, 1.88)
    } else if (h.art === 'up') {
      if (variant !== 2) lanternShop(roof, lit)
      place('satellite', roof + 8.35, 2.78, 1.02)
      place('bougainvillea', roof + 8.86, 1.33, 0.85)
    } else {
      place('satellite', roof + 0.42, 2.78, 0.95)
      place('bougainvillea', roof + 1.22, 1.31, 1.08)
    }
    cx.restore()
  }

  // World-space bottom anchoring keeps every prop grounded when the camera rises.
  function place(name, x, y, width) {
    const left = X(x), w = width * U
    if (left + w < 0 || left > W) return
    const sprite = B[name], height = w * sprite.height / sprite.width
    cx.drawImage(sprite, left, Y(y) - height, w, height)
  }

  function market(h) {
    const intro = h.a < 0
    const cafe = !intro && Math.floor(h.a / 10) % 2 === 0
    const left = intro ? (W > H ? 5.16 : 4.15) : h.b - 2.85
    // Frame the view of the tower. These distant facades have no playable roofs.
    cx.save()
    cx.globalAlpha = 0.88
    if (intro) place('balconies', -4.1, -0.02, 2.62)
    place(cafe ? 'balconies' : 'mashrabiya', left, -0.02, 2.55)
    cx.restore()
    const x = intro && W <= H ? 1.0 : left - 0.12
    if (X(x) > W || X(x + 2) < 0) return
    const w = cafe ? 1.78 : 1.28
    shadow(X(x + w / 2), GY, w * U * 0.5, 0.32)
    place(cafe ? 'cafe' : 'ful', x, 0, w)
    if (!cafe) steam(x + w * 0.51, w * B.ful.height / B.ful.width)
  }

  function steam(x, y) {
    cx.save()
    cx.lineWidth = U * 0.027
    cx.lineCap = 'round'
    for (let i = 0; i < 3; i++) {
      const t = (clock * 0.72 + i / 3) % 1
      const px = X(x + 0.06 * Math.sin(6 * t + i)), py = Y(y + t * 0.48)
      cx.strokeStyle = `rgba(255,250,235,${0.54 * Math.sin(Math.PI * t)})`
      cx.beginPath()
      cx.moveTo(px, py)
      cx.bezierCurveTo(px - U * 0.13, py - U * 0.08, px + U * 0.11, py - U * 0.11, px, py - U * 0.18)
      cx.stroke()
    }
    cx.restore()
  }

  function squares() {
    const palette = ['#dd5431', '#f9ca54', '#22857d', '#ffedc0']
    for (const h of G.houses) {
      if (h.type !== 'open' || X(h.a) > W || X(h.b) < 0) continue
      market(h)
      if (h.a < 0) continue
      const span = h.b - h.a
      cx.save()
      cx.translate(X(h.a), Y(3.1))
      cx.scale(U, U)
      cx.strokeStyle = 'rgba(54,37,40,.7)'
      cx.lineWidth = 0.015
      cx.beginPath()
      cx.moveTo(0, 0)
      cx.quadraticCurveTo(span / 2, 1.48, span, 0)
      cx.stroke()
      for (let i = 1; i < 20; i++) {
        const t = i / 20
        cx.save()
        cx.translate(t * span, 2.96 * t * (1 - t))
        cx.rotate(Math.atan(2.96 * (1 - 2 * t) / span))
        cx.fillStyle = palette[i % 4]
        cx.beginPath()
        cx.moveTo(-0.13, 0)
        cx.lineTo(0.13, 0)
        cx.lineTo(Math.sin(clock * 3 + i * 0.32) * 0.065, 0.31)
        cx.fill()
        cx.restore()
      }
      cx.restore()
    }
  }
  return {
    load, obstacles, introRide, front, squares,
    vehicle: index => traffic[index % traffic.length],
    district: x => districts[Math.floor(x / 42) % districts.length],
  }
})()
