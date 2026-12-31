import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

test('Currency offers are non-binding, validate exact amounts and cannot collect money', async()=>{
 const src=readFileSync('docs/app.js','utf8')
 const code=src.slice(src.indexOf('const quoteCurrencies='),src.indexOf('function giftCard('))
 const shown=[],copied=[],errors=[]
 const fields={'#quoteCurrency':{value:'TON'},'#quoteAmount':{value:'50.000000001'},'#screenError':{set textContent(t){errors.push(t)}}}
 const gift={slug:'Ice-123',locked:false}
 const ctx={state:{me:{id:1}},native:true,available:()=>[gift],byGift:s=>s===gift.slug?gift:null,slugName:s=>s,jewel:()=>'<i/>',esc:s=>String(s).replaceAll('<','&lt;'),note:s=>s,btn:(a,t)=>t,modal:(title,body)=>shown.push({title,body}),$:s=>fields[s],toast:()=>{},navigator:{clipboard:{writeText:async t=>copied.push(t)}}}
 vm.runInNewContext(code+'\n;globalThis.api={normalizedQuoteAmount,quoteGift,quoteReview,copyQuote,quoteChoose}',ctx)
 const a=ctx.api
 for(const [input,currency,expected] of [['50','TON','50'],[' 50,123456789 ','TON','50.123456789'],['0005,00','RUB','5'],['1.1','XTR',null],['1e3','TON',null],['0','RUB',null],['0.0000000001','TON',null],['1','__proto__',null],['1.001','BYN',null],['-1','KZT',null]])assert.equal(a.normalizedQuoteAmount(input,currency),expected)
 a.quoteGift(gift.slug);assert.match(shown.at(-1).body,/TON/);assert.match(shown.at(-1).body,/KZT/)
 a.quoteReview();assert.equal(shown.at(-1).title,'Условия готовы');assert.match(shown.at(-1).body,/50.000000001/)
 await a.copyQuote();assert.equal(copied.length,1);assert.match(copied[0],/не счёт на оплату/);assert.match(copied[0],/не принимает, не резервирует и не выплачивает деньги/)
 gift.locked=true;await a.copyQuote();assert.equal(copied.length,1)
 assert.doesNotMatch(code,/\b(fetch|request|openInvoice|localStorage)\s*\(/)
})
