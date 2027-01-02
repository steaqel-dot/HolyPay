const encoder=new TextEncoder()
const bytes=value=>encoder.encode(value)
const importKey=(secret,usage)=>crypto.subtle.importKey('raw',secret,{name:'HMAC',hash:'SHA-256'},false,[usage])
async function mac(key,message){
 return new Uint8Array(await crypto.subtle.sign('HMAC',await importKey(bytes(key),'sign'),bytes(message)))
}
export async function secretForHook(token){
 return Array.from(await mac(token,'holypay-webhook-v1'),x=>x.toString(16).padStart(2,'0')).join('')
}
export async function authenticate(raw,token,now=Math.floor(Date.now()/1000)){
 if(!token||typeof raw!=='string'||raw.length>12000)return null
 const fields=new URLSearchParams(raw)
 if(new Set(fields.keys()).size!==Array.from(fields.keys()).length)return null
 const hash=fields.get('hash'),date=Number(fields.get('auth_date'))
 if(!/^[a-f0-9]{64}$/.test(hash||'')||!Number.isSafeInteger(date)||date>now+30||now-date>3600)return null
 fields.delete('hash')
 const msg=Array.from(fields.entries()).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>k+'='+v).join('\n')
 const key=await importKey(await mac('WebAppData',token),'verify')
 const signature=Uint8Array.from(hash.match(/../g),h=>Number.parseInt(h,16))
 if(!await crypto.subtle.verify('HMAC',key,signature,bytes(msg)))return null
 try{
  const u=JSON.parse(fields.get('user')||'null')
  if(!Number.isSafeInteger(u?.id)||u.id<1||u.is_bot)return null
  return {uid:u.id,handle:typeof u.username==='string'?u.username:null,display_name:String(u.first_name||'Пользователь').slice(0,70)}
 }catch{return null}
}
export class Fault extends Error{}
export const isId=s=>typeof s==='string'&&/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(s)
export const slugOK=s=>typeof s==='string'&&/^[a-z0-9_]{1,72}-[0-9]{1,16}$/.test(s)
export async function giftsOf(api,user_id){
 const batch=new Map()
 let offset=''
 const seen=new Set()
 do{
  if(seen.has(offset)||seen.size>=20)throw new Fault('large')
  seen.add(offset)
  const r=await api('getUserGifts',{user_id,offset,limit:100,exclude_from_blockchain:true,
    exclude_unlimited:true,exclude_limited_upgradable:true,exclude_limited_non_upgradable:true})
  if(!Array.isArray(r?.gifts))throw new Fault('telegram')
  for(const g of r.gifts){
   const x=g?.gift,slug=x?.name?.toLowerCase()
   if(g.type!=='unique'||x?.is_burned||x?.is_from_blockchain||!slugOK(slug))continue
   const gift={slug,title:String(x.base_name||slug.split('-')[0]),model:String(x.model?.name||'')}
   if(g.next_transfer_date*1000>Date.now())gift.cooldown=g.next_transfer_date
   batch.set(slug,gift)
  }
  offset=r.next_offset||''
 }while(offset)
 return batch
}
// No transfer operation is available. Require positive evidence for both owners.
export function compareOwners(deal,a,b){
 const x=deal.offered,y=deal.wanted
 const ownsA=a.has(x),ownsB=b.has(y),receivedA=a.get(y),receivedB=b.get(x)
 if(receivedA&&receivedB&&!ownsA&&!ownsB)return {outcome:'swapped',receivedA,receivedB}
 if(ownsA&&ownsB&&!receivedA&&!receivedB)return {outcome:'unchanged'}
 if((receivedA&&!ownsB)||(receivedB&&!ownsA))return {outcome:'partial'}
 return {outcome:'unknown'}
}
export async function dispatch(req,who,rpc,api){
 const {op,id,gift}=req
 if(['admin','pause','block','close_ticket','moderate'].includes(op)&&!who.is_admin)throw new Fault('forbidden')
 if(['preview','join','agree','cancel','report','withdraw','verify','close_ticket','moderate'].includes(op)&&!isId(id))throw new Fault('invalid')
 switch(op){
  case 'demo_issue':
   if(!who.is_admin)throw new Fault('forbidden')
   if(!Number.isSafeInteger(req.member)||req.member<1||req.member>=2**52)throw new Fault('invalid')
   return rpc(op,{member:req.member})
  case 'demo_create':case 'demo_join':
   if(typeof gift!=='string'||!/^demo-pepe-[a-f0-9]{10}$/.test(gift)||(op==='demo_join'&&!isId(id)))throw new Fault('invalid')
   return rpc(op,op==='demo_create'?{gift}:{gift,id})
  case 'demo_agree':case 'demo_cancel':
   if(!isId(id))throw new Fault('invalid')
   return rpc(op,{id})
  case 'state': case 'read':case 'admin':case 'notify':return rpc(op,{})
  case 'close_ticket':case 'preview':case 'report':case 'cancel':case 'moderate':return rpc(op,{id})
  case 'help': {
   const body=typeof req.body==='string'?req.body.trim():''
   if(body.length<2||body.length>600)throw new Fault('invalid')
   return rpc(op,{body})
  }
  case 'block':case 'pause':
   if(typeof req.on!=='boolean'||(op==='block'&&(!Number.isSafeInteger(req.member)||req.member<1)))throw new Fault('invalid')
   return rpc(op,{on:req.on,member:req.member})
  case 'sync':case 'create':case 'join':{
   if(op!=='sync'&&!slugOK(gift))throw new Fault('invalid')
   await rpc('gate',{sync:op==='sync'?'yes':'no'})
   const started=Date.now(),gifts=await giftsOf(api,who.uid)
   if(op==='sync')return rpc('sync',{started,gifts:[...gifts.values()]})
   if(!gifts.has(gift))throw new Fault('ownership')
   if(gifts.get(gift).cooldown)throw new Fault('cooldown')
   return rpc(op,op==='join'?{gift,id}:{gift})
  }
  case 'agree': case 'verify':case 'withdraw':{
   const {deal}=await rpc('context',{id})
   if(op==='agree'&&(who.uid!==deal.creator||deal.phase!=='proposed'))throw new Fault('state')
   if(op!=='agree'&&deal.phase==='proposed')throw new Fault('state')
   const [a,b]=await Promise.all([giftsOf(api,deal.creator),giftsOf(api,deal.peer)])
   const match=compareOwners(deal,a,b)
   if(op==='agree'){
    if(match.outcome!=='unchanged')throw new Fault('ownership')
    if(a.get(deal.offered)?.cooldown||b.get(deal.wanted)?.cooldown)throw new Fault('cooldown')
    return rpc('agree',{id})
   }
   return rpc('applycheck',{id,intent:op,...match})
  }
  default:throw new Fault('invalid')
 }
}
