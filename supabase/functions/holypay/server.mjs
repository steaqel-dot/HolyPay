import banner from './welcome.mjs'
let cachedAnimation
import {authenticate,secretForHook,isId,Fault,dispatch} from './core.mjs'
const env=k=>Deno.env.get(k)?.trim()||''
const renderApp='https://holypay-web.onrender.com'
const webRoot=()=>env('HOLYPAY_APP_URL')||renderApp+'/'
const webOrigins=new Set([renderApp,'https://holypay.onrender.com','https://steaqel-dot.github.io'])
const hookUrl=()=>env('SUPABASE_URL')+'/functions/v1/holypay/hook'
const helpText='FunPay · обмен подарками между участниками. Сервис не принимает подарки на хранение и не выступает гарантом.'
const welcome=`👋 <b>Добро пожаловать в FunPay!</b>

🎁 Выбери подарок из своей коллекции и предложи обмен в Telegram.

🤝 Следи за статусом сделок и просматривай историю обменов.`
const events={
 proposed:'Получено предложение обмена.',agreed:'Условия обмена согласованы.',cancelled:'Сделка отменена.',
 verified:'Telegram показывает обоих новых владельцев.',disputed:'Обмен требует проверки.',moderated:'Разбор закрыт. Резерв в FunPay снят.'
}
async function bot(method,data={}){
 const token=env('TELEGRAM_BOT_TOKEN')
 if(!token)throw new Fault('not_configured')
 try{
  const res=await fetch('https://api.telegram.org/bot'+token+'/'+method,{
   method:'POST',...(data instanceof FormData?{body:data}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}),signal:AbortSignal.timeout(8000),redirect:'error'
  })
  const json=await res.json()
  if(method==='sendAnimation'&&json.error_code===400)throw new Fault('animation_rejected')
  if(method==='sendPhoto'&&json.error_code===400)throw new Fault('photo_rejected')
  if(!res.ok||!json.ok)throw Error()
  return json.result
 }catch(e){if(e instanceof Fault)throw e;throw new Fault('telegram')}
}
// Report only whether Telegram is routing commands here. Never log webhook URLs.
let hookCheck
function checkHook(){
 if(!hookCheck)hookCheck=bot('getWebhookInfo').then(info=>{
  const status=!info.url?'unset':info.url!==hookUrl()?'other':
   info.allowed_updates?.length&&!info.allowed_updates.includes('message')?'messages_disabled':'connected'
  console.info('FunPay webhook: '+status)
 }).catch(()=>console.warn('FunPay webhook: unavailable'))
 return hookCheck
}
let botUser='', botRefresh=0
async function getBot(){
 if(Date.now()>botRefresh){
  botRefresh=Date.now()+30000
  botUser=(await bot('getMe')).username
  botRefresh=Date.now()+600000
 }
 return botUser
}
function launchUrl(id){
 const url=new URL(webRoot())
 if(url.origin===renderApp)url.pathname='/index.html'
 url.searchParams.delete('invite')
 url.searchParams.set('v','416a340')
 if(isId(id))url.searchParams.set('invite',id)
 return url.href
}
function appButton(id,label='Открыть FunPay'){
 return {inline_keyboard:[[{text:label,web_app:{url:launchUrl(id)}}]]}
}
const checkedMenus=new Map()
function menuMatches(button,url){
 if(button?.type!=='web_app'||button.text!=='Открыть')return false
 try{return new URL(button.web_app.url).href===url}catch{return false}
}
function menuInfo(button){
 try{
  const u=new URL(button.web_app.url)
  return [u.origin===renderApp?'render':'other',u.pathname==='/'?'root':u.pathname==='/index.html'?'index':'custom',u.searchParams.get('v')==='416a340'?'current':u.searchParams.has('v')?'otherVersion':'noVersion',u.searchParams.size,!!u.hash].join('/')
 }catch{return 'none'}
}
let defaultCheck
async function refreshDefaultMenu(){
 const url=launchUrl()
 const before=await bot('getChatMenuButton')
 if(!menuMatches(before,url)){
  await bot('setChatMenuButton',{menu_button:{type:'web_app',text:'Открыть',web_app:{url}}})
  let saved=await bot('getChatMenuButton')
  if(!menuMatches(saved,url)){
   await new Promise(resolve=>setTimeout(resolve,1500))
   saved=await bot('getChatMenuButton')
  }
  console.info('Menu comparison '+menuInfo(before)+' -> '+menuInfo(saved)+' expected '+menuInfo({web_app:{url}}))
  if(!menuMatches(saved,url))throw new Fault('telegram')
 }
 console.info('FunPay default menu verified 416a340')
 return true
}
function ensureDefaultMenu(){
 if(!defaultCheck)defaultCheck=refreshDefaultMenu().catch(()=>{
  defaultCheck=null
  console.warn('FunPay default menu sync failed')
  return false
 })
 return defaultCheck
}
async function refreshChatMenu(chat_id){
 const synced=await ensureDefaultMenu()
 const current=await bot('getChatMenuButton',{chat_id})
 if(current.type==='commands'||(synced&&current.type==='default'))return
 if(menuMatches(current,launchUrl()))return
 // Inherit future updates instead of pinning an obsolete web_app URL.
 const menu_button=synced?{type:'default'}:{type:'web_app',text:'Открыть',web_app:{url:launchUrl()}}
 await bot('setChatMenuButton',{chat_id,menu_button})
 const saved=await bot('getChatMenuButton',{chat_id})
 if(!(synced&&saved.type==='default')&&!menuMatches(saved,launchUrl()))throw new Fault('telegram')
}
function scheduleMenuCheck(chat_id,force=false){
 if(!globalThis.EdgeRuntime?.waitUntil||!Number.isSafeInteger(chat_id)||chat_id<=0)return
 if(!force&&Date.now()<(checkedMenus.get(chat_id)||0))return
 if(checkedMenus.size>=1024)checkedMenus.delete(checkedMenus.keys().next().value)
 checkedMenus.set(chat_id,Date.now()+3600000)
 globalThis.EdgeRuntime.waitUntil(refreshChatMenu(chat_id).catch(()=>{checkedMenus.delete(chat_id);console.warn('FunPay menu refresh failed')}))
}
export async function configureBot(api,url,hook,hookSecret){
 if(new URL(url).protocol!=='https:')throw new Fault('bad_url')
 const previous=await api('getWebhookInfo',{})
 const menu_button={type:'web_app',text:'Открыть',web_app:{url}}
 await api('setChatMenuButton',{menu_button})
 const now=await api('getChatMenuButton',{})
 if(now.type!=='web_app'||now.web_app?.url!==url)throw new Fault('telegram')
 if(previous.url&&previous.url!==hook)return {menu:true,hook:'other'}
 await api('setWebhook',{url:hook,secret_token:hookSecret,allowed_updates:['message'],drop_pending_updates:false})
 return {menu:true,hook:'connected'}
}
function serviceKey(){
 return JSON.parse(env('SUPABASE_SECRET_KEYS')||'{}').default||env('SUPABASE_SERVICE_ROLE_KEY')
}
async function databaseRpc(name,params){
 const key=serviceKey()
 if(!key)throw new Fault('database')
 const headers={'Content-Type':'application/json',apikey:key}
 if(!key.startsWith('sb_secret_'))headers.Authorization='Bearer '+key
 const r=await fetch(env('SUPABASE_URL')+'/rest/v1/rpc/'+name,{
  method:'POST',headers,body:JSON.stringify(params),redirect:'error',signal:AbortSignal.timeout(10000)
 })
 if(!r.ok)throw new Fault('database')
 const value=await r.json()
 if(value?.error)throw new Fault(value.error)
 return value
}
function database(user,op,payload){
 return databaseRpc('holypay_api',{...user,op,payload})
}
async function hasAdminGrant(user){
 if(String(user.uid)===env('HOLYPAY_ADMIN_ID'))return true
 // Telegram identity is verified by authenticate before this check.
 // Deny elevated access on missing grant, malformed result or DB failure.
 try{return (await databaseRpc('holypay_has_admin_grant',{p_member_id:user.uid}))===true}
 catch{return false}
}
async function onUpdate(update){
 const m=update?.message
 if(m?.chat?.type!=='private'||m.chat.id!==m.from?.id||!Number.isSafeInteger(m.chat.id)||m.from.is_bot)return
 const cmd=m.text?.split(/\s+/)||[]
 if(!['/start','/help','/id'].includes(cmd[0]))return
 const invite=cmd[1]?.startsWith('swap_')?cmd[1].slice(5):null
 if(cmd[0]==='/start'){
  scheduleMenuCheck(m.chat.id,true)
  const message={chat_id:m.chat.id,parse_mode:'HTML',reply_markup:appButton(invite,'🔵 Открыть FunPay')}
  try{
   const data={...message,caption:welcome}
   if(cachedAnimation){
    await bot('sendAnimation',{...data,animation:cachedAnimation})
   }else{
    const form=new FormData()
    for(const [key,value] of Object.entries(data))form.set(key,typeof value==='object'?JSON.stringify(value):String(value))
    const bytes=Uint8Array.from(atob(banner),c=>c.charCodeAt(0))
    form.set('animation',new Blob([bytes],{type:'video/mp4'}),'FunPay-Premiere.mp4')
    const result=await bot('sendAnimation',form)
    cachedAnimation=result?.animation?.file_id
   }
   return
  }catch(e){
   if(e.message!=='animation_rejected')throw e
   cachedAnimation=undefined
  }
  const photo=env('HOLYPAY_WELCOME_PHOTO')
  if(photo){
   try{
    await bot('sendPhoto',{...message,photo,caption:welcome})
    return
   }catch(e){
    if(e.message!=='photo_rejected')throw e
   }
  }
  await bot('sendMessage',{...message,text:welcome,link_preview_options:{is_disabled:true}})
  return
 }
 const text=cmd[0]==='/id'?'Твой Telegram ID: '+m.chat.id:helpText
 await bot('sendMessage',{chat_id:m.chat.id,text,reply_markup:appButton(invite)})
}
async function notify(result){
 const {event,outbox,focus}=result
 delete result.outbox
 if(!events[event]||!isId(focus)||!Array.isArray(outbox))return
 await Promise.allSettled(outbox.map(id=>bot('sendMessage',{chat_id:id,text:events[event],reply_markup:appButton(focus)})))
}
export async function handler(request){
 const url=new URL(request.url),app=new URL(webRoot())
 const origin=request.headers.get('Origin')
 const allowedOrigin=webOrigins.has(origin)?origin:app.origin
 const headers={'Cache-Control':'no-store','Access-Control-Allow-Origin':allowedOrigin,
  'Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST, OPTIONS, GET','Vary':'Origin','X-Content-Type-Options':'nosniff'}
 const reply=(value,status=200)=>Response.json(value,{headers,status})
 if(globalThis.EdgeRuntime?.waitUntil&&env('TELEGRAM_BOT_TOKEN'))globalThis.EdgeRuntime.waitUntil(ensureDefaultMenu())
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers})
 if(request.method==='GET'){
  if(globalThis.EdgeRuntime?.waitUntil&&env('TELEGRAM_BOT_TOKEN'))await ensureDefaultMenu()
  const ready=Boolean(env('TELEGRAM_BOT_TOKEN'))
  const username=ready&&url.searchParams.get('public')==='bot'?await getBot().catch(()=>null):null
  if(ready&&url.searchParams.get('public')==='bot'){
   if(globalThis.EdgeRuntime?.waitUntil)globalThis.EdgeRuntime.waitUntil(checkHook())
  }
  return reply({name:'FunPay',ready,bot:username||null,version:3})
 }
 if(request.method!=='POST')return reply({error:'invalid'},405)
 if(!env('TELEGRAM_BOT_TOKEN'))return reply({error:'not_configured'},503)
 try{
  const hook=url.pathname.endsWith('/hook')
  if(hook&&request.headers.get('X-Telegram-Bot-Api-Secret-Token')!==await secretForHook(env('TELEGRAM_BOT_TOKEN')))return reply({error:'forbidden'},403)
  if(!hook&&origin!==null&&origin!==allowedOrigin)return reply({error:'forbidden'},403)
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))return reply({error:'invalid'},415)
  if(+(request.headers.get('Content-Length')||0)>64000)return reply({error:'invalid'},413)
  const text=await request.text()
  if(text.length>64000)return reply({error:'invalid'},413)
  const input=JSON.parse(text)
  if(hook){await onUpdate(input);return reply({ok:true})}
  const user=await authenticate(input?.initData,env('TELEGRAM_BOT_TOKEN'))
  if(!user)return reply({error:'login'},401)
  user.is_admin=await hasAdminGrant(user)
  const rpc=(op,payload)=>database(user,op,payload)
  if(input.op==='install'){
   if(!user.is_admin)return reply({error:'forbidden'},403)
   await rpc('gate',{})
   return reply(await configureBot(bot,launchUrl(),hookUrl(),await secretForHook(env('TELEGRAM_BOT_TOKEN'))))
  }
  const result=await dispatch(input,user,rpc,bot)
  if(input.op==='state'&&result.me)scheduleMenuCheck(Number(user.uid))
  await notify(result)
  if(result.me)result.bot=await getBot().catch(()=>null)
  return reply(result)
 }catch(e){
  const code=e instanceof Fault?e.message:'unavailable'
  return reply({error:code},code==='forbidden'?403:code==='rate'?429:code==='unavailable'?503:400)
 }
}
