const launch = require('./launch.cjs')
const assert = require('node:assert/strict')
const url = require('node:url').pathToFileURL(process.cwd() + '/index.html').href

// U-21: use only keyboard events for navigation, answers and lookups.
async function keyboard(p) {
  const press = (key) => p.keyboard.press(key)
  async function tabTo(selector) {
    for (let i = 0; i < 16; i++) {
      if (await p.evaluate((s) => document.activeElement.matches(s), selector)) return
      await press('Tab')
    }
    throw Error('Tab: ' + selector)
  }
  for (const level of [1, 2, 3]) {
    await tabTo('[data-level="' + level + '"]')
    await press('Enter')
    if (level === 3) {
      await tabTo('[data-book]')
      await press('Enter')
    }
    let lookup = false
    for (let i = 0; i < 80; i++) {
      if (await p.locator('h1').count()) break
      if (await p.locator('#read').count()) {
        if (!lookup && await p.locator('[data-lookup]').count()) {
          await tabTo('[data-lookup]')
          await press('Enter')
          lookup = true
        }
        await p.waitForSelector('#read:enabled')
        await press('Space')
      } else if (await p.locator('#hit').count()) {
        await press('Space')
        await press('Backspace')
        const n = await p.evaluate(() => beats(run.steps[run.index].x.kana).length)
        for (let j = 0; j < n; j++) await press('Space')
        await press('Enter')
      } else {
        if (await p.locator('.choice').count()) {
          await p.waitForSelector('.choice:enabled')
          const index = await p.evaluate(() => {
            const step = run.steps[run.index]
            const q = step.key ? wordTask(step) : step.type === 'question'
              ? storyQuestion(step) : step.x.next ? sentenceTask(step) : soundTask(step)
            const answer = q.format ? q.format(q.answer) : q.answer
            return [...document.querySelectorAll('.choice')].findIndex(
              (b) => b.lastChild.innerHTML === answer)
          })
          assert.ok(index >= 0)
          await press(String(index + 1))
        }
        await press('Enter')
      }
    }
    assert.equal(await p.evaluate(() => state.levelDone[run.level]), 1)
    if (level === 3) assert.equal(await p.evaluate(() => state.collection.lookups), 1)
    await press('Enter')
    console.log('U-21 PASS LEVEL', level)
  }
}

;(async () => {
  const browser = await launch()
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 880 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(e))
    await p.goto(url)
    await questions(p)
    const isolated = await browser.newPage({ viewport: { width: 390, height: 844 } })
    isolated.on('pageerror', (e) => errors.push(e))
    await isolated.goto(url)
    await reviewContext(isolated)
    await isolated.close()
    await p.reload()
    await keyboard(p)
    await lookups(p)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})

async function questions(p) {
  await p.evaluate(() => {
    let seed = 423
    const rng = () => (seed = seed * 16807 % 2147483647) / 2147483647
    function check(q) {
      const counts = [0, 0, 0]
      for (let i = 0; i < 10000; i++) {
        const options = choicesFor(q, rng)
        if (options.filter((v) => v === q.answer).length !== 1) throw Error(q.title)
        counts[options.indexOf(q.answer)]++
      }
      if (!counts.every((v) => v > 3000 && v < 3700)) throw Error(q.title + counts)
    }
    for (const x of material.words) check(soundTask({ type: 'pick', x }))
    for (const x of material.splits) check(soundTask({ type: 'split', x }))
    for (const x of material.sentences)
      for (const type of ['whichBreak', 'nextChunk', 'chunkRead'])
        check(sentenceTask({ type, x }))
    for (const [kana, wrong, target] of [
      ['きっぷ', 'きつぷ', null], ['きっぷ', 'きぷ', 'っ'],
      ['こおり', 'こり', 'お'], ['きゅうり', 'きゅり', 'う'],
      ['きゅうり', 'きゆうり', 'きゅ'], ['ケーキ', 'ケキ', 'ー'],
    ]) {
      const x = material.words.find((w) => w.kana === kana)
      const second = soundTask({ type: 'pick', x }).help(wrong)[1]
      if (target ? !second.title.includes('「' + target + '」') : second.answer !== 3)
        throw Error('E-18 ' + wrong)
    }
    for (const story of material.stories) {
      for (const scene of story.scenes) {
        run = { story, scene }
        for (const x of scene.questions) {
          check(storyQuestion({ x }))
          const q = confirmation(scene, x.confirm)
          if (choicesFor(q).filter((v) => v === q.answer).length !== 1)
            throw Error('たしかめ')
        }
        for (const x of [...scene.words, ...scene.spare]) {
          const q = wordTask({ x, source: scene, type: 'wordPreview' })
          check(q)
          const [meaning, part] = q.help()
          check(meaning)
          if (!meaning.wrong.every((v) =>
            [...scene.words, ...scene.spare].some((w) => w.meaning === v)))
            throw Error('E-18 meaning')
          if (x.part) {
            check(part)
            if (part.answer !== x.part.yomi || ruby(part.title).includes('<rt>' + part.answer + '</rt>'))
              throw Error('E-18 part')
          } else if (part.answer !== beats(reading(x.word)).length)
            throw Error('E-18 beats')
          if (q.title !== 'なんて 読《よ》むかな？') throw Error('A-1')
        }
      }
    }
  })
  console.log('E-6 E-7 E-18 YR-08 PASS')
}

async function lookups(p) {
  for (const [mode, index] of [['tap', 1], ['tap', 2], ['always', 0]]) {
    const before = await p.evaluate(() => state.collection.lookups)
    await p.evaluate((mode) => {
      const words = ['走《はし》って', '行《い》き先《さき》'].map((word) => ({ word }))
      const scene = { id: 'test-scene', words, spare: [] }
      const story = { id: 'test-story', scenes: [scene], totalScenes: 4, title: 'テスト' }
      state.settings.ruby = mode
      run = { story, scene, level: 3, index: 5, looked: new Set(), dict: catalog([story], wordKey) }
      readStory({ x: ['走《はし》って／行《い》き先《さき》へ。山《やま》と山《やま》。'] })
    }, mode)
    assert.match(await p.textContent('.scene'), /1場面.*全.*4場面/)
    if (mode === 'always') {
      assert.equal(await p.locator('.guide, [data-lookup], .current rt[hidden]').count(), 0)
      assert.equal(await p.locator('.current rt:visible').count(), 5)
      assert.equal(await p.evaluate(() => run.looked.size), 0)
      assert.equal(await p.evaluate(() => state.collection.lookups), before)
      continue
    }
    const initial = await p.evaluate(() => state.words['行き先|いきさき']?.looked || 0)
    await p.locator('[data-lookup]').nth(index).click()
    assert.deepEqual(await p.locator('.current rt:visible').allTextContents(), ['い', 'さき'])
    assert.equal(await p.evaluate(() => state.words['行き先|いきさき'].looked), initial + 1)
    await p.locator('[data-lookup]').first().click()
    assert.equal(await p.evaluate(() => state.words['走って|はしって'].looked), initial + 1)
    await p.locator('[data-lookup]').first().click()
    assert.equal(await p.locator('.current rt:visible').count(), 5)
    assert.equal(await p.locator('.guide, [data-lookup]').count(), 0)
    assert.equal(await p.evaluate(() => state.collection.lookups), before + 3)
    assert.equal(await p.evaluate(() => state.words['山|やま']), undefined)
  }
  console.log('E-13 U-34 YR-04 YR-05 PASS')
}

// CR9-2/3: the first catalog entry belongs to a different story.
async function reviewContext(p) {
  await p.evaluate(() => {
    const first = { word: '旅人《たびびと》', phrase: '旅人が あるく',
      meaning: 'たびを する ひと', wrong: ['たびひと', 'りょじん'] }
    const local = { ...first, phrase: '旅人が ふねに のる', meaning: 'たびの とちゅうの ひと' }
    const scene = (id, spare) => ({
      id, spare, words: [{ meaning: 'みず', word: '水《みず》' }, { meaning: 'そら', word: '空《そら》' }],
    })
    const source = scene('test-first', [first])
    const current = scene('test-current', [])
    const later = scene('test-later', [local])
    const story = { id: 'test-book', scenes: [current, later] }
    const dict = catalog([{ id: 'test-other', scenes: [source] }, story], wordKey)
    const entry = dict.get(wordKey(first))
    if (entry.source !== source) throw Error('unexpected catalog order')
    run = { story, scene: current }
    const review = { ...entry, type: 'wordReview' }
    const q = wordTask(review)
    if (q.title !== 'なんて 読《よ》むかな？' || !q.body.includes(local.phrase) ||
        q.hints[0] !== local.meaning || q.help()[0].answer !== local.meaning)
      throw Error('CR9-2 shared word')
    completeScene(state, story, later, today())
    if (wordTask(review).title !== 'この お話《はなし》では、どう 読《よ》む？')
      throw Error('A-1 completed spare')
    run.story = { id: 'test-elsewhere', scenes: [current] }
    const other = wordTask(review)
    if (other.title !== 'べつの お話《はなし》の ふくしゅうだよ。どう 読《よ》む？' ||
        !other.body.includes(first.phrase) ||
        other.readingNote !== '『たびびと』と 読《よ》むよ。') throw Error('CR9-2 unrelated word')
  })
  // Exercise two actual wrong submissions with the support steps between them.
  for (const type of ['wordPreview', 'wordReview']) {
    await p.evaluate((type) => {
      const story = material.stories[0], scene = story.scenes[0]
      const x = scene.words.find((w) => w.part)
      if (type === 'wordReview') completeScene(state, story, scene, today())
      const step = { type, x, source: scene, key: wordKey(x) }
      run = { story, scene, steps: [step], index: 0, level: 3, correct: 0, graded: 0 }
      mainTask(step)
    }, type)
    const preview = type === 'wordPreview'
    const expectedTitle = preview ? 'なんて 読《よ》むかな？' : 'この お話《はなし》では、どう 読《よ》む？'
    const expectedLabel = preview
      ? 'これから 読《よ》む お話《はなし》に 出《で》てくる ことば'
      : 'ことばの 練習《れんしゅう》'
    assert.equal(await p.innerHTML('h2'), await p.evaluate((t) => ruby(t), expectedTitle))
    assert.equal(await p.innerHTML('#body .note'), await p.evaluate((t) => ruby(t), expectedLabel))
    assert.equal(await p.locator('#body p:not(.note) rt, .scene').count(), 0)
    assert.ok(!(await p.locator('main rt').allTextContents()).includes('きたかぜ'))
    if (process.env.YOMI_SHOTS)
      await p.screenshot({ fullPage: true, path: process.env.YOMI_SHOTS + '/' + type + '.png' })
    const [wrong, meaning, part, answer] = await p.evaluate(() => {
      const x = run.steps[0].x
      return [x.wrong[0], x.meaning, x.part.yomi, reading(x.word)]
    })
    const submit = async (value) => {
      await p.waitForSelector('.choice:enabled')
      await p.getByText(value, { exact: true }).click()
      await p.click('.primary')
    }
    await submit(wrong)
    assert.doesNotMatch(await p.textContent('.feedback'), /と 読/)
    await p.click('.primary')
    for (const value of [meaning, part]) {
      await submit(value)
      await p.click('.primary')
    }
    await submit(wrong)
    const note = await p.evaluate(() => {
      const copy = $('.feedback').cloneNode(true)
      copy.querySelectorAll('rt').forEach((rt) => rt.remove())
      return copy.textContent
    })
    const expected = preview
      ? '『' + answer + '』と 読むよ。この あと、お話に 出てくるよ。'
      : 'この お話では『' + answer + '』と 読むよ。'
    assert.ok(note.includes(expected), note)
    if (preview) assert.ok(!note.includes('この お話では'))
    if (process.env.YOMI_SHOTS)
      await p.screenshot({ fullPage: true, path: process.env.YOMI_SHOTS + '/' + type + '-note.png' })
  }
  console.log('A-1 A-2 A-3 CR9-2 CR9-3 PASS')
}
