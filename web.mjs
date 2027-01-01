// HolyPay web server. Serve only public content from docs/, never the repo root.
import {createServer} from 'node:http'
import {readFileSync, readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {extname} from 'node:path'

const root = fileURLToPath(new URL('./docs/', import.meta.url))
const staticOrigin = 'https://holypay.onrender.com'
const origin = new URL(process.env.RENDER_EXTERNAL_URL || staticOrigin).origin
const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.webp':'image/webp', '.png':'image/png', '.svg':'image/svg+xml',
  '.woff2':'font/woff2', '.ico':'image/x-icon', '.jpg':'image/jpeg'
}
const files = new Map()
for (const folder of ['', 'assets/']) {
  for (const entry of readdirSync(root + folder, {withFileTypes:true})) {
    const type = types[extname(entry.name)]
    if (!type || !entry.isFile() || entry.name.startsWith('.')) continue
    const key = folder + entry.name
    let bytes = readFileSync(root + key)
    if (key === 'tonconnect-manifest.json' || key === 'ton-wallet.js') {
      bytes = Buffer.from(bytes.toString().replaceAll(staticOrigin + '/', origin + '/'))
    }
    files.set('/' + key, {type, bytes})
  }
}
for (const key of ['/index.html','/app.js','/app.css','/assets/seated.webp']) {
  if (!files.get(key)?.bytes.length) throw new Error('Missing public file: ' + key)
}
files.set('/', files.get('/index.html'))
files.set('/healthz', {type:'application/json', bytes:Buffer.from('{"ok":true}')})

const server = createServer((req,res) => {
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {Allow:'GET, HEAD'}).end()
    return
  }
  const path = req.url.split('?',1)[0]
  const file = files.get(path)
  if (!file) return res.writeHead(404).end()
  if (path === '/tonconnect-manifest.json') res.setHeader('Access-Control-Allow-Origin','*')
  res.writeHead(200, {
    'Content-Type':file.type, 'Content-Length':file.bytes.length,
    'Cache-Control':path.startsWith('/assets/') ? 'public, max-age=3600' : 'no-cache'
  })
  res.end(req.method === 'HEAD' ? undefined : file.bytes)
})
server.listen(Number(process.env.PORT || 10000),'0.0.0.0')
process.once('SIGTERM', () => server.close())
