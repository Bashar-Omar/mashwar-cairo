// Reuse the baked lighting, animation poses and exact silhouette of each sheet.
// Recolour once at load time. No pixel reads or filter passes during a run.
const Wardrobe = (() => {
  const storageKey = 'mashwar-cairo-jacket'
  const clamp = value => Math.min(1, Math.max(0, value))
  let nile = true
  try { nile = localStorage.getItem(storageKey) !== 'red' } catch {}

  function make(anim) {
    const sheet = document.createElement('canvas')
    const { width, height } = anim.img
    sheet.width = width
    sheet.height = height
    const ctx = sheet.getContext('2d')
    ctx.drawImage(anim.img, 0, 0)
    const pixels = ctx.getImageData(0, 0, width, height)
    const data = pixels.data
    for (let x = 0; x < width; x++) {
      let edge = -1
      for (let y = Math.floor(height * 0.68); y >= 0; y--) {
        const i = (y * width + x) * 4
        if (!data[i + 3]) continue
        const r = data[i], g = data[i + 1], b = data[i + 2]
        // The skin and parcel carry much more yellow than the red fabric.
        const dye = clamp((r - g - 12) / 29) * clamp(((r - g) * 0.61 - (g - b)) / 15)
        if (!dye) continue
        if (edge < 0 && dye > 0.55) edge = y
        const hem = edge > height * 0.49 && edge - y < 4
        const shade = r - g
        data[i] += dye * (hem ? 0.08 * shade : -1.12 * shade)
        data[i + 1] += dye * shade * (hem ? 0.56 : 0.46)
        data[i + 2] += dye * (hem ? -0.32 * b : g - b + 0.51 * shade)
      }
    }
    ctx.putImageData(pixels, 0, 0)
    return sheet
  }

  function prepare(animations) {
    try {
      for (const anim of Object.values(animations)) anim.nile = make(anim)
      return true
    } catch (error) {
      if (error.name !== 'SecurityError') throw error
      // A browser may disallow canvas readback. Retain a fully playable outfit.
      nile = false
      return false
    }
  }
  function toggle() {
    nile = !nile
    try { localStorage.setItem(storageKey, nile ? 'nile' : 'red') } catch {}
  }
  return { prepare, toggle, sprite: anim => nile ? (anim.nile ?? anim.img) : anim.img, get nile() { return nile } }
})()
