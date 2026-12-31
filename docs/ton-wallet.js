'use strict'
// Address-only TON Connect. No payment, signing, transaction or server wallet API.
const hpTonSDKUrl='https://unpkg.com/@tonconnect/sdk@5.1.2/dist/tonconnect-sdk.min.js'
const hpTonSDKIntegrity='sha384-kRDBv/vw990Ho6aB/RuOgMf8DIAqlEAGEncidd/+t9rs0GOjP4T6C0Qjod2ef5iw'
const hpTonManifest='https://steaqel-dot.github.io/HolyPay/tonconnect-manifest.json'
// These wallet endpoints are from the official TON Connect wallet registry.
const hpTonWallets=Object.freeze({
 keeper:{name:'Keeper (Tonkeeper)',universalLink:'https://app.tonkeeper.com/ton-connect',bridgeUrl:'https://bridge.tonapi.io/bridge'},
 walt:{name:'Walt (Wallet в Telegram)',universalLink:'https://t.me/walt?attach=wallet',bridgeUrl:'https://walletbot.me/tonconnect-bridge/bridge'}
})
let hpTonSdkPromise=null,hpTonSession=null
function loadTonSdk(){
 if(window.TonConnectSDK?.TonConnect)return Promise.resolve(window.TonConnectSDK)
 if(!hpTonSdkPromise)hpTonSdkPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=hpTonSDKUrl;script.integrity=hpTonSDKIntegrity;script.crossOrigin='anonymous';script.referrerPolicy='no-referrer'
  script.onload=()=>window.TonConnectSDK?.TonConnect?resolve(window.TonConnectSDK):reject(new Error('SDK unavailable'))
  script.onerror=()=>reject(new Error('SDK unavailable')); document.head.append(script)
 }).catch(error=>{hpTonSdkPromise=null;throw error})
 return hpTonSdkPromise
}
function tonWalletMember(){return native&&state.me&&/^\d{1,20}$/.test(String(state.me.id))?String(state.me.id):null}
function tonLocalStorage(member){
 const prefix='hp:tonconnect:'+member+':';const memory=new Map()
 return {
 async getItem(key){try{return localStorage.getItem(prefix+key)??memory.get(key)??null}catch{return memory.get(key)??null}},
 async setItem(key,value){memory.set(key,value);try{localStorage.setItem(prefix+key,value)}catch{}},
 async removeItem(key){memory.delete(key);try{localStorage.removeItem(prefix+key)}catch{}}
 }
}
function tonWalletActive(session){return session===hpTonSession&&session.member===tonWalletMember()}
function tonWalletRefresh(session){if(tonWalletActive(session)&&!overlay.hidden&&overlayKey==='ton-wallet')renderTonWallet(session)}
function tonWalletAddress(session){
 const account=session.connector?.account
 if(!account||!/^(-1|0):[0-9a-fA-F]{64}$/.test(account.address)||String(account.chain)!=='-239')return null
 try{return session.sdk.toUserFriendlyAddress(account.address,false)}catch{return null}
}
function renderTonWallet(session){
 if(!tonWalletActive(session))return
 const address=tonWalletAddress(session)
 let body='<div class="walletProvider"><span class="walletMethodIcon crypto">TON</span><h3>Твой TON-кошелёк</h3></div>'
 if(address){
  body+='<section class="walletSummary"><small>Подключённый адрес · Mainnet</small><code class="tonAddress">'+esc(address)+'</code></section>'+btn('ton-disconnect','Отключить кошелёк','','secondary')
 }else if(session.loading){
  body+='<p role="status">Подключаем TON Connect…</p>'
 }else if(session.pending){
  body+='<p role="status">Подтверди подключение в приложении кошелька и вернись сюда.</p>'+btn('ton-cancel','Отменить подключение','','secondary')
 }else if(session.connector){
  body+='<div class="walletMethods">'+Object.entries(hpTonWallets).map(([id,w])=>menu('ton-connect:'+id,'vault',w.name,'Подключить адрес')).join('')+'</div>'
 }else body+=btn('ton-wallet','Повторить','','secondary')
 if(session.error)body+=note(session.error)
 body+=note('Только подключение адреса. HolyPay не принимает деньги, не запрашивает подписи или переводы. Баланс кошелька не становится балансом HolyPay.')
 modal('TON Connect',body,'ton-wallet')
}
async function showTonWallet(){
 const member=tonWalletMember();if(!member)return connect()
 if(hpTonSession?.member===member&&(hpTonSession.loading||hpTonSession.connector)){renderTonWallet(hpTonSession);return}
 if(hpTonSession?.abort)hpTonSession.abort.abort()
 if(hpTonSession?.unsubscribe)hpTonSession.unsubscribe()
 const session={member,loading:true,connector:null,sdk:null,pending:false,error:''};hpTonSession=session
 renderTonWallet(session)
 try{
  const sdk=await loadTonSdk();if(!tonWalletActive(session))return
  session.sdk=sdk
  session.connector=new sdk.TonConnect({manifestUrl:hpTonManifest,storage:tonLocalStorage(member),walletsListSource:'https://steaqel-dot.github.io/HolyPay/ton-wallets.json',analytics:{mode:'off'}})
  session.connector.setConnectionNetwork(sdk.CHAIN.MAINNET)
  session.unsubscribe=session.connector.onStatusChange(()=>{
   session.pending=false;session.error='';tonWalletRefresh(session)
  },()=>{
   session.pending=false;session.error='Подключение не подтверждено. Попробуй ещё раз.';tonWalletRefresh(session)
  })
  await session.connector.restoreConnection({openingDeadlineMS:10000})
 }catch{
  session.error='Не удалось открыть TON Connect. Проверь интернет и повтори.'
  session.connector=null
 }finally{
  session.loading=false;tonWalletRefresh(session)
 }
}
function connectTonWallet(id){
 const session=hpTonSession,wallet=hpTonWallets[id]
 if(!session||!tonWalletActive(session)||!Object.hasOwn(hpTonWallets,id)||!session.connector||session.loading||session.pending||session.connector.connected)return
 try{
  session.error='';session.pending=true;session.abort=new AbortController()
  // Default connect request asks only for ton_addr; never supply additional or embedded actions.
  const link=session.connector.connect({universalLink:wallet.universalLink,bridgeUrl:wallet.bridgeUrl},undefined,{signal:session.abort.signal,openingDeadlineMS:90000})
  const url=new URL(link),expected=new URL(wallet.universalLink)
  if(url.protocol!=='https:'||url.origin!==expected.origin||!(url.pathname===expected.pathname||(id==='walt'&&url.pathname==='/walt/start')))throw new Error('Unexpected wallet link')
  renderTonWallet(session)
  if(url.hostname==='t.me')tg.openTelegramLink(url.href)
  else tg.openLink(url.href)
 }catch{
  session.abort?.abort();session.pending=false;session.error='Не удалось открыть выбранный кошелёк.';tonWalletRefresh(session)
 }
}
function cancelTonWallet(){
 const session=hpTonSession;if(!session||!tonWalletActive(session))return
 session.abort?.abort();session.pending=false;session.error='';tonWalletRefresh(session)
}
async function disconnectTonWallet(){
 const session=hpTonSession;if(!session||!tonWalletActive(session)||!session.connector?.connected)return
 try{await session.connector.disconnect()}catch{session.error='Не удалось завершить соединение. Отключи HolyPay также в своём кошельке.'}
 session.pending=false;tonWalletRefresh(session)
}
