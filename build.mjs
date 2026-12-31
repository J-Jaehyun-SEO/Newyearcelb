import fs from 'node:fs'
fs.rmSync('dist',{recursive:true,force:true})
fs.mkdirSync('dist',{recursive:true})
const html=fs.readFileSync('index.html','utf8')
const server=fs.readFileSync('server.txt','utf8')
for(const file of ["light.mp3","star-gift.jpg"])fs.copyFileSync(""+file,"dist/"+file)
for(const i of [0,1,2,3,4,5])fs.copyFileSync('./'+i+'.webp','dist/'+i+'.webp')
fs.writeFileSync('dist/_worker.js',server+'\nconst html='+JSON.stringify(html)+'\n')

// Pages 고급 모드는 dist/_worker.js를 서버 함수로 배포합니다.
