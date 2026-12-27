import {questions} from './observations.mjs'
import {census} from './slides.mjs'
import {deduction,returns,openings} from './classics.mjs'

const six=questions().rows.map(r=>r.word)
const four=['3337','3373','3733','7333']
const data={slide:census(),queues:[six,four].map(deduction),homecoming:returns(),lastThrow:openings()}
console.log(JSON.stringify(data,null,2))
