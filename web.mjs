// FunPay web server. Serve only public content from docs/, never the repo root.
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
    // Give each Render release a distinct asset URL even when the Telegram menu is cached.
    const build=process.env.RENDER_GIT_COMMIT?.slice(0,12)
    if(key==='index.html' && /^[0-9a-f]{12}$/.test(build||'')){
      bytes=Buffer.from(bytes.toString().replace(/(\.(?:css|js)\?v=)[a-z0-9]+/g,(_,prefix)=>prefix+build))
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
    'Cache-Control':path.startsWith('/assets/') ? 'public, max-age=3600' : 'no-store, max-age=0'
  })
  res.end(req.method === 'HEAD' ? undefined : file.bytes)
})
server.listen(Number(process.env.PORT || 10000),'0.0.0.0')
process.once('SIGTERM', () => server.close())


// Check the linked bot service once per Render startup. Never send user or Telegram data.
if(origin==='https://holypay-web.onrender.com'){
 fetch('https://xyhekxvokqpkaorjnylp.supabase.co/functions/v1/holypay',{signal:AbortSignal.timeout(15000),redirect:'error'})
  .then(r=>r.json()).then(v=>console.info('Bot service ready:',v.ready===true))
  .catch(()=>console.warn('Bot readiness check unavailable'))
}
