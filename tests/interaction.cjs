const launch = require('./launch.cjs')
const assert = require('node:assert/strict')
const url = require('node:url').pathToFileURL(
  process.cwd() + '/index.html',
).href
;(async () => {
  const browser = await launch()
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    })
    p.setDefaultTimeout(3500)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('dialog', (d) => d.accept())
    await p.goto(url)
    await p.click('summary')
    await p.selectOption('select', 'always')
    await p.reload()
    assert.equal(await p.evaluate(() => state.settings.ruby), 'always')
    await p.evaluate(() => {
      state.settings.ruby = 'tap'
      begin(1, [{ type: 'beat', x: material.words[0] }])
    })
    await p.keyboard.down('Space')
    await p.keyboard.down('Space')
    await p.keyboard.up('Space')
    assert.equal(await p.textContent('#dots'), '● 1')
    await p.keyboard.press('Backspace')
    assert.equal(await p.textContent('#dots'), '○')
    await p.focus('#help')
    await p.keyboard.press('Enter')
    assert.deepEqual(await p.locator('#help rt').allTextContents(), ['ず', 'み'])
    await p.reload()
    assert.equal(await p.evaluate(() => state.collection.pendingLevel), null)
    await p.evaluate(() => begin(1, [{ type: 'pick', x: material.words[0] }]))
    await p.keyboard.press('1')
    assert.ok(await p.isDisabled('.primary'))
    await p.waitForTimeout(850)
    await p.keyboard.press('1')
    assert.ok(await p.isEnabled('.primary'))
    await p.tap('#exit')
    assert.match(await p.textContent('main'), /チケットは、10ステップ/)
    assert.equal(await p.locator('#listen, .finds, .voyage, #play').count(), 0)
    await p.tap('.primary')
    await p.tap('[data-level="3"]')
    await p.tap('[data-book]')
    assert.deepEqual(await p.locator('h2 rt').allTextContents(), ['よ'])
    assert.equal(await p.locator('#body p:not(.note) rt').count(), 0)
    assert.match(await p.textContent('h2'), /なんて 読/)
    assert.ok(await p.isVisible('.primary rt'))
    if (process.env.YOMI_SHOTS)
      await p.screenshot({ fullPage: true, path: process.env.YOMI_SHOTS + '/word.png' })
    await p.evaluate(() => {
      run.index = 5
      nextStep()
    })
    assert.ok(await p.isDisabled('#read'))
    assert.ok(await p.isVisible('.guide'))
    assert.match(await p.textContent('.scene'), /1場面.*全.*3場面/)
    await p.locator('[data-lookup]').first().tap()
    assert.equal(await p.evaluate(() => state.collection.lookups), 1)
    if (process.env.YOMI_SHOTS)
      await p.screenshot({ fullPage: true, path: process.env.YOMI_SHOTS + '/read.png' })
    await p.evaluate(() => {
      run.index = 9
      nextStep()
    })
    for (let i = 0; i < 2; i++) {
      await p.waitForTimeout(1550)
      const wrong = await p.evaluate(() =>
        [...document.querySelectorAll('.choice')].findIndex(
          (b) =>
            b.lastChild.innerHTML !==
            ruby(run.steps[9].x.choices[run.steps[9].x.answer]),
        ),
      )
      await p.keyboard.press(String(wrong + 1))
      await p.keyboard.press('Enter')
      await p.click('.primary')
      if (!i)
        while (await p.locator('#read').count())
          await p.click('#read', { timeout: 9500 })
    }
    assert.match(await p.textContent('h2'), /たしかめ/)
    assert.equal(await p.evaluate(() => state.collection.completed), 0)
    assert.equal(await p.evaluate(() => state.tickets.held), 0)
    await p.tap('#exit')
    await p.reload()
    assert.deepEqual(
      await p.evaluate(() => [
        state.total,
        state.collection.completed,
        state.collection.pendingLevel,
        state.collection.lookups,
        state.tickets.totalEarned,
      ]),
      [0, 0, null, 1, 0],
    )
    assert.deepEqual(errors, [])
    console.log(
      'PASS keyboard, delays, hints, settings, lookup, confirmation exit',
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
