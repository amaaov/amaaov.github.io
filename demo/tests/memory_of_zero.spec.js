const {test, expect} = require('@playwright/test')
const path = require('node:path')
const article = '/pages/20261227143940_the_memory_of_zero.html'

for (const width of [375, 1280]) {
  test('compare the final difference and the meeting at ' + width, async ({page}) => {
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.setViewportSize({width, height: 900})
    await page.goto(article)
    const panel = page.locator('#experiment')
    const result = panel.getByRole('status')
    const button = name => panel.getByRole('button', {name, exact: true})
    const save = async name => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      if (process.env.OBSERVATION_PREVIEWS) {
        const file = path.join(process.env.OBSERVATION_PREVIEWS, name + width + '.png')
        await (name==='opening' ? page : panel).screenshot({path:file})
      }
    }
    await expect(result).toContainText('stay apart')
    await save('opening')
    await button('Skip tick 0').click()
    await expect(result).toContainText('meet at tick 1.')
    await expect(panel.getByRole('cell', {name:'Catch', exact:true})).toHaveCount(10)
    await button('Long example').click()
    await expect(result).toContainText('meet at tick 899.')
    await page.getByLabel('Show recovery times').check()
    await button('Last difference').click()
    await expect(panel.getByRole('columnheader', {name:'869'})).toBeVisible()
    for (const [name,value] of [['Ready left','28'],['Carried left','29']]) {
      const row = panel.getByRole('row').filter({hasText:name})
      await expect(row.getByRole('cell').nth(5)).toHaveText(value)
    }
    await button('Meeting').click()
    await expect(panel.getByRole('columnheader', {name:'899'})).toBeVisible()
    await save('clock')
    await panel.getByLabel('Catch spacing').press('ArrowRight')
    await expect(result).toContainText('30 distinct')
    await expect(button('Meeting')).toBeDisabled()
    await panel.getByLabel('Recovery left').fill('0')
    await expect(result).toContainText('start together')
    await expect(button('Last difference')).toBeDisabled()
    await button('Every tick').click()
    await expect(result).toContainText('stay apart')
    await expect(button('Earlier')).toBeDisabled()
    await button('Later').click()
    await expect(button('Earlier')).toBeEnabled()
    await page.getByRole('link', {name:'Long example'}).click()
    await expect(page.getByLabel('Show recovery times')).toBeChecked()
    await expect(panel.getByRole('columnheader', {name:'869'})).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('the draft keeps the example and proof available without scripts', async ({browser,baseURL}) => {
  const page = await browser.newPage({javaScriptEnabled:false, viewport:{width:320,height:900}})
  await page.goto(new URL(article,baseURL).href)
  await expect(page.getByText(/both pencils touch the paper at 899/)).toBeVisible()
  await expect(page.getByRole('link',{name:'Lean file'})).toBeVisible()
  await expect(page.locator('#experiment button')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.close()
})

test('the first tick is enough to synchronise spacing one, even offline', async ({page}) => {
  const {pathToFileURL} = require('node:url')
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(path.resolve(__dirname, '../..' + article)).href)
  await page.getByLabel('Catch spacing').fill('1')
  await expect(page.getByLabel('Recovery left')).toBeDisabled()
  await expect(page.getByRole('status')).toContainText('start together')
  await expect(page.getByRole('cell', {name:'Catch', exact:true})).toHaveCount(20)
})

test('the draft links back to the definition of the empty episode', async ({page}) => {
  await page.goto(article)
  await page.getByRole('link', {name:'Holding Topology',exact:true}).click()
  await expect(page.locator('#label')).toContainText('Q80')
  await expect(page.locator('#heading')).toContainText('zero sign')
})
