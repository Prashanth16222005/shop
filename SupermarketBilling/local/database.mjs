import {DatabaseSync} from 'node:sqlite'
import {readFileSync,mkdirSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const data=new URL('../data/',import.meta.url)
mkdirSync(data,{recursive:true})
const db=new DatabaseSync(fileURLToPath(new URL('shop.sqlite',data)))
db.exec('PRAGMA busy_timeout=5000')
db.exec('CREATE TABLE IF NOT EXISTS migrations(name TEXT PRIMARY KEY)')
const sql=new URL('../source/drizzle/',import.meta.url)
function transaction(fn){
 db.exec('BEGIN IMMEDIATE')
 try {const result=fn();db.exec('COMMIT');return result}
 catch(error){db.exec('ROLLBACK');throw error}
}
transaction(()=>{
 for(const name of readdirSync(sql).filter(n=>n.endsWith('.sql')).sort()){
  if(db.prepare('SELECT 1 FROM migrations WHERE name=?').get(name))continue
  db.exec(readFileSync(new URL(name,sql),'utf8'))
  db.prepare('INSERT INTO migrations VALUES(?)').run(name)
 }
})
const DB={
 prepare(text){
  return {bind(...args){
   const stmt=db.prepare(text)
   return {first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)}),run:()=>({meta:stmt.run(...args)})}
  }}
 },
 batch(statements){return transaction(()=>statements.map(s=>s.run()))}
}
export const env={DB}
