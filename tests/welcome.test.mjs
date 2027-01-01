import test from 'node:test'
import assert from 'node:assert/strict'
import {handler} from '../supabase/functions/holypay/server.mjs'
import {secretForHook} from '../supabase/functions/holypay/core.mjs'

const id='11111111-2222-3333-4444-555555555555'
const token='local-test'
async function chat(t,text,{photo='',reject=false}={}){
 const prev=globalThis.Deno
 const config={TELEGRAM_BOT_TOKEN:token,HOLYPAY_WELCOME_PHOTO:photo}
 globalThis.Deno={env:{get:k=>config[k]}}
 t.after(()=>{globalThis.Deno=prev})
 const calls=[]
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  const method=url.split('/').pop()
  if(opt.body instanceof FormData){
   const animation=opt.body.get('animation')
   assert.equal(animation.name,'FunPay-Premiere.mp4')
   assert.equal(animation.type,'video/mp4')
   assert.ok(animation.size>0)
   calls.push({method,caption:opt.body.get('caption'),parse_mode:opt.body.get('parse_mode'),reply_markup:JSON.parse(opt.body.get('reply_markup'))})
   if(photo)return Response.json({ok:false,error_code:400},{status:400})
  }else calls.push({method,...JSON.parse(opt.body)})
  if(reject&&method==='sendPhoto')return Response.json({ok:false,error_code:400},{status:400})
  return Response.json({ok:true,result:{}})
 })
 const message={chat:{id:100,type:'private'},from:{id:100},text}
 const headers={'Content-Type':'application/json','X-Telegram-Bot-Api-Secret-Token':await secretForHook(token)}
 const result=await handler(new Request('https://example.org/functions/v1/holypay/hook',{method:'POST',headers,body:JSON.stringify({message})}))
 assert.equal(result.status,200)
 return calls
}
test('Welcome goes straight from the heading to the description and keeps one invitation button',async t=>{
 const calls=await chat(t,'/start swap_'+id)
 assert.equal(calls.length,1)
 const m=calls[0]
 assert.equal(m.method,'sendAnimation')
 assert.ok(m.caption.startsWith('👋 <b>Добро пожаловать в FunPay!</b>'))
 assert.match(m.caption,/Выбери подарок/)
 assert.match(m.caption,/историю обменов/)
 assert.equal(m.parse_mode,'HTML')
 assert.deepEqual(m.reply_markup.inline_keyboard,[[{text:'🔵 Открыть FunPay',web_app:{url:'https://holypay-web.onrender.com/index.html?v=416a340&invite='+id}}]])
})
test('Rejected animation falls back to a photo with one caption and one button',async t=>{
 const calls=await chat(t,'/start',{photo:'photo-id'})
 assert.equal(calls.length,2)
 const m=calls[1]
 assert.equal(m.method,'sendPhoto')
 assert.equal(m.photo,'photo-id')
 assert.match(m.caption,/Выбери подарок/)
 assert.doesNotMatch(m.caption,/funpay\.com/i)
 assert.ok(m.caption.length<=1024)
 assert.equal(m.reply_markup.inline_keyboard[0][0].text,'🔵 Открыть FunPay')
})
test('Unusable image falls back to text with the same button',async t=>{
 const [,photo,text]=await chat(t,'/start',{photo:'bad',reject:true})
 assert.equal(text.method,'sendMessage')
 assert.equal(text.text,photo.caption)
 assert.deepEqual(text.reply_markup,photo.reply_markup)
})
for(const [cmd,expected] of [['/help',/не выступает гарантом/],['/id',/Твой Telegram ID: 100/]]){
 test(cmd+' preserves its own answer',async t=>{
  const [msg]=await chat(t,cmd,{photo:'photo-id'})
  assert.equal(msg.method,'sendMessage')
  assert.match(msg.text,expected)
  assert.equal(msg.reply_markup.inline_keyboard[0][0].text,'Открыть FunPay')
 })
}

