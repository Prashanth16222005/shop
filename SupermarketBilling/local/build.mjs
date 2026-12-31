import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {readFileSync} from 'node:fs'
import path from 'node:path'
const dir=fileURLToPath(new URL('./',import.meta.url))
const source=path.resolve(dir,'../source')
const require=createRequire(path.join(source,'package.json'))
const {build}=require('esbuild')
const options={absWorkingDir:dir,bundle:true,nodePaths:[path.join(source,'node_modules')],minify:true,legalComments:'eof'}
await build({...options,entryPoints:['ui.jsx'],outfile:'ui.js',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},plugins:[{
  name:'desktop-only',
  setup(b){
    b.onLoad({filter:/Counter\.jsx$/},({path})=>({
      loader:'jsx',contents:readFileSync(path,'utf8')
      .replace(/^[ ]*\{!collect\?<button[^]*?Cancel receipt QR[^\n]*\n/m,'')
    }))
  }
}]})
await build({...options,entryPoints:['../source/app/api/shop/route.js'],outfile:'api.mjs',platform:'node',format:'esm',define:{'import.meta.env.DEV':'true'},plugins:[{
  name:'sqlite',
  setup(b){b.onResolve({filter:/^cloudflare:workers$/},()=>({path:'./database.mjs',external:true}))}
}]})
