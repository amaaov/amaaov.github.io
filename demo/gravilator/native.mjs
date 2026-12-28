import {convert,parse,fromJSON,commands} from './language.mjs'

// Downloads include the builder. Both programs write a score for import.
const ruby=`require "json"

class Gravilator
  def self.scene(**options, &block)
    score = new
    score.instance_exec(&block)
    [["scene", nil, options], *score.events]
  end

  def events
    @events ||= []
  end

  %i[${commands.join(' ')}].each do |command|
    define_method(command) do |id, **options|
      events << [command, id, options]
    end
  end
end
`

const elixir=`defmodule Gravilator do
  def scene(options), do: [["scene", nil, Map.new(options)]]

  for command <- [:${commands.join(', :')}] do
    def unquote(command)(score, id, options) do
      [[unquote(command), id, Map.new(options)] | score]
    end
  end

  def tosses(score, throws) do
    Enum.reduce(throws, score, fn {id, options}, acc ->
      toss(acc, id, options)
    end)
  end

  def rows(score), do: Enum.reverse(score)
end
`

const programs={
  ruby:{builder:ruby,start:'\nscore =\n',end:'\nputs JSON.generate(score)'},
  elixir:{builder:elixir,start:`
defmodule Score do
  import Gravilator

  def build do
`,end:`
    |> rows()
  end
end

Score.build()
|> JSON.encode!()
|> IO.puts()`}
}

export function script(code,lang,includeBuilder=true){
  const {builder,start,end}=programs[lang]
  const body=lang==='ruby'?code:code.split('\n').map(line=>line?'    '+line:'').join('\n')
  return (includeBuilder?builder:'')+start+body+end+'\n'
}

export function scoreFile(code,format){
  if(format==='json') return JSON.stringify(parse(code).rows,null,2)+'\n'
  const source=convert(code,format)
  parse(source)
  return script(source,format)
}

// Strip only the exact program envelope we emit. Never evaluate an uploaded file.
export function readScore(text,format){
  const source=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
  if(format==='json') return fromJSON(source)
  const {builder,start,end}=programs[format]
  let code=source
  // Match the exact builder envelopes previously included with saved scores.
  const sep=format==='ruby'?' ':', :'
  const prefix=[commands.length,16,15,7,6].map(n=>builder.replace(commands.join(sep),commands.slice(0,n).join(sep)))
    .find(b=>source.startsWith(b+start))
  if(prefix && source.trimEnd().endsWith(end)){
    code=source.trimEnd().slice(prefix.length+start.length,-end.length)
    if(format==='elixir') code=code.replace(/^    /gm,'')
  }
  const {lang}=parse(code)
  if(lang!==format) throw new Error('Choose '+(lang==='ruby'?'Ruby':'Elixir')+' for this score.')
  return code
}
