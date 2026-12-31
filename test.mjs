import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import app from './dist/_worker.js'
let db=new DatabaseSync(':memory:')
let DB={prepare(sql){let s=db.prepare(sql),v=[];return {bind(...a){v=a;return this},run(){return s.run(...v)},first(){return s.get(...v)}}}}
const env={DB,ADSENSE_CLIENT:"ca-pub-0000000000000000",ADSENSE_HOST:'example.test'}
const get=(path,opts)=>app.fetch(new Request("https://example.test"+path,opts),env)
assert.match(await (await get('/')).text(),/google-adsense-account/)
assert.match(await (await get('/ads.txt')).text(),/pub-0000000000000000, DIRECT/)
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

// Public pages and ownership verification without dashboard variables.
const bare=(path)=>app.fetch(new Request('https://example.test'+path),{DB})
const home=await bare('/')
assert.equal(home.status,200)
assert.equal(home.headers.get('X-Robots-Tag'),null)
const homeBody=await home.text()
assert.match(homeBody,/<meta name="google-adsense-account" content="ca-pub-4567795018693666">/)
assert.match(homeBody,/href="\/guide"/)
assert.match(homeBody,/href="\/privacy"/)
assert.equal((await (await bare('/ads.txt')).text()).trim(),'google.com, pub-4567795018693666, DIRECT, f08c47fec0942fa0')
assert.match(await (await bare('/guide')).text(),/카드를 만드는 세 단계/)
assert.match(await (await bare('/privacy')).text(),/bhoneybj@gmail\.com/)
assert.match(await (await bare('/robots.txt')).text(),/User-agent: \*/)
assert.equal((await bare('/'+id)).headers.get('X-Robots-Tag'),'noindex')
console.log('Public guide, privacy, crawler access and publisher verification passed')
