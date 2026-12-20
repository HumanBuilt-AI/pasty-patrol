import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {searchScout} from '../public/scout.mjs'
import {status} from '../public/finder.mjs'
const shops=JSON.parse(readFileSync(new URL('../public/shops.json',import.meta.url)))
const now=new Date('2026-12-15T17:00:00Z')
const ask=(q,previous,point)=>searchScout(q,shops,{now,previous,point})

test('uses local hours and excludes closed listings',()=>{
 const rows=ask('What’s open in Houghton?').rows
 assert.deepEqual(rows.map(r=>r.shop.id).sort(),shops.filter(s=>s.city==='Houghton'&&status(s,now).open).map(s=>s.id).sort())
 assert.equal(ask('open now').rows.length,shops.filter(s=>status(s,now).open).length)
})
test('location is optional and distance ordering is consistent',()=>{
 assert.equal(ask('closest shop').location,true)
 const rows=ask('near me',{},shops[0]).rows
 assert.equal(rows[0].distance,0)
 assert.ok(rows.every((r,i)=>!i||r.distance>=rows[i-1].distance))
})
test('notes, town follow-ups and fresh searches',()=>{
 const frozen=ask('Who sells frozen pasties?')
 assert.ok(frozen.rows.length&&frozen.rows.every(r=>/frozen/i.test(r.shop.note)))
 const local=ask('What about Marquette?',frozen.scope)
 assert.ok(local.rows.length&&local.rows.every(r=>r.shop.city==='Marquette'&&/frozen/i.test(r.shop.note)))
 assert.equal(ask('Order online',local.scope).rows.length,shops.filter(s=>s.order).length)
 assert.ok(ask('Veggie pasties').rows.length)
})
test('shop names and unsupported queries',()=>{
 assert.equal(ask("Lawry's").rows.length,2)
 assert.equal(ask('Miners').rows[0].shop.city,'Munising')
 for(const q of ['vegan in Houghton','open tomorrow','open in Chicago','Houghton to Marquette','gluten-free','can they ship frozen pasties?'])
   assert.equal(ask(q).rows,undefined,q)
})
