import {seededRandom} from '../../pages/20260819100800_grip_algebra/siteswap_generator.js'
import {siteswaps} from '../siteswaps.mjs'
import {sudoku} from './sudoku.mjs'
import {crossword} from './crossword.mjs'
import {labyrinth} from './labyrinth.mjs'

import {challenge,phaseLocks} from './states.mjs'
import {orbit} from './play.mjs'
import {observer} from './observer.mjs'
import {passing} from './passing.mjs'

const players={'2':'2 jugglers','3':'3 jugglers','4':'4 jugglers'}
export const modes={
  sudoku:{classic:'Classic',easy:'Easy',expert:'Expert'},
  labyrinth:{classic:'Classic gates',phase:'Phase gates',transition:'Bridge gates',mixed:'Mixed gates'},
  bridge:{normal:'Height 5',high:'Height 7'},
  observer:{mix:'Mixed trials',count:'Crossings',grip:'Twos',queue:'Continuations'},
  passing:players,relay:players
}
const catalog=siteswaps.filter(([,word])=>/^\d{3,5}$/.test(word))
export function generate(name,seed,mode=Object.keys(modes[name]??{})[0]){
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
  const randoms={pick,shuffle}
  if(name==='bridge'||name==='ladder')return challenge(name,randoms,catalog,mode)
  if(name==='passing'||name==='relay')return passing(name,randoms,mode)
  if(name==='observer')return observer(randoms,mode)
  if(name==='orbit')return orbit(randoms,catalog)
  const level={crossword,sudoku,labyrinth}[name](randoms,catalog,mode)
  if(level.gates&&mode!=='classic')level.gates=phaseLocks(level.gates,catalog,randoms,mode)
  return level
}
