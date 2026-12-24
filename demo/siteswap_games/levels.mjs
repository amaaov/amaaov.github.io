import {seededRandom} from '../../pages/20260819100800_grip_algebra/siteswap_generator.js'
import {siteswaps} from '../siteswaps.mjs'
import {sudoku} from './sudoku.mjs'
import {crossword} from './crossword.mjs'
import {labyrinth} from './labyrinth.mjs'

const catalog=siteswaps.filter(([,word])=>/^\d{3,5}$/.test(word))
export function generate(name,seed){
  const random=seededRandom(seed)
  const pick=a=>a[Math.floor(random()*a.length)]
  function shuffle(items){
    const a=items.slice()
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1))
      ;[a[i],a[j]]=[a[j],a[i]]
    }
    return a
  }
  return {crossword,sudoku,labyrinth}[name]({pick,shuffle},catalog)
}
