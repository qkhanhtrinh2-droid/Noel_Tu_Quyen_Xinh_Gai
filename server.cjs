const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.wasm':'application/wasm','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png'}
const server=http.createServer((req,res)=>{
  let file
  try{file=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1))||'index.html'}catch{res.writeHead(400).end();return}
  if(!/^(index\.html|style\.css|(scene|hands|app|config)\.js|images\/.+|node_modules\/(three|@fontsource|lucide-static|@mediapipe)\/.+)$/.test(file)||file.includes('..')||file.includes('\\')){
    res.writeHead(404).end();return
  }
  fs.readFile(path.join(__dirname,file),(err,data)=>{
    if(err)return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'})
    res.end(data)
  })
})
let port=5174
server.on('error',error=>{
  if(error.code==='EADDRINUSE' && port<5190) server.listen(++port,'127.0.0.1')
  else throw error
})
server.on('listening',()=>console.log('Mo trinh duyet tai http://localhost:'+port+'   (Ctrl+C de dung)'))
server.listen(port,'127.0.0.1')

