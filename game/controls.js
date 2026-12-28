// Input and overlays only. The simulation owns the movement and scoring.
const Controls = (() => {
  const el = id => document.getElementById(id)
  const jumpKeys = new Set(['Space', 'ArrowUp', 'KeyW'])
  const throwKeys = new Set(['KeyX', 'Enter', 'ArrowRight', 'KeyD'])
  const held = new Set()
  let paused = false
  let outfits = false
  function showOutfit() {
    const name = Wardrobe.nile ? 'تركواز' : 'أحمر'
    el('fabric').textContent = name
    el('outfit').dataset.color = Wardrobe.nile ? 'nile' : 'red'
    el('outfit').setAttribute('aria-label', 'غيّر الجاكت، الحالي ' + name)
  }
  let routeSeed
  let touch = matchMedia('(pointer: coarse)').matches

  function clear() {
    if (held.size && G) G.release()
    held.clear()
  }

  function audioState() {
    const state = Snd.state
    el('sound').setAttribute('aria-pressed', String(!state.muted))
    el('music').setAttribute('aria-pressed', String(state.music))
  }

  function sync() {
    const playing = mode === 'play' && !paused
    const title = mode === 'title'
    const over = mode === 'over'
    document.body.dataset.mode = paused ? 'paused' : mode
    el('outfit').hidden = !title || !outfits
    showOutfit()
    el('splash').hidden = !title
    el('tools').hidden = !window.ready
    el('loading').hidden = !!window.ready
    el('guide').hidden = !window.ready
    el('play').hidden = !window.ready
    el('card').hidden = !(paused || over)
    el('pause').hidden = !playing
    el('area').hidden = !playing
    el('touch').hidden = !playing || !touch
    el('retry').hidden = !over
    el('guide').textContent = touch ? 'الشمال للنط  •  اليمين للرمي' : 'انط بـ Space  •  ارمي بـ X  •  وقّف بـ Esc'
    if (paused || over) {
      clear()
      el('heading').textContent = paused ? 'استراحة على السريع' : 'خلص المشوار!'
      el('stats').textContent = paused
        ? 'دوس مطوّل عشان تنط أعلى وتطلع السلم.\nارمي لما دايرة الزبون تنوّر.\n٣ توصيلات ورا بعض بترجّع اللون للبيت.'
        : G.score + ' نقطة  •  أعلى نتيجة ' + best + '\nوصّلت ' + G.delivered + ' طرود  •  أطول سلسلة ' + G.bestStreak
      el('continue').textContent = paused ? 'كمّل المشوار' : 'مشوار جديد'
    }
    audioState()
  }

  function run(seed) {
    if (!window.ready) return
    clear()
    paused = false
    Snd.pause(false)
    Snd.init()
    routeSeed = seed ?? (+P.get('seed') || 1 + Math.floor(Math.random() * 1e9))
    start(routeSeed)
    last = performance.now()
  }

  function pause(value) {
    if (mode !== 'play' || paused === value) return
    paused = value
    clear()
    Snd.pause(paused)
    if (paused) draw()
    last = performance.now()
    sync()
  }

  function home() {
    clear()
    paused = false
    Snd.pause(false)
    mode = 'title'
    cars.length = fx.length = 0
    note = null
    newRun()
    sync()
  }

  function audio(which) {
    const label = Snd.toggle(which)
    if (!paused && mode === 'play') note = { s: label, t: 1.2 }
    audioState()
  }

  function press(id, action) {
    if (!window.ready || paused) return
    if (mode === 'title') return run()
    if (mode === 'over') {
      if (overT > 0.7) run()
      return
    }
    if (action === 'throw') return G.throwParcel()
    if (!held.size) G.press()
    held.add(id)
  }

  function release(id) {
    if (held.delete(id) && !held.size && mode === 'play') G.release()
  }

  function bindPointer(node, action) {
    node.addEventListener('pointerdown', e => {
      if (e.button !== 0) return
      e.preventDefault()
      node.setPointerCapture(e.pointerId)
      if (e.pointerType === 'touch' && !touch) {
        touch = true
        sync()
      }
      press(e.pointerId, action ?? (e.clientX < innerWidth / 2 ? 'jump' : 'throw'))
    })
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      node.addEventListener(event, e => release(e.pointerId))
    }
    if (action) node.addEventListener('click', e => {
      if (e.detail === 0) { press('keyboard', action); release('keyboard') }
    })
  }

  function setup() {
    const click = (id, handler) => el(id).addEventListener('click', () => {
      el(id).blur()
      handler()
    })
    click('play', () => run())
    click('continue', () => paused ? pause(false) : run())
    click('retry', () => run(routeSeed))
    click('home', home)
    click('outfit', () => {
      Wardrobe.toggle()
      showOutfit()
      draw()
    })
    click('music', () => audio('music'))
    click('sound', () => audio('mute'))
    click('pause', () => pause(true))
    bindPointer(cv)
    bindPointer(el('jump'), 'jump')
    bindPointer(el('toss'), 'throw')
    addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || !window.ready) return
      if (e.target?.tagName === 'BUTTON' && ['Space','Enter'].includes(e.code)) return
      if (jumpKeys.has(e.code) || throwKeys.has(e.code)) e.preventDefault()
      if (e.repeat) return
      if (e.code === 'Escape' || e.code === 'KeyP') return pause(!paused)
      if (e.code === 'KeyM') return audio('music')
      if (e.code === 'KeyN') return audio('mute')
      if (paused && e.code === 'Space') return pause(false)
      if (jumpKeys.has(e.code)) press(e.code, 'jump')
      if (throwKeys.has(e.code)) press(e.code, 'throw')
    })
    addEventListener('keyup', e => release(e.code))
    addEventListener('blur', () => pause(true))
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true) })
    cv.addEventListener('contextmenu', e => e.preventDefault())
  }

  function hud(aimed, stair) {
    if (mode !== 'play') return
    const district = Cairo.district(G.x)
    if (el('area').textContent !== district) el('area').textContent = district
    if (!touch) return
    el('toss').classList.toggle('hot', !!aimed)
    el('jump').classList.toggle('hot', !!stair && stair.x0 - G.x < 1.6)
  }

  function failed() {
    el('loading').textContent = 'التحميل وقف، جرّب تاني'
    el('play').hidden = false
    el('play').textContent = 'إعادة التحميل'
    el('play').onclick = () => location.reload()
  }
  return { enableOutfits(value) { outfits = value }, setup, sync, failed, hud, get paused() { return paused } }
})()
