import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import app from './dist/_worker.js'
let db=new DatabaseSync(':memory:')
let DB={prepare(sql){let s=db.prepare(sql),v=[];return {bind(...a){v=a;return this},run(){return s.run(...v)},first(){return s.get(...v)}}}}
const env={DB}
const get=(path,opts)=>app.fetch(new Request("https://example.test"+path,opts),env)
const home=await (await get('/')).text()
assert.equal((home.match(/name="google-adsense-account"/g)||[]).length,1)
assert.match(home,/content="ca-pub-4957872096173643"/)
assert.equal((await (await get('/ads.txt')).text()).trim(),'google.com, pub-4957872096173643, DIRECT, f08c47fec0942fa0')
let data={n:"테스트",m:"행복한 새해",c:1,l:"ko"}
let {id}=await (await get('/card',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})).json()
assert.match(id,/^[0-9a-f]{16}$/)
assert.deepEqual(await (await get('/data/'+id)).json(),data)
assert.doesNotMatch(await (await get('/'+id)).text(),/google-adsense-account/)
console.log("Card and publisher verification tests passed")
const markup=await (await get('/'+id)).text()
assert(markup.includes('테스트 님이 보낸 작은 카드 선물'))
assert(!markup.includes(data.m))
assert(markup.includes('https://example.test/star-gift.jpg'))
const attack={...data,n:'"&<b>$&'}
const x=await (await get('/card',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(attack)})).json()
assert((await (await get('/'+x.id)).text()).includes('&quot;&amp;&lt;b&gt;$&amp;'))
console.log('OG meta passed')
for(const c of [0,1,2,3,4,5,6]){
 const card={...data,c}
 const res=await get('/card',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(card)})
 if(c===6){assert.equal(res.status,400);continue}
 const {id}=await res.json()
 assert.deepEqual(await (await get('/data/'+id)).json(),card)
 assert((await (await get('/'+id)).text()).includes('테스트 님이 보낸 작은 카드 선물'))
}
console.log('Six themes saved and restored, invalid theme rejected')
