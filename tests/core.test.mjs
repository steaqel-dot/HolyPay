import test from 'node:test'
import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {authenticate,giftsOf,compareOwners,dispatch} from '../supabase/functions/holypay/core.mjs'
import {configureBot,handler} from '../supabase/functions/holypay/server.mjs'

const secret='test fixture without Telegram access'
function fixture(t){
 const p=new URLSearchParams({auth_date:String(t),user:JSON.stringify({id:42,username:'tester',first_name:'Юзер'}),query_id:'ABC'})
 const message=[...p.entries()].sort().map(([k,v])=>k+'='+v).join('\n')
 const key=createHmac('sha256','WebAppData').update(secret).digest()
 p.set('hash',createHmac('sha256',key).update(message).digest('hex'))
 return p.toString()
}
test('Only current signed launches reach server routes',async()=>{
 const t=123456789, init=fixture(t)
 assert.equal((await authenticate(init,secret,t)).uid,42)
 for(const [s,now] of [[init,t+3601],[init,t-60],[init+'&user=admin',t],[init.replace('tester','admin'),t],['',t]]){
  assert.equal(await authenticate(s,secret,now),null)
 }
 assert.equal(await authenticate(init,'other',t),null)
})
test('Inventory is paginated and ignores ineligible gifts',async()=>{
 const unique=(name,o={})=>({type:'unique',gift:{name,model:{name:'Blue'},base_name:'Ice',...o}})
 const api=async (m,x)=>{
  assert.equal(m,'getUserGifts');assert.equal(x.user_id,24)
  return x.offset?{gifts:[unique('Rare-7'),unique('Rare-4',{is_from_blockchain:true})]}:
   {gifts:[unique('Ice-123'),unique('No-88',{is_burned:true}),{type:'regular'}],next_offset:'opaque'}
 }
 const all=await giftsOf(api,24)
 assert.deepEqual([...all.keys()],['ice-123','rare-7'])
 await assert.rejects(giftsOf(async()=>({gifts:[],next_offset:'repeat'}),24),/large/)
})
test('Both ownership changes are needed, partial results do not settle',()=>{
 const deal={offered:'x',wanted:'y'},a=new Map([['x',{}]]),b=new Map([['y',{}]]),empty=new Map()
 assert.equal(compareOwners(deal,a,b).outcome,'unchanged')
 assert.equal(compareOwners(deal,b,a).outcome,'swapped')
 assert.equal(compareOwners(deal,empty,empty).outcome,'unknown')
 assert.equal(compareOwners(deal,b,empty).outcome,'partial')
 assert.notEqual(compareOwners(deal,new Map([...b,...a]),a).outcome,'swapped')
})
test('Client cannot submit owner, role, verification or replacement gift list',async()=>{
 const who={uid:1,is_admin:false},rpc=async(op,payload)=>({op,payload}),api=async()=>({gifts:[]})
 for(const op of ['admin','block','pause','moderate','close_ticket','applycheck','gate','finish','transfer']){
  await assert.rejects(dispatch({op,is_admin:true},who,rpc,api))
 }
 await assert.rejects(dispatch({op:'create',gift:'ice-123'},who,rpc,api),/ownership/)
 const x=await dispatch({op:'sync',gifts:[{slug:'ice-123'}]},who,rpc,api)
 assert.deepEqual(x.payload.gifts,[])
 assert.deepEqual((await dispatch({op:'state',uid:66},who,rpc,api)).payload,{})
})
test('Menu provisioning verifies the exact URL and preserves third-party webhooks',async()=>{
 for(const previous of ['','https://other.test/already']){
  const history=[]
  const url='https://example.org/app/'
  const fake=async(method,args)=>{
   history.push({method,args})
   if(method==='getWebhookInfo')return {url:previous}
   if(method==='getChatMenuButton')return {type:'web_app',web_app:{url}}
   return true
  }
  const v=await configureBot(fake,url,'https://example.org/hook','hook-test')
  assert.equal(v.menu,true)
  assert.deepEqual(history[1].args.menu_button,{type:'web_app',text:'Открыть',web_app:{url}})
  assert.equal(history.some(x=>x.method==='setWebhook'),!previous)
 }
})
test('The handler fails closed without credentials, rejects spoofed bot updates', async()=>{
 const env={};globalThis.Deno={env:{get:k=>env[k]}}
 const call=(path,body)=>handler(new Request('https://api.example/holypay'+path,{method:'POST',body:JSON.stringify(body),headers:{'content-type':'application/json'}}))
 assert.equal((await call('',{})).status,503)
 env.TELEGRAM_BOT_TOKEN=secret
 assert.equal((await call('',{op:'admin',initData:'fake'})).status,401)
 assert.equal((await call('/hook',{message:{}})).status,403)
 assert.equal((await call('',{op:'install',initData:fixture(Math.floor(Date.now()/1000)),is_admin:true})).status,403)
 delete globalThis.Deno
})
test('Telegram fullscreen, top and bottom insets, fallback and independent browser',()=>{
 const src=readFileSync('docs/launch.js','utf8')
 for(const level of [0,7,8]){
  const calls=[],values={},events={}
  const tg={initData:level?'signed':'',isVersionAtLeast:v=>level>=Number(v),expand:()=>calls.push('expand'),
   requestFullscreen:()=>calls.push('fullscreen'),onEvent:(k,f)=>events[k]=f,
   safeAreaInset:{top:47,bottom:34},contentSafeAreaInset:{top:48},viewportHeight:845}
  const c={window:{Telegram:{WebApp:tg},addEventListener(){}},document:{documentElement:{style:{setProperty:(k,v)=>values[k]=v}}}}
  vm.runInNewContext(src,c)
  assert.deepEqual(calls,level===0?[]:level===7?['expand']:['expand','fullscreen'])
  if(level){assert.equal(values['--tg-top'],'95px');assert.equal(values['--tg-bottom'],'34px')}
  if(level===8){events.fullscreenFailed();assert.equal(calls.at(-1),'expand')}
 }
})
test('UI bundle compiles and contains no private account or simulated trades',()=>{
 const js=['launch','art','app'].map(k=>readFileSync('docs/'+k+'.js','utf8')).join('\n')
 new vm.Script(js)
 assert(!/service_role|TELEGRAM_BOT_TOKEN|notscalt|exampleDeals|initDataUnsafe|FunPay\\.com/i.test(js))
})

test('Locked Telegram gifts cannot be offered but stay visible during inventory sync',async()=>{
 const member={uid:42}, rpc=async(op,x)=>x
 const api=async()=>({gifts:[{type:'unique',gift:{name:'Snow-1'},next_transfer_date:Math.ceil(Date.now()/1000)+5000}]})
 assert.equal((await dispatch({op:'sync'},member,rpc,api)).gifts.length,1)
 await assert.rejects(dispatch({op:'create',gift:'snow-1'},member,rpc,api),/cooldown/)
})
test('Signed requests bind RPC identity to Telegram, hide the outbox and respect bot settings', async()=>{
 const env={TELEGRAM_BOT_TOKEN:secret,HOLYPAY_ADMIN_ID:'42',SUPABASE_URL:'https://db.example.test',
  HOLYPAY_APP_URL:'https://app.example.test/mini/',SUPABASE_SECRET_KEYS:JSON.stringify({default:'sb_secret_fixture'})}
 const originalFetch=globalThis.fetch
 const seen=[]
 const id='3c8c5b34-0f18-4bab-90c1-a83754e036d9'
 const signed=fixture(Math.floor(Date.now()/1000))
 const call=(op,data={},origin='https://app.example.test')=>handler(new Request('https://db.example.test/functions/v1/holypay',{
  method:'POST',headers:{'content-type':'application/json',origin},body:JSON.stringify({op,initData:signed,...data})}))
 globalThis.Deno={env:{get:k=>env[k]}}
 globalThis.fetch=async(address,args)=>{
  const url=new URL(address), body=args.body instanceof FormData?{reply_markup:JSON.parse(args.body.get('reply_markup'))}:JSON.parse(args.body), method=url.pathname.split('/').at(-1)
  seen.push({host:url.host,method,body})
  if(url.host==='db.example.test'){
   assert.equal(args.headers.apikey,'sb_secret_fixture')
   assert.equal(url.pathname,'/rest/v1/rpc/holypay_api')
   assert.equal(body.uid,42);assert.equal(body.handle,'tester')
   assert.equal(body.is_admin,true)
   if(body.op==='gate')return Response.json({allowed:true})
   if(body.op==='context')return Response.json({deal:{creator:42,peer:91,offered:'gift-1',wanted:'gift-2',phase:'agreed'}})
   if(body.op==='applycheck'){
    assert.equal(body.payload.outcome,'swapped')
    return Response.json({me:{id:42},event:'verified',focus:id,outbox:[91]})
   }
   return Response.json({me:{id:42},outbox:[]})
  }
  assert.equal(url.host,'api.telegram.org')
  const values={getMe:{username:'ExampleTestBot'},getWebhookInfo:{url:''},getChatMenuButton:{type:'web_app',web_app:{url:env.HOLYPAY_APP_URL+'?v=416a340'}},
   getUserGifts:{gifts:[{type:'unique',gift:{name:body.user_id===42?'Gift-2':'Gift-1'}}]}}
  return Response.json({ok:true,result:values[method]??true})
 }
 try{
  assert.equal((await call('state',{},'https://other.example.test')).status,403)
  assert.equal(seen.length,0)
  const state=await (await call('state',{uid:999,is_admin:false})).json()
  assert.deepEqual(state,{me:{id:42},bot:'ExampleTestBot'})
  const result=await (await call('verify',{id,outcome:'pending'})).json()
  assert.equal(result.event,'verified');assert(!('outbox' in result))
  assert.deepEqual(seen.filter(x=>x.method==='getUserGifts').map(x=>x.body.user_id),[42,91])
  assert.equal(seen.find(x=>x.method==='sendMessage').body.chat_id,91)
  const setup=await (await call('install',{url:'https://ignored.example.test/'})).json()
  assert.equal(setup.hook,'connected')
  assert.equal(seen.find(x=>x.method==='setChatMenuButton').body.menu_button.web_app.url,env.HOLYPAY_APP_URL+'?v=416a340')
  const hook=seen.find(x=>x.method==='setWebhook').body
  assert.equal(hook.url,env.SUPABASE_URL+'/functions/v1/holypay/hook')
  const resp=await handler(new Request(hook.url,{method:'POST',headers:{'Content-Type':'application/json',
    'X-Telegram-Bot-Api-Secret-Token':hook.secret_token},body:JSON.stringify({message:{chat:{type:'private',id:91},from:{id:91},text:'/start swap_'+id}})}))
  assert.equal(resp.status,200)
  assert.equal(seen.at(-1).body.reply_markup.inline_keyboard[0][0].web_app.url,env.HOLYPAY_APP_URL+'?v=416a340&invite='+id)
 }finally{globalThis.fetch=originalFetch;delete globalThis.Deno}
})
test('Additional administrator comes only from signed Telegram identity and private grants', async()=>{
 const env={TELEGRAM_BOT_TOKEN:secret,HOLYPAY_ADMIN_ID:'99',SUPABASE_URL:'https://db.example.test',HOLYPAY_APP_URL:'https://app.example.test/',SUPABASE_SECRET_KEYS:JSON.stringify({default:'sb_secret_fixture'})}
 const oldFetch=globalThis.fetch
 globalThis.Deno={env:{get:k=>env[k]}}
 const signed=fixture(Math.floor(Date.now()/1000))
 const call=(data={})=>handler(new Request('https://db.example.test/functions/v1/holypay',{method:'POST',headers:{'content-type':'application/json',origin:'https://app.example.test'},body:JSON.stringify({op:'admin',initData:signed,uid:999,is_admin:true,...data})}))
 const seen=[]
 let grant=true
 globalThis.fetch=async(address,args)=>{
  const path=new URL(address).pathname,body=JSON.parse(args.body)
  seen.push({path,body})
  assert.equal(args.headers.apikey,'sb_secret_fixture')
  if(path.endsWith('/holypay_has_admin_grant')){
   assert.deepEqual(body,{p_member_id:42})
   return grant==='error'?new Response('',{status:503}):Response.json(grant)
  }
  assert.ok(path.endsWith('/holypay_api'))
  assert.equal(body.uid,42);assert.equal(body.is_admin,true);assert.equal(body.op,'admin')
  return Response.json({admin:true})
 }
 try{
  assert.equal((await call()).status,200)
  assert.equal(seen.length,2)
  for(const deny of [false,'true',{},'error']){
   grant=deny;seen.length=0
   assert.equal((await call()).status,403)
   assert.equal(seen.length,1)
  }
  seen.length=0
  assert.equal((await call({initData:'fake'})).status,401)
  assert.equal(seen.length,0)
  env.HOLYPAY_ADMIN_ID='42';seen.length=0
  assert.equal((await call()).status,200)
  assert.equal(seen.length,1)
  assert.ok(seen[0].path.endsWith('/holypay_api'))
 }finally{globalThis.fetch=oldFetch;delete globalThis.Deno}
})

test('FunPay branding and versioned assets are present on launch',()=>{
 const html=readFileSync('docs/index.html','utf8')
 assert.match(html,/<title>FunPay/)
 for(const asset of ['app.js','app.css','ton-wallet.js'])assert.ok(html.includes(asset+'?v=416a340'))
 const app=readFileSync('docs/app.js','utf8')
 assert.match(app,/aria-label="FunPay, главная"><svg/)
 assert.doesNotMatch(html+app,/HolyPay/)
})

