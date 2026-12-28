const {test,expect}=require('@playwright/test')

for(const width of [320,1280])test('inspect prop load, torso lock and rear throws at '+width,async({browser})=>{
  const page=await browser.newPage({viewport:{width,height:900},isMobile:width===320})
  const id=name=>page.locator('#'+name)
  const capture=async name=>{
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
    await expect(id('error')).toBeHidden()
    if(process.env.GRAVILATOR_PREVIEWS)await page.locator('.surface').screenshot({
      path:process.env.GRAVILATOR_PREVIEWS+'/'+name+width+'.png'})
  }
  await page.goto('/demo/gravilator/index.html')
  await page.locator('[data-family="Spins"]').click()
  await id('example').selectOption('Antispin flower')
  await id('time').fill('15')
  await expect(id('objects')).toContainText('start · pull')
  await expect(id('objects')).toContainText('shoulder load')
  await id('forces3d').check()
  await expect(id('forceLegend')).toContainText('Tension')
  await id('time').fill('85')
  await expect(id('objects')).toContainText('sustain')
  await capture('pull')
  await id('drawSettings').click()
  await id('flowerDrive').selectOption('arm')
  await id('flowerKind').selectOption('club')
  await id('drawNow').click()
  await expect(id('code')).toHaveValue(/drive: "arm"/)
  await expect(id('objects')).toContainText('grip torque')
  await page.locator('[data-family="Hands"]').click()
  for(const name of ['Back under shoulder','Behind the head','Under leg','Froggy cascade']){
    await id('example').selectOption(name)
    await id('time').fill('0')
    await capture(name.split(' ')[0])
  }
  await id('world').press('3')
  await capture('Froggy-side')
  await page.close()
})
