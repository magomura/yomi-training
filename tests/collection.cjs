const assert = require('node:assert/strict')
const launch = require('./launch.cjs')
const url = require('node:url').pathToFileURL(process.cwd() + '/index.html').href

async function check(p, width) {
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('request', (req) => { if (!req.url().startsWith('file:')) errors.push(req.url()) })
  p.setDefaultTimeout(4000)
  const shot = async (name) => {
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
    assert.doesNotMatch(await p.textContent('main'), /undefined|《|》/)
    if (process.env.YOMI_SHOTS)
      await p.screenshot({ path: process.env.YOMI_SHOTS + '/' + name + width + '.png', fullPage: true })
  }
  const snapshot = () => p.evaluate(() => JSON.parse(localStorage.getItem('yomi-training:v1')))
  await p.goto(url)
  await p.click('#album')
  assert.equal(await p.locator('.tile:disabled').count(), 17)
  await p.click('[data-filter="4"]')
  assert.equal(await p.locator('[data-shelf]').count(), 0)

  // Only this isolated page sees the test book. No fixture in the generated materials.
  await p.evaluate(() => {
    const book = structuredClone(material.stories[0])
    book.id = 'test-book'
    book.scenes.forEach((sc, i) => { sc.id = 'test-scene-' + i })
    book.scenes[0].closing = 'つぎの お話《はなし》も たのしみだね。'
    material.stories.splice(0, 1, book)
    const rest = book.scenes.splice(1)
    completeScene(state, book, book.scenes[0], today())
    chooseStory()
    window.remainingScenes = rest
  })
  assert.match(await p.textContent('main'), /全.*3場面.*じゅんびちゅう/s)
  await p.click('#back')
  await p.click('#album')
  assert.equal(await p.locator('[data-shelf]').count(), 0)
  await p.evaluate(() => {
    const story = material.stories[0]
    story.scenes.push(...window.remainingScenes)
    run = { level: 3, story, scene: story.scenes[0], correct: 7, graded: 7, recovered: 0, index: 10 }
    finish()
  })
  assert.match(await p.textContent('.feedback'), /たのしみ/)
  await p.click('#continue')
  assert.deepEqual(await p.evaluate(() => [run.scene.id, run.index, run.steps.length]),
    ['test-scene-1', 0, 10])
  await p.evaluate(() => {
    completeScene(state, run.story, run.scene, today())
    run.scene = run.story.scenes[2]
    run.index = 9
    run.graded = run.correct = 6
    state.collection.completed = 4
    Math.random = () => 0.05
    commitStep({ type: 'question', x: {} })
    finish()
  })
  assert.equal(await p.locator('#continue').count(), 0)
  assert.match(await p.textContent('.finds'), /これまでの ぶんも/)
  assert.match(await p.textContent('.finds'), /ならんだよ/)
  const before = await snapshot()
  await shot('summary')
  await p.evaluate(() => finish())
  assert.deepEqual(await snapshot(), before)
  await p.click('#album')
  assert.equal(await p.locator('[data-shelf]').count(), 1)
  await p.click('[data-filter="1"]')
  assert.equal(await p.locator('.tile:enabled').count(), 4)
  await p.click('[data-item="place-0"]')
  assert.match(await p.textContent('main'), /三日月/)
  await p.click('#back')
  await p.click('[data-filter="2"]')
  assert.equal(await p.locator('.tile:enabled').count(), 1)
  await p.click('[data-filter="3"]')
  assert.equal(await p.locator('.tile:enabled').count(), 1)
  await p.click('[data-filter="4"]')
  await p.tap('[data-shelf]')
  assert.equal(await p.locator('article section').count(), 3)
  await p.locator('article [data-lookup]').first().tap()
  assert.ok(await p.locator('article rt:visible').count() > 0)
  await p.click('#back')
  assert.deepEqual(await snapshot(), before)
  await p.click('[data-shelf]')
  await p.click('#done')
  const expected = structuredClone(before)
  expected.stories['test-book'].readThrough++
  assert.deepEqual(await snapshot(), expected)
  assert.equal(await p.locator('.ribbon').count(), 1)

  // Reload a P5 save: book visible before the first P6 settlement.
  await p.evaluate(() => {
    const book = material.stories[0]
    state.stories[book.id] = { scenes: {}, finishedDate: '2026-12-01', readThrough: 0 }
    for (const sc of book.scenes)
      state.stories[book.id].scenes[sc.id] = { first: '2026-12-01', last: '2026-12-01', times: 1 }
    state.collection.owned = []
    state.collection.lastAwards = []
    save()
  })
  await p.reload()
  await p.evaluate(() => {
    const book = material.stories[0]
    book.id = 'test-book'
    book.scenes.forEach((sc, i) => { sc.id = 'test-scene-' + i })
  })
  await p.click('#album')
  assert.equal(await p.locator('[data-shelf]').count(), 1)
  assert.ok(await p.isDisabled('[data-item="book1"]'))
  await p.evaluate(() => {
    state.collection.completed = 14
    state.collection.owned = [...milestones.slice(0, 7).map((_, i) => 'place-' + i),
      ...discoveries, 'lookup', 'reread', 'book1', 'three', 'days']
    home()
  })
  await shot('journey')
  await p.evaluate(() => {
    state.collection.completed = 18
    state.collection.owned.push('place-7')
    home()
    if (!$('.voyage h2').textContent.includes('島')) throw Error('last place')
    state.collection.completed++
    home()
    if (!$('.voyage h2').textContent.includes('船出')) throw Error('return to port')
    state.collection.completed = 14
    state.collection.owned.pop()
    home()
  })
  await p.click('#album')
  await shot('album')
  await p.click('[data-filter="1"]')
  await shot('places')
  await p.click('[data-filter="4"]')
  await p.click('[data-shelf]')
  await shot('book')
  assert.deepEqual(errors, [])
  console.log('PASS C-6 C-7 S-5 S-11 U-13 U-35', width)
}

;(async () => {
  const browser = await launch()
  try {
    for (const width of [390, 320, 1280]) {
      const p = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: true })
      await check(p, width)
      await p.close()
    }
  } finally {
    await browser.close()
  }
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
