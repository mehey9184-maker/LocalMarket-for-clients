const path=require('node:path')
const fs=require('node:fs')
const crypto=require('node:crypto')
module.exports=function customer(readPublic,post,bargains,chat,room){
  const original=fs.readFileSync(path.resolve(__dirname,'../LocalMarket.html'),'utf8')
  // Only the loopback copy allows requests to its own origin.
  const html=original.replace("connect-src 'none'","connect-src 'self'; media-src blob:")
    .replace('img-src data:', 'img-src data: blob:')
    .replace('</head>',()=>'<style>.local-brand{display:grid;gap:10px;border-top:4px solid var(--shop-color);overflow-wrap:anywhere}.local-mark{background:var(--shop-color);color:white;display:grid;place-items:center;width:54px;height:54px;border-radius:16px;flex:none}.local-brand strong{color:var(--shop-color)}.local-brand details div{padding:5px 0}.local-brand h2{margin:0}'+room.css+'</style></head>')
    .replace('</body>',()=>'<script>'+room.js+'\n'+fs.readFileSync(path.join(__dirname,'customer.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'checkout.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'bargains.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'chat.js'),'utf8')+'</script></body>')
  return async(req,send,res)=>{
    if(req.method==='POST'&&req.url==='/api/chat')return chat(req,send)
    if(req.method==='POST'&&req.url==='/api/bargains')return bargains(req,send)
    if(req.method==='POST'&&req.url==='/api/checkout')return post(req,send)
    if(req.method!=='GET')return send(405,{})
    if(req.url==='/'||req.url.startsWith('/?'))return send(200,html,'text/html; charset=utf-8')
    if(req.url!=='/api/catalogue')return send(404,{})
    const data=await readPublic()
    const etag='"'+crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex')+'"'
    res.setHeader('ETag',etag)
    if(req.headers['if-none-match']===etag)return send(304,'','text/plain')
    send(200,data)
  }
}
