import {authenticate,secretForHook,isId,Fault,dispatch} from './core.mjs'
const env=k=>Deno.env.get(k)?.trim()||''
const renderApp='https://holypay-web.onrender.com'
const webRoot=()=>env('HOLYPAY_APP_URL')||renderApp+'/'
const webOrigins=new Set([renderApp,'https://holypay.onrender.com','https://steaqel-dot.github.io'])
const hookUrl=()=>env('SUPABASE_URL')+'/functions/v1/holypay/hook'
const welcome='HolyPay · обмен подарками между участниками. Сервис не принимает подарки на хранение и не выступает гарантом.'
const events={
 proposed:'Получено предложение обмена.',agreed:'Условия обмена согласованы.',cancelled:'Сделка отменена.',
 verified:'Telegram показывает обоих новых владельцев.',disputed:'Обмен требует проверки.',moderated:'Разбор закрыт. Резерв в HolyPay снят.'
}
async function bot(method,data={}){
 const token=env('TELEGRAM_BOT_TOKEN')
 if(!token)throw new Fault('not_configured')
 try{
  const res=await fetch('https://api.telegram.org/bot'+token+'/'+method,{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(8000),redirect:'error'
  })
  const json=await res.json()
  if(!res.ok||!json.ok)throw Error()
  return json.result
 }catch{throw new Fault('telegram')}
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
function appButton(id){
 const url=new URL(webRoot())
 if(isId(id))url.searchParams.set('invite',id)
 return {inline_keyboard:[[{text:'Открыть HolyPay',web_app:{url:url.href}}]]}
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
 const text=cmd[0]==='/id'?'Твой Telegram ID: '+m.chat.id:welcome
 const invite=cmd[1]?.startsWith('swap_')?cmd[1].slice(5):null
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
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers})
 if(request.method==='GET'){
  const ready=Boolean(env('TELEGRAM_BOT_TOKEN'))
  const username=ready&&url.searchParams.get('public')==='bot'?await getBot().catch(()=>null):null
  return reply({name:'HolyPay',ready,bot:username||null,version:3})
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
   return reply(await configureBot(bot,app.href,hookUrl(),await secretForHook(env('TELEGRAM_BOT_TOKEN'))))
  }
  const result=await dispatch(input,user,rpc,bot)
  await notify(result)
  if(result.me)result.bot=await getBot().catch(()=>null)
  return reply(result)
 }catch(e){
  const code=e instanceof Fault?e.message:'unavailable'
  return reply({error:code},code==='forbidden'?403:code==='rate'?429:code==='unavailable'?503:400)
 }
}
