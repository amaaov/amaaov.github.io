const {test,expect}=require('@playwright/test')
const route='/demo/siteswap_games/index.html#'
const shot=async(page,name)=>{
  if(process.env.PUZZLE_PREVIEWS)await page.screenshot({path:process.env.PUZZLE_PREVIEWS+'/'+name+'.png',fullPage:true})
}
test('difficulty, pencil marks, deductions and mixed gates survive reload',async({page})=>{
  await page.goto(route+'sudoku')
  await page.locator('#mode').selectOption('expert',{timeout:2000})
  await expect(page.locator('.given')).toHaveCount(18)
  await page.locator('#pencil').click()
  await page.keyboard.press('1')
  await page.reload()
  await expect(page.locator('.notes')).toHaveText('1')
  await page.locator('#hint').click()
  await expect(page.locator('#status')).toContainText('Only')
  await shot(page,'reason')
  await page.locator('#fill').click()
  await expect(page.locator('#progress')).toContainText('19 / 81')
  await page.locator('#mode').selectOption('easy')
  await expect(page.locator('.given')).toHaveCount(42)
  await page.locator('#levels').selectOption({index:1})
  await expect(page.locator('#mode')).toHaveValue('expert')
  await expect(page.locator('#progress')).toContainText('19 / 81')
  await page.locator('a[href="#labyrinth"]').click()
  await page.locator('#mode').selectOption('phase')
  await page.evaluate(()=>{
    for(let i=0;i<64&&!document.querySelector('[data-answer]');i++)document.querySelector('#hint').click()
  })
  await page.reload()
  await expect(page.locator('#task')).toContainText('Phase')
  await shot(page,'phase')
})
for(const game of ['bridge','observer','orbit','ladder','passing','relay'])for(const width of [320,1280]){
  test(game+' restores and opens a playable score at '+width,async({browser})=>{
    const touch=width<500
    const page=await browser.newPage({viewport:{width,height:850},hasTouch:touch,isMobile:touch})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(route+game)
    const board=page.locator('#playfield')
    await expect(board).toBeVisible({timeout:2000})
    if(['passing','relay'].includes(game))await page.locator('#mode').selectOption('4')
    const tap=target=>touch?target.tap():target.click()
    const first=await board.innerHTML()
    await shot(page,game+width)
    for(let i=0;i<20&&!await page.locator('body.won').count();i++){
      await tap(page.locator('#hint'))
      await tap(page.locator('.suggested'))
      if(i===0){
        const moved=await board.innerHTML()
        expect(moved).not.toEqual(first)
        await page.reload()
        expect(await board.innerHTML()).toEqual(moved)
        await page.keyboard.press('z')
        expect(await board.innerHTML()).toEqual(first)
        await page.keyboard.press('y')
        expect(await board.innerHTML()).toEqual(moved)
      }
    }
    await expect(page.locator('#status')).toContainText('Solved')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const href=await page.locator('#studio').getAttribute('href')
    const popup=page.waitForEvent('popup')
    await tap(page.locator('#studio'))
    const studio=await popup
    await expect(studio.locator('#example')).toHaveValue('Import 1')
    await expect(studio.locator('#error')).toBeHidden()
    expect(studio.url()).toContain(href.split('#')[1])
    if(game==='passing'){
      await studio.locator('#next').click()
      await expect(studio.locator('#time')).not.toHaveValue('0')
      await shot(studio,'score'+width)
    }
    await studio.close()
    await tap(page.locator('#new'))
    await expect(page.locator('#undo')).toBeDisabled()
    expect(errors).toEqual([])
    await page.close()
  })
}

test('Observer keeps ambiguous counts separate from the extra evidence and keyboard answers',async({page})=>{
  await page.goto(route+'observer')
  await page.locator('#mode').selectOption('queue')
  await page.locator('#hint').focus()
  await page.keyboard.press('1')
  await expect(page.locator('#status')).toContainText('Compare both')
  await expect(page.locator('#undo')).toBeDisabled()
  await page.keyboard.press('3')
  await expect(page.locator('#playfield')).toContainText('heights 3–7')
  await page.locator('#hint').click()
  await page.locator('.suggested').click()
  await expect(page.locator('#playfield')).toContainText('Booked')
  await shot(page,'evidence')
})

test('invalid player and throw links leave a usable Gravilator scene',async({page})=>{
  await page.goto('/demo/gravilator/index.html#passing=01.01.01.11')
  await expect(page.locator('#status')).toContainText('Invalid puzzle')
  await expect(page.locator('#example')).toHaveValue('Cascade')
  await page.goto('/demo/gravilator/index.html#siteswap=432')
  await expect(page.locator('#status')).toContainText('Invalid puzzle')
})

test('all six additions launch from Demos, first observations hide the number of stages',async({page})=>{
  for(const game of ['bridge','observer','orbit','ladder','passing','relay']){
    await page.goto('/demos.html')
    const entry=page.locator('a[href$="siteswap_games/index.html#'+game+'"]')
    await expect(entry).toHaveCount(1,{timeout:1000})
    await entry.click()
    await expect(page.locator('body')).toHaveAttribute('data-game',game)
  }
  await page.locator('nav a[href="#observer"]').click()
  await page.locator('#mode').selectOption('count')
  const progress=await page.locator('#progress').textContent()
  await page.locator('#mode').selectOption('grip')
  await expect(page.locator('#progress')).toHaveText(progress)
})

test('classic game results open and mixed gates cover all three challenges',async({page})=>{
  for(const game of ['crossword','sudoku','labyrinth']){
    await page.goto(route+game)
    if(game==='labyrinth')await page.locator('#mode').selectOption('mixed')
    const labels=await page.evaluate(()=>{
      const labels=[]
      for(let n=0;n<100&&!document.body.classList.contains('won');n++){
        if(document.querySelector('[data-answer]'))labels.push(document.querySelector('#task .label').textContent)
        document.querySelector('#hint').click()
        const fill=document.querySelector('#fill')
        if(!fill.hidden)fill.click()
      }
      return labels
    })
    await expect(page.locator('#status')).toContainText('Solved')
    if(game==='labyrinth')expect(labels.map(x=>x.split(' ')[0])).toEqual(['Gate','Phase','Bridge','Phase'])
    await expect(page.locator('#studio')).toHaveAttribute('href',/#siteswap=\d+$/)
  }
})
