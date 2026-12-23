const {test,expect} = require('@playwright/test')
const path = require('node:path')
const article = '/pages/20261223095701_the_observability_of_juggling.html'

for(const width of [375,1280]){
  test('read a gap and recover from an ambiguous comparison at '+width,async({page})=>{
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.setViewportSize({width,height:960})
    await page.goto(article)
    await expect(page.getByRole('heading',{level:1})).toHaveText('The Observability of Juggling')
    const result=page.getByRole('status')
    await expect(result).toContainText('7–8')
    await expect(result).toContainText('8–9')
    await expect(result).toContainText('Different rhythms')
    const save=async name=>{
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
      if(process.env.OBSERVATION_PREVIEWS)
        await page.screenshot({path:path.join(process.env.OBSERVATION_PREVIEWS,name+width+'.png')})
    }
    await save('opening')
    await page.locator('#experiment').scrollIntoViewIfNeeded()
    await save('gap')
    await page.getByLabel('Dwell in beats').selectOption('4')
    await page.getByRole('button',{name:'50505, B, half-beat 1',exact:true}).click()
    await expect(result).toContainText('Rhythms could match')
    await expect(result).toContainText('Ball histories differ')
    await page.getByLabel('At most two balls held').check()
    await page.getByRole('button',{name:'55500, B, half-beat 3',exact:true}).press('Enter')
    await expect(result).toContainText('Different rhythms')
    await page.getByRole('button',{name:'Reset example'}).click()
    await expect(result).toContainText('7–8')
    await expect(page.locator('[aria-pressed=true]')).toHaveCount(2)
    expect(errors).toEqual([])
  })
}

test('the paper and numerical table can be read without scripting',async({browser,baseURL})=>{
  const page=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:900}})
  await page.goto(new URL(article,baseURL).href)
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(5)
  await expect(page.getByRole('link',{name:'formal proof'})).toBeVisible()
  await expect(page.locator('#experiment')).toBeHidden()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  await page.close()
})

for(const width of [375,1280]){
  test('compare a weak rhythm, a timing error and an empty take at '+width,async({page})=>{
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.setViewportSize({width,height:960})
    await page.goto(article)
    await page.getByRole('link',{name:'second experiment'}).click()
    const conditions=page.getByLabel('Recording')
    const cycles=page.getByLabel('Total cycles')
    const results=page.getByRole('status')
    await expect(results).toContainText('1,957')
    await conditions.selectOption('50505_late')
    await expect(results).toContainText('1,767')
    await expect(results).toContainText('1,875')
    await page.locator('#trials').scrollIntoViewIfNeeded()
    if(process.env.OBSERVATION_PREVIEWS)
      await page.screenshot({path:path.join(process.env.OBSERVATION_PREVIEWS,'weak'+width+'.png')})
    await cycles.selectOption('640')
    await conditions.selectOption('blank_fixed')
    await expect(results).toContainText('2,000')
    await conditions.selectOption('blank_rotated')
    await expect(results).toContainText('1,981')
    await expect(results).toContainText('19 false calls')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
    expect(errors).toEqual([])
  })
}
