import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const src=readFileSync('docs/ton-wallet.js','utf8')
const html=readFileSync('docs/index.html','utf8')
test('Wallet is a local-only, address-only connection with pinned SDK',()=>{
 assert.match(src,/integrity=hpTonSDKIntegrity/)
 assert.match(src,/analytics:\{mode:'off'\}/)
 assert.match(src,/\.connect\(\{universalLink:wallet\.universalLink,bridgeUrl:wallet\.bridgeUrl\},undefined,/)
 assert.doesNotMatch(src,/\.(?:sendTransaction|signData|signMessage|setConnectRequestParameters|openInvoice)\s*\(/)
 assert.doesNotMatch(src,/\b(?:fetch|request)\s*\(/)
 assert.match(html,/script-src 'self' https:\/\/telegram.org https:\/\/unpkg.com\/@tonconnect\/sdk@5.1.2\/dist\/tonconnect-sdk.min.js/)
 const manifest=JSON.parse(readFileSync('docs/tonconnect-manifest.json','utf8'))
 assert.equal(manifest.name,'HolyPay')
 assert.equal(manifest.url,'https://steaqel-dot.github.io/HolyPay/')
})
test('Wallet addresses are isolated by authenticated member and mainnet only',async()=>{
 const data=new Map()
 const ctx={native:true,state:{me:{id:'1001'}},localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}}
 vm.createContext(ctx)
 vm.runInContext(src+'\nglobalThis.api={tonWalletMember,tonLocalStorage,tonWalletAddress}',ctx)
 assert.equal(ctx.api.tonWalletMember(),'1001')
 const a=ctx.api.tonLocalStorage('1001'),b=ctx.api.tonLocalStorage('1002')
 await a.setItem('example','session');assert.equal(await b.getItem('example'),null)
 assert.equal(await a.getItem('example'),'session');await a.removeItem('example');assert.equal(await a.getItem('example'),null)
 const session={connector:{account:{address:'0:'+'a'.repeat(64),chain:'-3'}},sdk:{toUserFriendlyAddress:()=> 'address'}}
 assert.equal(ctx.api.tonWalletAddress(session),null)
 session.connector.account.chain='-239';assert.equal(ctx.api.tonWalletAddress(session),'address')
 ctx.state.me=null;assert.equal(ctx.api.tonWalletMember(),null)
})
