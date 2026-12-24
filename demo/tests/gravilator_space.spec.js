const {test,expect}=require('@playwright/test')
const {withConsoleGuard}=require('./helpers')
const route='/demo/gravilator/index.html'
const depth=`Gravilator.scene(duration: 2) do
  hand :N, at: [0, 1, 1]
  hand :F, at: [0, 1, -1]
  ball :A, hand: :N
  toss :A, from: :N, to: :F, at: 0, flight: 0.8
  toss :A, from: :F, to: :N, at: 1, flight: 0.8
end`

async function capture(page,name){
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize().width)
  if(process.env.GRAVILATOR_PREVIEWS)
    await page.screenshot({path:process.env.GRAVILATOR_PREVIEWS+'/'+name+'.png',fullPage:true})
}

// Measure the coloured mesh on the actual drawing surface at each endpoint.
async function area(page,tick){
  return page.evaluate(t=>{
    const time=document.getElementById('time'), world=document.getElementById('world')
    time.value=t
    time.dispatchEvent(new Event('input'))
    const sample=document.createElement('canvas')
    sample.width=world.width
    sample.height=world.height
    const ctx=sample.getContext('2d')
    ctx.drawImage(world,0,0)
    const pixels=ctx.getImageData(0,0,sample.width,sample.height).data
    let n=0
    for(let i=0;i<pixels.length;i+=4)
      if(pixels[i]>80&&pixels[i]>pixels[i+1]*1.35&&pixels[i]>pixels[i+2]*1.5)n++
    return n
  },tick)
}

test('receding ball shrinks on screen, orthographic projection keeps its size',async({page})=>{
  await page.goto(route)
  await page.locator('#code').fill(depth)
  const near=await area(page,0), far=await area(page,100)
  console.log('Coloured ball pixels', {near,far})
  expect(far).toBeGreaterThan(10)
  expect(near,'near '+near+' far '+far).toBeGreaterThan(1.6*far)
  await page.locator('#projection').click()
  expect(Math.abs(1-await area(page,0)/await area(page,100))).toBeLessThan(0.12)
})

test('orbit, edit, animate, export and retain the scene through language changes',async({page})=>{
  await page.setViewportSize({width:1440,height:960})
  const errors=await withConsoleGuard(page,async()=>{
    await page.goto(route)
    await page.locator('#example').selectOption('Depth pass')
    await page.locator('#sceneMode').click()
    await capture(page,'scene1440')
    await page.locator('#world').press('7')
    await expect(page.locator('#viewName')).toContainText('Top')
    await page.locator('#fit').click()
    await page.locator('#entity').selectOption({label:'Ball A'})
    await page.locator('#prop-radius').fill('0.12')
    await page.locator('#applyObject').click()
    await expect(page.locator('#code')).toHaveValue(/radius: 0.12/)
    await page.locator('#sceneUndo').click()
    await expect(page.locator('#code')).not.toHaveValue(/radius: 0.12/)
    await page.locator('#sceneRedo').click()
    await page.locator('#addKind').selectOption('mesh')
    await page.locator('#addObject').click()
    await page.locator('#time').fill('65')
    await page.locator('#insertKey').click()
    await page.locator('#prop-position-z').fill('-1')
    await page.locator('#applyObject').click()
    await expect(page.locator('#code')).toHaveValue(/key .*at: 0.65/)
    await page.locator('#saveView').click()
    await expect(page.locator('#code')).toHaveValue(/lens:/)
    const dl=page.waitForEvent('download')
    await page.locator('#export3d').click()
    expect((await dl).suggestedFilename()).toBe('gravilator.glb')
    await page.locator('#scoreMode').click()
    await page.locator('#view').click()
    await page.getByRole('menuitemradio',{name:'Elixir'}).click()
    const code=page.locator('#code')
    await expect(code).toHaveValue(/\|> key\(/)
    await expect(code).toHaveValue(/\|> tosses\(\[/)
    await page.locator('#sceneMode').click()
    await page.locator('#entity').selectOption({label:'Toss A · 0 s'})
    await page.locator('#prop-flight').fill('0.95')
    await page.locator('#applyObject').click()
    await page.locator('#saveView').click()
    await page.locator('#scoreMode').click()
    await expect(code).toHaveValue(/\{"A", from: "Near", to: "Far", at: 0, flight: 0.95\},/)
    await expect(code).not.toHaveValue(/Gravilator\./)
    await page.locator('#view').click()
    await page.getByRole('menuitemradio',{name:'Ruby'}).click()
    await expect(code).toHaveValue(/toss "A", from: "Near", to: "Far", at: 0, flight: 0.95/)
    await expect(page.locator('#error')).toBeHidden()
  })
  expect(errors).toEqual([])
})

test('scene controls work on touch without dragging',async({browser})=>{
  const page=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true})
  await page.goto(route)
  await page.locator('#sceneMode').tap()
  await page.locator('#entity').selectOption({label:'Hand L'})
  await page.locator('#prop-at-z').fill('-0.6')
  await page.locator('#applyObject').tap()
  await expect(page.locator('#code')).toHaveValue(/-0.6\]/)
  await page.locator('#right').tap()
  await page.locator('#zoomIn').tap()
  await capture(page,'scene375')
  await page.locator('#patchMode').tap()
  await expect(page.locator('#pattern')).toContainText('531')
  await page.locator('#sceneMode').tap()
  await expect(page.locator('#code')).toHaveValue(/-0.6\]/)
  await page.close()
})

test('keyframe timeline, object picking and axis manipulation share one score',async({page})=>{
  await page.goto(route)
  await page.locator('#example').selectOption('Depth pass')
  await page.locator('#sceneMode').click()
  await page.getByRole('button',{name:'Hoop key at 1.2 s'}).click()
  await expect(page.locator('#time')).toHaveValue('120')
  await expect(page.locator('#prop-rotation-y')).toHaveValue('-30')
  await page.locator('#scoreMode').click()
  await page.locator('#code').fill(`Gravilator.scene(duration: 1, yaw: 0, pitch: 0, distance: 2, target: [0,1,0]) do
  hand :R, at: [0,1,0]
  ball :A, hand: :R
end`)
  await page.locator('#world').click()
  await expect(page.locator('#entity option:checked')).toHaveText('Ball A')
  const box=await page.locator('#world').boundingBox()
  const x=box.x+box.width/2+60,y=box.y+box.height/2
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+30,y,{steps:4})
  await page.mouse.up()
  await expect(page.locator('#code')).toHaveValue(/offset: \[0\./)
  await page.locator('#sceneUndo').click()
  await page.locator('#transformMode').selectOption('scale')
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+30,y,{steps:4})
  await page.mouse.up()
  await expect(page.locator('#code')).toHaveValue(/scale: \[1\./)
})

test('fallback preserves depth and invalid drafts stay editable',async({page})=>{
  await page.addInitScript(()=>{
    const context=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type==='webgl2'?null:context.call(this,type,...args)
    }
  })
  const errors=await withConsoleGuard(page,async()=>{
    await page.goto(route)
    await page.locator('#code').fill(depth)
    expect(await area(page,0)).toBeGreaterThan(1.6*await area(page,100))
    await page.locator('#code').fill('Gravilator.scene(')
    await page.locator('#example').selectOption('Poi')
    await page.locator('#sceneMode').click()
    await page.locator('#example').selectOption('Cascade')
    await expect(page.locator('#code')).toBeVisible()
    await expect(page.locator('#code')).toHaveValue('Gravilator.scene(')
  })
  expect(errors).toEqual([])
})

test('new scene keeps the original draft and starts with a separately animated mesh',async({page})=>{
  await page.goto(route)
  const draft=await page.locator('#code').inputValue()
  await page.locator('#sceneMode').click()
  await page.locator('#newScene').click()
  await expect(page.locator('#sign')).toContainText('∅')
  await expect(page.locator('.analysis')).toBeHidden()
  await page.locator('#entity').selectOption({label:'Mesh Cube'})
  await page.locator('#prop-spin-y').fill('90')
  await page.locator('#applyObject').click()
  await expect(page.locator('#code')).toHaveValue(/spin: \[0,90,0\]/)
  await page.locator('#example').selectOption('Cascade')
  await expect(page.locator('#code')).toHaveValue(draft)
  await expect(page.locator('.analysis')).toBeVisible()
})

for(const fallback of [false,true]) test('spot cone changes actual surface colour '+(fallback?'in software':'in WebGL'),async({page})=>{
  if(fallback) await page.addInitScript(()=>{
    const context=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type==='webgl2'?null:context.call(this,type,...args)
    }
  })
  await page.goto(route)
  const score=`Gravilator.scene(duration: 1, power: 0, ambient: 0, yaw: 0, pitch: 0) do
  mesh :Pearl, radius: 0.3, color: "ffffff"
  light :Red, type: :spot, color: "ff0000", position: [0, 0, 1], direction: [0, 0, -1], cone: 20
end`
  await page.locator('#code').fill(score)
  await expect(page.locator('#error')).toBeHidden()
  expect(await area(page,0)).toBeGreaterThan(500)
  await page.locator('#code').fill(score.replace('[0, 0, -1]','[1, 0, 0]'))
  expect(await area(page,0)).toBe(0)
})

test('touch lighting controls add, validate, undo and remove a light',async({browser})=>{
  const page=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true})
  await page.goto(route)
  await page.locator('#sceneMode').tap()
  await page.locator('#addKind').selectOption('light')
  await page.locator('#addObject').tap()
  await page.locator('#prop-type').selectOption('spot')
  await page.locator('#prop-cone').fill('100')
  await page.locator('#applyObject').tap()
  await expect(page.locator('#sceneError')).toBeVisible()
  await expect(page.locator('#prop-cone')).toHaveValue('100')
  await page.locator('#prop-cone').fill('35')
  await page.locator('#prop-intensity').fill('2.5')
  await page.locator('#applyObject').tap()
  await expect(page.locator('#code')).toHaveValue(/light "light1".*cone: 35/)
  await capture(page,'lights375')
  await page.locator('#sceneUndo').tap()
  await expect(page.locator('#prop-type')).toHaveValue('point')
  await page.locator('#sceneRedo').tap()
  await expect(page.locator('#prop-intensity')).toHaveValue('2.5')
  await page.locator('#removeObject').tap()
  await expect(page.locator('#code')).not.toHaveValue(/light1/)
  await page.close()
})

test('lighting previews leave the score intact until applied and can be discarded',async({page})=>{
  await page.setViewportSize({width:1440,height:1000})
  await page.goto(route)
  await page.locator('#example').selectOption('Depth pass')
  await page.locator('#sceneMode').click()
  await page.getByRole('button',{name:'Ice',exact:true}).click()
  const original=await page.locator('#code').inputValue()
  await capture(page,'lights1440')
  await page.locator('#prop-color').fill('#ff0000')
  const red=await area(page,30)
  await page.locator('#prop-intensity').fill('0')
  expect(await area(page,30)).toBeLessThan(red)
  await expect(page.locator('#code')).toHaveValue(original)
  await expect(page.locator('#export3d')).toBeDisabled()
  await page.getByRole('button',{name:'Discard preview'}).click()
  await expect(page.locator('#prop-intensity')).toHaveValue('2')
  await expect(page.locator('#export3d')).toBeEnabled()
})

test('poi force guide distinguishes slack and loaded samples',async({page})=>{
  await page.goto(route)
  await page.locator('#example').selectOption('Inverted drop')
  await page.getByLabel('Forces',{exact:true}).check()
  await page.locator('#time').fill('25')
  await expect(page.locator('#forceLegend')).toContainText('Weight')
  await expect(page.locator('#forceLegend')).not.toContainText('Tension')
  await page.locator('#time').fill('60')
  await expect(page.locator('#forceLegend')).toContainText('Tension')
  await page.locator('#example').selectOption('Cascade')
  await expect(page.locator('#forceLegend')).toBeHidden()
})

test('a newly applied point light can be moved by its viewport handle',async({page})=>{
  await page.setViewportSize({width:1400,height:1000})
  await page.goto(route)
  await page.locator('#code').fill(`Gravilator.scene(duration: 1, yaw: 0, pitch: 0, distance: 3, target: [0,0,0]) do
  mesh :Pearl, radius: 0.3
  light :Lamp, type: :point, position: [0,0,1]
end`)
  await page.locator('#sceneMode').click()
  await page.getByRole('button',{name:'Lamp',exact:true}).click()
  await page.locator('#prop-intensity').fill('0.5')
  await page.locator('#applyObject').click()
  const box=await page.locator('#world').boundingBox()
  const x=box.x+box.width/2+60,y=box.y+box.height/2
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+30,y,{steps:5})
  await page.mouse.up()
  expect(Number(await page.locator('#prop-position-x').inputValue())).toBeGreaterThan(0.05)
  await page.locator('#sceneUndo').click()
  await expect(page.locator('#prop-position-x')).toHaveValue('0')
  await expect(page.locator('#prop-intensity')).toHaveValue('0.5')
})
