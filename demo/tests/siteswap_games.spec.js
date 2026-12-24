const {test,expect}=require('@playwright/test')
const {withConsoleGuard}=require('./helpers')
const route='/demo/siteswap_games/index.html'
const level=page=>page.evaluate(async()=>{
  const {generate}=await import('./levels.mjs')
  return generate(location.hash.slice(1), Number(document.querySelector('#levels').value))
})
async function snapshot(page){
  return page.evaluate(()=>[document.querySelector('#levels').value,
    ...['grid','task','progress'].map(id=>document.getElementById(id).innerHTML)])
}

for(const game of ['crossword','sudoku','labyrinth'])for(const width of [320,1280]){
  test(game+' restores play, undo, redo and previous levels at '+width,async({browser})=>{
    const touch=width<500
    const page=await browser.newPage({viewport:{width,height:850},hasTouch:touch,isMobile:touch})
    const tap=target=>touch?target.tap():target.click()
    const errors=await withConsoleGuard(page,async()=>{
      await page.goto(route+'#'+game)
      await expect(page.locator('#grid button').first()).toBeVisible({timeout:1800})
      const start=await snapshot(page)
      if(game==='labyrinth'){
        await tap(page.locator('#grid .next').first())
      }else if(touch)await tap(page.getByRole('button',{name:'5',exact:true}))
      else await page.keyboard.press('5')
      const moved=await snapshot(page)
      expect(moved).not.toEqual(start)
      await page.reload()
      expect(await snapshot(page)).toEqual(moved)
      await tap(page.locator('#undo'))
      expect(await snapshot(page)).toEqual(start)
      await page.reload()
      await tap(page.locator('#redo'))
      expect(await snapshot(page)).toEqual(moved)
      await tap(page.locator('#new'))
      expect((await snapshot(page))[0]).not.toBe(start[0])
      await page.locator('#levels').selectOption(start[0])
      expect(await snapshot(page)).toEqual(moved)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if(process.env.PUZZLE_PREVIEWS)await page.screenshot({path:process.env.PUZZLE_PREVIEWS+'/'+game+width+'.png',fullPage:true})
    })
    expect(errors).toEqual([])
    await page.close()
  })
}

test('open every gate, retry a collision and resume at the exit',async({page})=>{
  await page.goto(route+'#labyrinth')
  const {cells,start,exit,gates}=await level(page)
  const path=await page.evaluate(async a=>(await import('./labyrinth.mjs')).route(...a),[cells,start,exit])
  await page.locator('#grid button').nth(exit).click()
  await expect(page.locator('#status')).toContainText('neighbour')
  for(const i of path.slice(1)){
    await page.locator('#grid button').nth(i).click()
    const gate=gates.find(g=>g.at===i)
    if(!gate)continue
    await page.locator('#answers button').nth(gate.words.findIndex(w=>w!==gate.word)).click()
    await expect(page.locator('#status')).toContainText('land')
    const waiting=await snapshot(page)
    await page.reload()
    expect(await snapshot(page)).toEqual(waiting)
    if(process.env.PUZZLE_PREVIEWS)await page.screenshot({path:process.env.PUZZLE_PREVIEWS+'/gate.png',fullPage:true})
    await page.keyboard.press(String(1+gate.words.indexOf(gate.word)))
  }
  await expect(page.locator('#status')).toContainText('Solved')
  await page.reload()
  await expect(page.locator('#status')).toContainText('Solved')
})

test('crossword switches clues at a crossing, Sudoku catches landing conflicts and both can finish',async({page})=>{
  await page.goto(route+'#crossword')
  const {clues}=await level(page)
  const shared=clues[0].ids.find(i=>clues.some((c,j)=>j&&c.ids.includes(i)))
  const cell=page.locator('[data-i="'+shared+'"]')
  await cell.click()
  const before=await page.locator('#task').innerText()
  await cell.click()
  expect(await page.locator('#task').innerText()).not.toBe(before)
  for(const name of ['crossword','sudoku']){
    await page.goto(route+'#'+name)
    await expect(page.locator('body')).toHaveAttribute('data-game',name)
    const {cells,givens=[]}=await level(page)
    if(name==='sudoku'){
      const [i,v]=await page.evaluate(async({cells,givens})=>{
        const {choices}=await import('./sudoku.mjs')
        const a=cells.map((v,i)=>givens.includes(i)?v:null)
        for(let i=0;i<81;i++)if(!a[i]){
          const v=cells.find(v=>!choices(a,i).includes(v)&&!a.some((n,j)=>v===n&&(
            i%9===j%9||~~(i/9)===~~(j/9)||~~(i/27)===~~(j/27)&&~~(i%9/3)===~~(j%9/3))))
          if(v)return [i,v]
        }
      },{cells,givens})
      await page.locator('[data-i="'+i+'"]').click()
      await page.keyboard.press(String(v))
      await expect(page.locator('#status')).toContainText('landing')
      await page.locator('#undo').click()
    }
    for(const [i,v] of cells.entries())if(v!==null&&!givens.includes(i)){
      await page.locator('[data-i="'+i+'"]').click()
      await page.keyboard.press(String(v))
    }
    await expect(page.locator('#status')).toContainText('Solved')
  }
})

test('play continues with an explicit warning when browser storage is blocked',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}}))
  await page.goto(route+'#crossword')
  await expect(page.locator('#storage')).toContainText('tab')
  await page.locator('#hint').click()
  await expect(page.locator('#undo')).toBeEnabled()
})

test('fixed throws are marked and protected, Check reveals mistakes and Hint repairs them',async({page})=>{
  await page.addInitScript(()=>{Math.random=()=>0.000000003})
  await page.goto(route+'#crossword')
  const given=page.locator('#grid .given').first()
  await expect(given).toBeVisible({timeout:1800})
  const original=await given.textContent()
  await given.click()
  await expect(page.locator('[data-key="4"]')).toBeDisabled()
  await page.keyboard.press(original==='4'?'5':'4')
  expect(await given.textContent()).toEqual(original)
  const {cells,givens}=await level(page)
  const i=cells.findIndex((v,i)=>v!==null&&!givens.includes(i))
  const target=page.locator('[data-i="'+i+'"]')
  await target.click()
  await page.keyboard.press(String((cells[i]+1)%10))
  await page.locator('#check').click()
  await expect(target).toHaveClass(/error/)
  await target.click()
  await page.locator('#hint').click()
  await expect(target).toHaveText(String(cells[i]))
  await expect(page.locator('#grid .error')).toHaveCount(0)
})

test('each tab keeps its own history, including after rotating through more than ten levels',async({page})=>{
  await page.goto(route+'#sudoku')
  await page.locator('#hint').click()
  const resume=await snapshot(page)
  await page.locator('a[href="#crossword"]').click()
  const levels=page.locator('#levels')
  const first=await levels.inputValue()
  for(let n=0;n<11;n++)await page.locator('#new').click()
  await expect(levels.locator('option')).toHaveCount(10)
  await expect(levels.locator('[value="'+first+'"]')).toHaveCount(0)
  await page.locator('a[href="#sudoku"]').click()
  await page.reload()
  expect(await snapshot(page)).toEqual(resume)
})

test('open every puzzle from Demos, navigate by arrows and return through the game menu',async({page})=>{
  for(const name of ['Crossword','Sudoku','Labyrinth']){
    await page.goto('/demos.html')
    await page.getByRole('link',{name:'Siteswap '+name}).click()
    await expect(page.getByRole('heading',{level:1})).toHaveText('Siteswap '+name.toLowerCase())
    const game=await level(page)
    const position=async()=>Number(await page.locator('#grid .active').getAttribute('data-i'))
    const from=await position()
    const to=game.gates?game.cells[from][0]:game.clues?game.clues.find(c=>c.ids.includes(from)).ids.find(i=>i!==from):from+(from%9===8?-1:1)
    const arrow=Math.floor(from/game.size)===Math.floor(to/game.size)?(to>from?'Right':'Left'):(to>from?'Down':'Up')
    await page.keyboard.press('Arrow'+arrow)
    expect(await position()).not.toBe(from)
    const moved=await snapshot(page)
    await page.getByRole('link',{name:name==='Sudoku'?'Crossword':'Sudoku',exact:true}).click()
    await page.getByRole('link',{name,exact:true}).click()
    await expect(page.locator('body')).toHaveAttribute('data-game',name.toLowerCase())
    expect(await snapshot(page)).toEqual(moved)
  }
})

test('crossword keeps the throw list private until requested for the active clue',async({page})=>{
  await page.addInitScript(()=>{Math.random=()=>0.000000001})
  await page.goto(route+'#crossword')
  await page.getByRole('button',{name:/Cascade exchange/}).click()
  const task=page.locator('#task')
  const digits=task.getByText('0 · 3 · 3',{exact:true})
  await expect(task.getByRole('heading')).toHaveText('Cascade exchange')
  await expect(digits).toBeHidden({timeout:1000})
  const toggle=task.getByText('Throw hint',{exact:true})
  await toggle.press('Enter')
  await expect(digits).toBeVisible()
  await expect(page.locator('#undo')).toBeDisabled()
  await page.setViewportSize({width:320,height:820})
  if(process.env.PUZZLE_PREVIEWS)await page.screenshot({path:process.env.PUZZLE_PREVIEWS+'/throw-hint.png',fullPage:true})
  await toggle.click()
  await expect(digits).toBeHidden()
  await toggle.click()
  await page.getByRole('button',{name:'Next clue'}).click()
  await expect(task).not.toContainText(/\d · \d/)
  await page.getByRole('button',{name:'Previous clue'}).click()
  await expect(digits).toBeHidden()
  await toggle.click()
  await page.reload()
  await expect(digits).toBeHidden()
  const entries=page.locator('#grid button:not(.given):not(:empty)')
  await expect(entries).toHaveCount(0)
  await page.locator('#hint').click()
  await expect(entries).toHaveCount(1)
  await expect(digits).toBeHidden()
})
