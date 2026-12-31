import fs from 'node:fs'
import {Script} from 'node:vm'
fs.mkdirSync('dist',{recursive:true})
const html=fs.readFileSync('index.html','utf8')
// Prevent malformed inline JavaScript from reaching production.
for(const [i,match] of [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].entries()) new Script(match[1],{filename:'index.html inline script '+(i+1)})
const server=fs.readFileSync('server.txt','utf8')
for(const file of ["light.mp3","star-gift.jpg","star-gift-v3.jpg"])fs.copyFileSync(""+file,"dist/"+file)
for(const i of [0,1,2,3,4,5])fs.copyFileSync('./'+i+'.webp','dist/'+i+'.webp')
fs.writeFileSync('dist/_worker.js',server+'\nconst html='+JSON.stringify(html)+'\n')

// Workers 배포에서 서버 코드가 정적 파일로 공개되지 않게 한다
fs.writeFileSync('dist/.assetsignore','_worker.js\n')
