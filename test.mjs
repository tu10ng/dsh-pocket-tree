import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
try {
  const page=await browser.newPage()
  page.setDefaultTimeout(3000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('http://localhost/**',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><meta charset=utf-8><aside></aside><main style="height:580px"></main><textarea id="chat"></textarea>`}))
  async function load(){
    await page.goto('http://localhost/')
    for(const path of ['node_modules/react/umd/react.development.js','node_modules/react-dom/umd/react-dom.development.js'])await page.addScriptTag({path})
    await page.evaluate(()=>{
      const panels=new Map(), h=React.createElement
      const mount=selector=>ReactDOM.createRoot(document.querySelector(selector))
      const main=mount('main')
      function register({name,key,id,label},C){
        if(name==='main')panels.set(key,C)
        else if(name==='sidebar.panellist')mount('aside').render(h('button',{onClick:()=>main.render(h(panels.get(id)))},h(C),label()))
        else throw Error(name)
      }
      window.__ModuleLoader__={load({factory}){factory(()=>React).apply({effect:f=>f(),slots:{inject:(_,f)=>f(),register}})}}
    })
    await page.addScriptTag({path:'client.js'})
    assert.equal(await page.locator('.pocket-tree').count(),0)
    await page.locator('aside').getByText('任务树').click()
    await page.locator('main .pocket-tree').waitFor()
  }
  await load()
  const rows=page.locator('.pt-row'), inputs=rows.locator('textarea')
  const values=()=>inputs.evaluateAll(xs=>xs.map(x=>x.value))
  await page.getByText('添加第一项').click()
  await page.keyboard.press('Backspace');assert.equal(await rows.count(),0)
  await page.keyboard.press('Enter');await page.keyboard.press('Enter')
  assert.equal(await page.locator('.pt-group textarea:focus').count(),1)
  await page.keyboard.insertText('项目 A');await inputs.first().press('Backspace')
  assert.deepEqual(await values(),['项目 A'])
  await page.keyboard.press('Shift+Enter');await page.keyboard.insertText('详情')
  await page.keyboard.press('Enter');await page.keyboard.press('Backspace')
  assert.ok(await inputs.first().evaluate(x=>x===document.activeElement&&x.selectionStart===x.value.length))
  await rows.first().hover();await page.getByTitle('添加子项').first().click()
  await page.keyboard.insertText('任务一');await page.keyboard.press('Alt+Enter');await page.keyboard.insertText('任务二')
  await page.keyboard.press('Control+Enter');await page.keyboard.insertText('项目 B')
  assert.deepEqual(await values(),['项目 A\n详情','任务一','任务二','项目 B'])
  assert.equal(await page.locator('.pt-group textarea').count(),2)
  await page.locator('#chat').press('Control+Enter');assert.equal(await rows.count(),4)
  await page.locator('.pt-dot').first().click();await page.locator('.pt-grip').first().click();await load()
  await rows.first().waitFor(); assert.equal(await rows.count(),2);assert.equal(await page.locator('.done').count(),1)
  await page.locator('.pt-grip').first().click()
  const drag=async(i,j)=>rows.nth(i).locator('.pt-grip').dragTo(rows.nth(j),{targetPosition:{x:75,y:14}})
  await drag(0,1);assert.equal(await rows.count(),4)
  await drag(3,1);assert.equal(await page.locator('.pt-group .pt-group textarea').inputValue(),'项目 B')
  page.once('dialog',d=>d.accept());await rows.nth(1).hover();await rows.nth(1).locator('.pt-remove').click()
  assert.deepEqual(await values(),['项目 A\n详情','任务二']);assert.deepEqual(errors,[])
  assert.ok((await page.locator('.pocket-tree').boundingBox()).width>=280)
  console.log('PASS: sidebar, entry, multiline, local shortcuts, persistence, fold, status, drag, cycle guard, subtree deletion')
}finally{await browser.close()}
