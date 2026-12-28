// The portable build keeps every sprite, recording and animation descriptor
// on the device. Keep the ordinary web build small and cacheable by file.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '../game')
const output = path.resolve(__dirname, '../dist')
const text = file => fs.readFileSync(path.join(root, file), 'utf8')
const types = { png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', wav: 'audio/wav', json: 'application/json' }
const assets = {}
const encode = name => {
  const data = fs.readFileSync(path.join(root, name))
  const type = types[path.extname(name).slice(1)]
  if (!type) throw new Error('Unsupported asset ' + name)
  return 'data:' + type + ';base64,' + data.toString('base64')
}
for (const name of fs.readdirSync(path.join(root, 'assets'), { recursive: true })) {
  const key = 'assets/' + name.split(path.sep).join('/')
  if (fs.statSync(path.join(root, key)).isFile()) assets[key] = encode(key)
}
assets['favicon.png'] = encode('favicon.png')
const embedded = `const bundledFiles = ${JSON.stringify(assets)};
function localFile(name) {
  const file = bundledFiles[name.split('?')[0]];
  if (!file) throw new Error('Missing local file: ' + name);
  return file;
}
function localRead(name) {
  const file = localFile(name);
  const raw = atob(file.slice(file.indexOf(',') + 1));
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return Promise.resolve(new Response(bytes));
}
const Resources = { url: localFile, read: localRead };`
const html = text('index.html')
  .replace('<link rel="stylesheet" href="city.css">', () => '<style>' + text('city.css') + '</style>')
  .replace(/<link rel="preload"[^>]+>/g, '')
  .replace(/(href|src)="(assets\/[^"]+|favicon.png)"/g, (_, attr, name) => attr + '="' + assets[name] + '"')
  .replace(/<script src="([^"]+)"><\/script>/g, (_, file) => {
    const source = file === 'resources.js' ? embedded : text(file)
    return '<script>\n' + source + '\n</script>'
  })
if (/\bfetch\(|\b(?:src|href)="(?!data:)|i.src = n \?/.test(html)) throw new Error('Unbundled dependency')
fs.mkdirSync(output, { recursive: true })
fs.writeFileSync(path.join(output, 'Mashwar-Cairo.html'), html)
console.log('Packed ' + Object.keys(assets).length + ' files')
