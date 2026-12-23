// Bundle both pages for file:// use, including the generator's search worker.
import {readFileSync,writeFileSync} from 'node:fs'
const file=name=>new URL(name,import.meta.url)
const read=name=>readFileSync(file(name),'utf8').trim()
const source=name=>read('src/'+name)
const inline=name=>source(name).replace(/^export /gm,'')
const app=['icons.mjs','rose.mjs','readings.mjs','app.mjs'].map(source).join('\n')
const generator=source('index.html').replace(' type="text/plain"','')
  .replace('/*STYLE*/',()=>source('style.css')).replace('/*ENGINE*/',()=>inline('engine.mjs'))
  .replace('/*APP*/',()=>'\n;(()=>{\n'+app+'\n})();\n')
const table=read('data/census.csv').split(/\r?\n/).slice(1).map(row=>
  '<tr>'+row.split(',').slice(0,4).map(n=>'<td>'+Number(n).toLocaleString('en-US')+'</td>').join('')+'</tr>'
).join('')
const arithmetic=source('template.html').replace('%%MODULE%%',()=>inline('arithmetic.mjs'))
  .replace('%%VIEW%%',()=>source('view.js')).replace('%%CENSUS%%',table)
for(const [path,page] of [['index.html',generator],['arithmetic.html',arithmetic]]){
  if(process.argv.includes('--check')){
    if(read(path)!==page.trim())throw Error('Rebuild '+path+' with node demo/holding_numerology/build.mjs')
  }else writeFileSync(file(path),page+'\n')
}
