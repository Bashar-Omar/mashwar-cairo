const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { execFileSync } = require('node:child_process')
const root = path.resolve(__dirname, '..')
const read = name => fs.readFileSync(path.join(root, name), 'utf8')

test('all startup scripts exist, parse, and use local assets', () => {
  const html = read('game/index.html')
  for (const [, src] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    assert.doesNotMatch(src, /:|\.\./)
    const p = path.join(root, 'game', src)
    assert.ok(fs.statSync(p).isFile())
    if (src.endsWith('.js')) new vm.Script(read('game/' + src), { filename: src })
  }
})

test('the sound bank includes every requested take and all three loops', () => {
  const js = read('game/snd.js')
  const names = Array.from(js.matchAll(/'([a-z_]+_[0-9]+)'/g), m => m[1] + '.wav')
  const bank = [...new Set([...names, 'music.wav', 'amb.wav', 'town.wav'])].sort()
  assert.deepEqual(bank, fs.readdirSync(path.join(root, 'game/assets/snd')).sort())
  for (const name of bank) {
    const bytes = fs.readFileSync(path.join(root, 'game/assets/snd', name))
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF')
    assert.equal(bytes.toString('ascii', 8, 12), 'WAVE')
    assert.ok(bytes.length > 44)
  }
})

test('portable game embeds all resources and has executable scripts', () => {
  execFileSync(process.execPath, [path.join(root, 'tools/portable.cjs')])
  const html = read('dist/Mashwar-Cairo.html')
  assert.doesNotMatch(html, /<script src=|\bfetch\(|(?:href|src)="(?!data:)/)
  const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), m => new vm.Script(m[1]))
  assert.equal(scripts.length, read('game/index.html').match(/<script src=/g).length)
  const ctx = vm.createContext({ atob, Response })
  scripts[0].runInContext(ctx)
  const bundle = vm.runInContext('bundledFiles', ctx)
  for (const [file, url] of Object.entries(bundle)) {
    const source = fs.readFileSync(path.join(root, 'game', file))
    assert.ok(Buffer.from(url.split(',')[1], 'base64').equals(source), file)
  }
  const files = fs.readdirSync(path.join(root, 'game/assets'), { recursive: true })
  const count = files.filter(f => fs.statSync(path.join(root,'game/assets',f)).isFile()).length
  assert.equal(Object.keys(bundle).length, count + 1)
})
