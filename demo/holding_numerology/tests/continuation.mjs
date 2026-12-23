import {study} from './precision.mjs'
import {triples,catalogue} from './triples.mjs'

const precision = study(15)
console.log(JSON.stringify({precision,triples:triples().lengths,catalogue:catalogue()},null,2))
