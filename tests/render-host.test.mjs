import test from 'node:test'
import assert from 'node:assert/strict'
import {handler} from '../supabase/functions/holypay/server.mjs'
import {secretForHook} from '../supabase/functions/holypay/core.mjs'

const endpoint='https://example.org/functions/v1/holypay'
const web='https://holypay-web.onrender.com'
const token='test-only'
const runtime={env:{get:k=>k==='TELEGRAM_BOT_TOKEN'?token:undefined}}

test('FunPay accepts the web service and earlier app origins, requiring Telegram authentication',async t=>{
 const deno=globalThis.Deno
 globalThis.Deno=runtime
 t.after(()=>{globalThis.Deno=deno})
 const origins=[web,'https://holypay.onrender.com','https://steaqel-dot.github.io']
 for(const origin of [...origins,'https://other.onrender.com',web+'.invalid','null']){
  const allowed=origins.includes(origin)
  for(const method of ['OPTIONS','GET','POST']){
   const headers={Origin:origin,'Content-Type':'application/json'}
   const res=await handler(new Request(endpoint,{method,headers,body:method==='POST'?'{}':undefined}))
   assert.equal(res.headers.get('Access-Control-Allow-Origin')===origin,allowed)
   assert.equal(res.status,method==='POST'?(allowed?401:403):method==='GET'?200:204)
  }
 }
})

test('Default /start button opens the Render web service',async t=>{
 const deno=globalThis.Deno
 globalThis.Deno=runtime
 t.after(()=>{globalThis.Deno=deno})
 const send=t.mock.method(globalThis,'fetch',async()=>Response.json({ok:true,result:{}}))
 const update={message:{chat:{type:'private',id:123},from:{id:123},text:'/start'}}
 const headers={'Content-Type':'application/json','X-Telegram-Bot-Api-Secret-Token':await secretForHook(token)}
 const res=await handler(new Request(endpoint+'/hook',{method:'POST',headers,body:JSON.stringify(update)}))
 assert.equal(res.status,200)
 const message={reply_markup:JSON.parse(send.mock.calls[0].arguments[1].body.get('reply_markup'))}
 assert.equal(message.reply_markup.inline_keyboard[0][0].web_app.url,web+'/?v=6eee4b0')
})
