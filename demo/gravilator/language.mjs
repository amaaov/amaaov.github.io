// Both native builders emit [command, label, options] rows. Parse literals only.
export function fail(line, message) {
  throw new Error(`Line ${line} · ${message}`)
}

export const commands=['hand','ball','toss','poi','mesh','key','light','club','ring','scarf','cotton','paper','bubble','diabolo','source','pipe','grip']
const name=/^(?:"(\w+)"|:([a-zA-Z_]\w*))$/
function literal(raw,line){
  const id=raw.match(name)
  if(id?.[2] && (['nil','false','true'].includes(id[2]) || id[2].length>255))
    fail(line,'Use a quoted name for a reserved or long atom.')
  if(id) return id[1] ?? id[2]
  if(/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(raw)) {
    const n=Number(raw)
    if(Number.isFinite(n) && Math.abs(n)<=1e6 && !Object.is(n,-0)) return n
  }
  fail(line,'Use a quoted name, a symbol or a decimal number.')
}

function argumentsOf(text,line,header){
  const fields=text.split(/,\s*(?![^\[\]]*\])/)
  const id=header ? null : literal(fields.shift().trim(),line)
  if(!header && typeof id!=='string') fail(line,'Name the object or hand.')
  const options={}
  for(const field of fields){
    const match=field.trim().match(/^([a-z_]+):\s+(.+)$/)
    if(!match) fail(line,'Separate named arguments with commas. Put a space after the colon.')
    const [,key,value]=match
    if(key in options) fail(line,'Repeated or reserved field '+key+'.')
    options[key]=value.startsWith('[') && value.endsWith(']')
      ? value.slice(1,-1).split(',').map(v=>literal(v.trim(),line))
      : literal(value,line)
  }
  return {id,options}
}

export function parse(source){
  if(typeof source!=='string'||source.length>24000) fail(1,'Keep the score within 24,000 characters.')
  const rows=[], lines=[], parts=[], batches=[]
  let lang, batch, closed=false
  for(const [index,raw] of source.split(/\r?\n/).entries()){
    const line=index+1
    const comment=raw.match(/#.*/)?.[0] ?? ''
    const text=raw.slice(0,raw.length-comment.length).trim()
    if(!text){ parts.push({comment}); continue }
    let command, args
    if(!lang){
      const ruby=text.match(/^Gravilator\.scene\((.+)\)\s+do$/)
      const start=ruby??text.match(/^(?:Gravilator\.)?scene\((.+)\)$/)
      if(!start) fail(line,'Start with Gravilator.scene(duration: 2) do for Ruby or scene(duration: 2) for Elixir.')
      lang=ruby?'ruby':'elixir'
      command='scene'
      args=start[1]
    } else if(batch){
      if(/^\]\s*\)$/.test(text)){
        batch.end=line
        batch=null
        if(comment) parts.push({comment})
        continue
      }
      const tuple=text.match(/^\{(.+)\}(,?)$/)
      if(!tuple || batch.last) fail(line,'Separate throw tuples with commas and close the list with ]).')
      command='toss'
      args=tuple[1]
      batch.last=!tuple[2]
      batch.indices.push(rows.length)
    } else if(lang==='elixir' && /^\|>\s*tosses\(\s*\[$/.test(text)){
      batch={start:line,indices:[]}
      batches.push(batch)
      if(comment) parts.push({comment})
      continue
    } else if(lang==='ruby' && !closed && text==='end'){
      closed=true
      if(comment) parts.push({comment})
      continue
    } else {
      const match=lang==='ruby'
        ? text.match(/^(\w+)(?:\s+(.+)|\((.+)\))$/)
        : text.match(/^\|>\s*(?:Gravilator\.)?(\w+)\((.+)\)$/)
      if(closed || !match || !commands.includes(match[1])) fail(line,'Expected a hand, grip, prop, toss, mesh, key, light or source in the current language.')
      command=match[1]
      args=match[2] ?? match[3]
    }
    const {id,options}=argumentsOf(args,line,command==='scene')
    rows.push([command,id,options])
    parts.push({command,args,comment})
    lines.push(line)
  }
  if(batch) fail(batch.start,'Close the throw list with ]).')
  if(!lang || (lang==='ruby' && !closed)) fail(parts.length || 1,'Complete the scene and close the Ruby block with end.')
  return {lang,rows,parts,lines,batches}
}

function formatCall(lang,command,args){
  if(lang==='ruby') return command==='scene' ? `Gravilator.scene(${args}) do` : `  ${command} ${args}`
  return (command==='scene'?'':'|> ')+`${command}(${args})`
}

export function convert(source,target){
  const {lang,parts}=parse(source)
  if(lang===target) return source
  const out=[]
  for(const [i,{command,args,comment}] of parts.entries()){
    if(!command){out.push(comment?'  '+comment:'');continue}
    const suffix=comment?' '+comment:''
    const prev=parts[i-1]?.command==='toss',next=parts[i+1]?.command==='toss'
    if(target==='elixir' && command==='toss' && (prev||next)){
      if(!prev) out.push('|> tosses([')
      out.push(`  {${args}}`+(next?',':'')+suffix)
      if(!next) out.push('])')
    } else out.push(formatCall(target,command,args)+suffix)
  }
  if(target==='ruby') out.push('end')
  return out.join('\n')
}

// Replace only the selected declaration. Preserve other lines and trailing comments.
export function rewrite(source,changes,additions=[]){
  const {lang,lines,batches}=parse(source)
  const linesOut=source.split('\n')
  const deleted=new Set(changes.filter(([,row])=>!row).map(([index])=>index))
  const tuples=new Map()
  function replace(line,text){
    const comment=linesOut[line-1].match(/\s*#.*/)?.[0]??''
    linesOut[line-1]=text?text+comment:comment||null
  }
  for(const {start,end,indices} of batches){
    const remaining=indices.filter(i=>!deleted.has(i))
    if(indices.length && !remaining.length){
      replace(start,null)
      replace(end,null)
    }
    for(const i of remaining) tuples.set(i,i===remaining.at(-1)?'':',')
  }
  function format([kind,id,o],comma){
    const args=Object.entries(o).map(([k,v])=>k+': '+JSON.stringify(v)).join(', ')
    const body=kind==='scene'?args:JSON.stringify(id)+', '+args
    return comma===undefined?formatCall(lang,kind,body):'  {'+body+'}'+comma
  }
  for(const [i,row] of changes) replace(lines[i],row?format(row,tuples.get(i)):null)
  const after=Math.max(lines.at(-1),batches.at(-1)?.end??0)
  linesOut.splice(after,0,...additions.map(row=>format(row)))
  return linesOut.filter(line=>line!==null).join('\n')
}

// Bring scores generated by native loops or methods back into the editor.
export function fromJSON(json){
  let rows
  try{rows=JSON.parse(json)}catch{fail(1,'Choose a valid JSON file.')}
  if(!Array.isArray(rows) || !rows.length) fail(1,'Expected a Gravilator score.')
  const body=rows.map((entry,i)=>{
    if(!Array.isArray(entry)||entry.length!==3) fail(i+1,'Expected a command, name and options.')
    const [command,id,options]=entry
    if(!options||typeof options!=='object'||Array.isArray(options)) fail(i+1,'Use an object for the options.')
    if(i ? !commands.includes(command) || typeof id!=='string' : command!=='scene' || id!==null)
      fail(i+1,'Unknown score entry.')
    const args=Object.entries(options).map(([k,v])=>{
      if(!/^[a-z_]+$/.test(k)) fail(i+1,'Invalid field.')
      return k+': '+JSON.stringify(v)
    }).join(', ')
    return i ? `  ${command} ${JSON.stringify(id)}, ${args}` : `Gravilator.scene(${args}) do`
  })
  const code=[...body,'end'].join('\n')
  parse(code)
  return code
}
