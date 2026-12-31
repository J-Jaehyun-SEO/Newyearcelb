import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import app from './dist/_worker.js'
let db=new DatabaseSync(':memory:')
let DB={prepare(sql){let s=db.prepare(sql),v=[];return {bind(...a){v=a;return this},run(){return s.run(...v)},first(){return s.get(...v)}}}}
const env={DB,ASSETS:{fetch:req=>new Response(new URL(req.url).pathname,{headers:{'Content-Type':'image/jpeg'}})}}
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
assert(markup.includes('테스트 님에게서 도착한 새해 카드'))
assert(!markup.includes(data.m))
assert(markup.includes('https://example.test/star-gift-v3.jpg'))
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
 assert((await (await get('/'+id)).text()).includes('테스트 님에게서 도착한 새해 카드'))
}
console.log('Six themes saved and restored, invalid theme rejected')

// Link previews must be crawlable without executing JavaScript.
for(const page of [home,markup]){
 const head=page.match(/<head>[\s\S]*?<\/head>/)?.[0]
 assert(head,'Explicit head required')
 assert(head.includes('property="og:image" content="https://example.test/star-gift-v3.jpg"'))
 assert(head.includes('property="og:image:secure_url"'))
 assert(head.includes('name="twitter:card" content="summary_large_image"'))
 assert.equal((head.match(/property="og:title"/g)||[]).length,1)
}
for(const ending of ['dream','olim']){
 const card={...data,ending}
 const res=await get('/card',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(card)})
 assert.equal(res.status,200)
 const {id}=await res.json()
 assert.deepEqual(await (await get('/data/'+id)).json(),card)
}
for(const card of [{...data,ending:'invalid'},{...data,l:'en',ending:'olim'}]){
 const res=await get('/card',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(card)})
 assert.equal(res.status,400)
}
console.log('Korean endings and explicit share metadata passed')

assert(markup.includes('property="og:title" content="테스트 님에게서 도착한 새해 카드"'))
assert(markup.includes('property="og:description" content="2027년, 평안과 행복을 기원하는 마음을 담았습니다."'))
assert.equal((await get('/star-gift-v3.jpg')).status,200)
assert.equal((await get('/star-gift.jpg?v=2027-2')).status,200)
console.log('Updated Korean share title, description and versioned image; old asset remains available')
