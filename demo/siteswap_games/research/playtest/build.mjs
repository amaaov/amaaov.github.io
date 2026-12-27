import {readFileSync} from 'node:fs'
import {heights,inventory,slides,heldCounts} from '../slides.mjs'

// Inline just the local rules and frozen data so the sheet works over file://.
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const data=JSON.parse(read('../classics.json'))
const script=[heights,'const inventory='+inventory,slides,heldCounts,
  'const data='+JSON.stringify(data),read('play.js')].join('\n')
process.stdout.write(read('sheet.html.in').replace('<!--game-->',()=>'<script>\n'+script+'</script>'))
