import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {GET,POST} from './local/api.mjs'

const port=5178
const origin='http://127.0.0.1:'+port
const files={
 '/':['local/index.html','text/html; charset=utf-8'],
 '/globals.css':['source/app/globals.css','text/css; charset=utf-8'],
 '/ui.js':['local/ui.js','text/javascript; charset=utf-8'],
 '/favicon.svg':['source/public/favicon.svg','image/svg+xml']
}
const server=createServer(async(req,res)=>{
 const stop=status=>{res.writeHead(status);res.end()}
 if(req.headers.host!=='127.0.0.1:'+port)return stop(403)
 if(req.headers.origin&&req.headers.origin!==origin)return stop(403)
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 try{
  const url=new URL(req.url,origin)
  const p=url.pathname
  if(p==='/api/shop'){
   const method=req.method
   if(!['POST','GET'].includes(method))return stop(405)
   const headers=new Headers()
   for(const h of ['content-type','x-shop','x-shop-id'])if(req.headers[h])headers.set(h,req.headers[h])
   const chunks=[]
   let size=0
   for await(const chunk of req){
    size+=chunk.length
    if(size>1024*1024)return stop(413)
    chunks.push(chunk)
   }
   const request=new Request(url,{method,headers,body:method==='POST'?Buffer.concat(chunks):undefined})
   const reply=await (method==='POST'?POST:GET)(request)
   res.writeHead(reply.status, Object.fromEntries(reply.headers))
   return res.end(Buffer.from(await reply.arrayBuffer()))
  }
  if(req.method!=='GET')return stop(405)
  let asset=Object.hasOwn(files,p)?files[p]:null
  if(/^\/goods\/\d+\.webp$/.test(p))asset=['source/public'+p,'image/webp']
  if(/^\/DMSans_(400Regular|700Bold)\.ttf$/.test(p))asset=['source/public'+p,'font/ttf']
  if(!asset)return stop(404)
  const buffer=readFileSync(new URL(asset[0],import.meta.url))
  res.writeHead(200,{'Content-Type':asset[1]})
  res.end(buffer)
 }catch(error){
  console.error(error.message)
  stop(error.code==='ENOENT'?404:500)
 }
})
server.on('error',err=>{console.error(err.code==='EADDRINUSE'?'Port 5178 is busy. Close the previous shop window and try again.':err.message);process.exitCode=1})
server.listen(port,'127.0.0.1',()=>{
 console.log('Shop Billing | Local laptop database only\nOpen '+origin+'\nKeep this window open. Press Ctrl+C to stop.')
 if(process.platform==='win32'&&process.argv.includes('--open')){
  spawn('explorer.exe',[origin],{detached:true,stdio:'ignore'}).unref()
 }
})
