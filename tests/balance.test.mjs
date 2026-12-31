import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

test('Balance controls render only disconnected methods and do not collect funds',()=>{
 const src=readFileSync('docs/app.js','utf8')
 const fragment=src.slice(src.indexOf('const paymentOptions='),src.indexOf('const home='))
 const calls=[]
 const ctx={ic:()=>'<svg/>',esc:String,btn:(a,t)=>'<button data-do="'+a+'">'+t+'</button>',note:t=>'<p>'+t+'</p>',modal:(title,body)=>calls.push({title,body})}
 vm.runInNewContext(fragment+'\nconst result={card:walletCard(),ids:paymentOptions.map(p=>p.id)}; wallet(); for(const id of result.ids) walletMethod(id); walletHistory(); walletMethod("unknown"); globalThis.output=result',ctx)
 assert.deepEqual([...ctx.output.ids],['stars','crypto','rub','byn'])
 assert.match(ctx.output.card,/Платежи не подключены/)
 assert.match(ctx.output.card,/data-do="wallet"/)
 assert.equal(calls.length,6)
 assert.equal(calls[0].title,'Пополнение баланса')
 for(const id of ctx.output.ids)assert.match(calls[0].body,new RegExp('data-do="wallet-method:'+id+'"'))
 assert.match(calls[0].body,/Платежи не принимаются/)
 for(const v of calls.slice(1,5))assert.match(v.body,/Не подключено|Недоступно/)
 assert.equal(calls[5].title,'История операций')
 assert.match(calls[5].body,/Операций нет/)
 assert.doesNotMatch(fragment,/\b(fetch|openInvoice|localStorage|request)\s*\(/)
 assert.doesNotMatch(fragment,/<(?:input|form|a)\b/)
 for(const op of ['wallet','wallet-method','wallet-history'])assert.match(src,new RegExp("if\\(op==='"+op+"'\\)return"))
 const actions=src.slice(src.indexOf("function handleAction("))
 assert.ok(actions.indexOf("if(op==='wallet')return wallet()")<actions.indexOf("if(!native)return connect()"))
})
