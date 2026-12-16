const assert = require('node:assert/strict')
const launch = require('./launch.cjs')
const url = require('node:url').pathToFileURL(process.cwd() + '/index.html').href
const snapshot = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('yomi-training:v1')))
async function shot(p, name) {
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  assert.doesNotMatch(await p.textContent('main'), /undefined|《|》/)
  if (process.env.YOMI_SHOTS) await p.screenshot({
    path: process.env.YOMI_SHOTS + '/' + name + p.viewportSize().width + '.png', fullPage: true,
  })
}

async function controls(p) {
  await p.goto(url)
  assert.ok(await p.isDisabled('#play'))
  await p.evaluate(() => {
    const original = Storage.prototype.setItem
    window.writes = 0
    Storage.prototype.setItem = function (...args) {
      window.writes++
      return original.apply(this, args)
    }
    const story = structuredClone(material.stories[0])
    story.id = 'test-kitakaze'
    story.scenes.forEach((s,i) => { s.id = 'test-kitakaze-' + (i+1) })
    const scene = story.scenes[0]
    for (const sc of story.scenes) completeScene(state, story, sc, today())
    state.collection.completed = 5
    state.listened.total = 4
    const steps = storyPlan(scene, true, [], wordKey)
    run = { level: 3, index: 8, story, scene, steps, graded: 5, correct: 5, recovered: 0 }
    commitStep(steps[8])
    steps[9].misses = 2
    confirmText(steps[9])
    window.writes = 0
  })
  const before = await snapshot(p)
  assert.equal(before.tickets.held, 0)
  assert.deepEqual(before.game.runner.unlocked, [1])
  const answer = await p.evaluate(() => {
    const c = confirmation(run.scene, run.steps[9].x.confirm)
    return c.ordered.indexOf(c.answer)
  })
  await p.locator('.choice').nth(answer).click()
  await p.evaluate(() => {
    const b = $('.primary')
    b.click()
    b.click()
    $('.primary').click()
    finish()
  })
  assert.equal(await p.evaluate(() => window.writes), 1)
  const saved = await snapshot(p)
  assert.equal(saved.tickets.held, 1)
  assert.equal(saved.collection.completed, 6)
  assert.equal(saved.collection.dailyDraws, 1)
  assert.deepEqual(saved.game.runner.unlocked, [1,2,3])
  assert.match(await p.textContent('.ticket-note'), /1まい/)
  assert.match(await p.textContent('main'), /ステージ 2.*ステージ 3/s)
  await shot(p, 'reward')
  await p.tap('#listen')
  await p.focus('#listen')
  await p.keyboard.down('Space')
  await p.keyboard.press('Tab')
  await p.keyboard.up('Space')
  await p.locator('#listen').hover()
  await p.mouse.down()
  await p.mouse.move(0, 0)
  await p.mouse.up()
  await p.waitForTimeout(2050)
  assert.deepEqual(await snapshot(p), saved)
  await p.focus('#listen')
  await p.keyboard.down('Space')
  await p.keyboard.down('Space')
  await p.waitForTimeout(1750)
  assert.deepEqual(await snapshot(p), saved)
  await p.waitForTimeout(350)
  await p.keyboard.up('Space')
  assert.ok(await p.isDisabled('#listen'))
  const listened = await snapshot(p)
  assert.equal(listened.listened.total, 5)
  assert.ok(listened.listened.bonusPending)
  assert.ok(listened.collection.owned.includes('listen'))
  await p.tap('#play')
  await shot(p, 'playground')
  await p.tap('[data-stage="1"]')
  await p.click('#cancelGame')
  assert.deepEqual(await snapshot(p), listened)
  await p.tap('[data-stage="1"]')
  await p.evaluate(() => {
    state.tickets.held = 2
    window.writes = 0
    const b = $('#startGame')
    b.click()
    b.click()
    b.onclick()
  })
  assert.equal(await p.evaluate(() => window.writes), 1)
  const used = await snapshot(p)
  assert.deepEqual(used.tickets, { ...listened.tickets, held: 1, playedToday: 1, totalUsed: 1 })
  assert.equal(used.listened.bonusPending, false)
  await p.waitForSelector('.chest')
  assert.equal(await p.locator('.chest').count(), 1)
  await p.waitForTimeout(540)
  await shot(p, 'sail')
  for (const press of [() => p.click('.jump'), () => p.tap('.jump'), () => p.keyboard.press('Space')]) {
    await press()
    await p.waitForTimeout(190)
    assert.notEqual(await p.getAttribute('.boat','transform'), 'translate(124 320)')
    await p.waitForTimeout(890)
  }
  await p.evaluate(() => { today = () => '2099-01-01' })
  await p.click('#stopGame')
  assert.match(await p.textContent('h1'), /ここまで/)
  const result = await snapshot(p)
  assert.equal(result.game.runner.stages[1].plays, 1)
  assert.deepEqual(result.tickets, { ...used.tickets, playedToday: 0, earnedToday: 0, day: '2099-01-01' })
  assert.deepEqual(result.collection, used.collection)
  assert.deepEqual(result.stories, used.stories)
  await p.click('.primary')
  await p.click('#play')
  await p.click('[data-stage="2"]')
  await p.click('#startGame')
  await shot(p, 'sunset')
  await p.reload()
  assert.equal((await snapshot(p)).tickets.held, 0)
  assert.ok(await p.isDisabled('#play'))
  console.log('PASS E-21 S-5 S-8 S-9 C-3 C-5 C-6 C-7 U-8..12')
}

async function limits(p) {
  await p.goto(url)
  await p.evaluate(() => {
    state.tickets.held = 5
    state.tickets.playedToday = state.tickets.earnedToday = 3
    state.tickets.day = today()
    run = { level: 1, index: 9, graded: 9, correct: 9, recovered: 0 }
    commitStep({type: 'beat', x: {}})
    finish()
  })
  assert.ok(await p.isDisabled('#play'))
  assert.match(await p.textContent('.ticket-note'), /3まい/)
  await p.evaluate(() => {
    state.tickets.day = '2025-12-01'
    refreshTickets()
    if ($('#play').disabled || !$('#listen') || state.tickets.held !== 5) throw Error('day rollover')
    run = { level: 2, index: 9, graded: 9, correct: 2, recovered: 0 }
    commitStep({type: 'beat', x: {}})
    finish()
  })
  assert.match(await p.textContent('.ticket-note'), /おやすみ.*ステップ/s)
  await p.locator('#listen').hover()
  await p.mouse.down()
  await p.waitForTimeout(2100)
  await p.mouse.up()
  assert.equal((await snapshot(p)).listened.total, 1)
  await p.click('#play')
  assert.equal(await p.locator('.stage:disabled').count(), 2)
  await p.click('[data-stage="1"]')
  await p.evaluate(() => { state.tickets.playedToday = 3 })
  await p.click('#startGame')
  assert.match(await p.textContent('[role=alert]'), /3かい/)
  await p.evaluate(() => {
    state.tickets.playedToday = 0
    state.listened.bonusPending = true
    save()
    playground()
    Storage.prototype.setItem = () => { throw Error('quota') }
  })
  const before = await snapshot(p)
  await p.click('[data-stage="1"]')
  await p.click('#startGame')
  assert.match(await p.textContent('[role=alert]'), /ひらけません/)
  assert.equal(await p.locator('#runner').count(), 0)
  assert.deepEqual(await p.evaluate(() => state), before)
  assert.deepEqual(await snapshot(p), before)
  await p.click('#back')
  await p.click('[data-level="1"]')
  assert.ok(await p.isVisible('#exit'))
  console.log('PASS E-22 S-10 U-10 U-32')
}

async function field(p) {
  await p.goto(url)
  await p.evaluate(() => {
    state.tickets.held = 1
    state.game.runner.unlocked = [1,3]
    state.listened.bonusPending = true
    home()
  })
  await p.click('#play')
  await p.click('[data-stage="3"]')
  await p.click('#startGame')
  await p.waitForSelector('.chest')
  await p.waitForTimeout(1100)
  await shot(p, 'field')
  const size = await p.locator('.jump svg').boundingBox()
  assert.ok(size.width <= p.viewportSize().width && size.width >= 290)
  await p.click('#stopGame')
  const result = await snapshot(p)
  assert.equal(result.game.runner.stages[3].best, 1)
  assert.equal(result.tickets.held, 0)
  assert.equal(result.listened.bonusPending, false)
}

async function timing(p) {
  await p.goto(url)
  const timings = await p.evaluate(() => {
    let now, draw
    window.requestAnimationFrame = (callback) => { draw = callback; return 1 }
    window.cancelAnimationFrame = () => { draw = null }
    performance.now = () => now
    function heightAfterPress(length) {
      now = 0
      const game = YomiGames.runner
      game.start($('main'), { stage: 1 }, () => {})
      const key = (type) => $('.jump').dispatchEvent(new KeyboardEvent(type, { bubbles: true, code: 'Space' }))
      key('keydown')
      now = length
      key('keyup')
      now = 500
      draw(now)
      const y = $('.boat').transform.baseVal.getItem(0).matrix.f
      game.stop()
      return 320 - y
    }
    if (heightAfterPress(450) <= heightAfterPress(50)) throw Error('jump height')
    function play(stage, hz, jump) {
      const duration = [0,120,135,150][stage]
      now = 0
      const results = [], points = []
      const box = $('main')
      const game = YomiGames.runner
      game.start(box, { stage, reducedMotion: true, bonus: true }, (r) => results.push(r))
      let next = 7000, i = 0
      for (let f = 1; f <= duration * hz && draw; f++) {
        now = f * 1000 / hz
        if (jump && now === next - 500)
          $('.jump').dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, code: 'Space' }))
        if (jump && now === next) {
          $('.jump').dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, code: 'Space' }))
          next += (7 - stage) * 1000 + [0,1200,400,2000,0,700][i++ % 6]
        }
        draw(now)
        if (!draw || f % hz === 0 || now === 6800)
          points.push([$('.boat').getAttribute('transform'), $('.score').textContent,
            $('.hearts').textContent, $('.star')?.getAttribute('transform'), $('progress').value])
      }
      if ($('.clouds').hasAttribute('transform') || $('.ripples').hasAttribute('transform'))
        throw Error('reduced motion')
      if (box.getAnimations({ subtree: true }).length || $('.jump svg').hasAttribute('transform') ||
          box.querySelector('animate, animateTransform, audio')) throw Error('K-5')
      game.stop()
      return { now, results, points }
    }
    return [1,2,3].map((stage) => ({
      slow: play(stage, 30, true), fast: play(stage, 120, true), crash: play(stage, 30, false),
    }))
  })
  for (const [i, {slow,fast,crash}] of timings.entries()) {
    assert.deepEqual(slow, fast)
    assert.equal(slow.now, [120000,135000,150000][i])
    assert.equal(slow.results.length, 1)
    assert.ok(slow.results[0].cleared)
    assert.equal(crash.results.length, 1)
    assert.equal(crash.results[0].cleared, false)
    assert.equal(crash.points.at(-1)[2], '♡♡♡')
    assert.equal(crash.points[4][1], '★ 6')
    console.log('PASS U-25 30/120 Hz', slow.now, slow.results)
  }
}

;(async () => {
  const browser = await launch()
  try {
    const errors = []
    for (const [width, check] of [[390, controls], [320, limits], [320, field], [1280, field], [1280, timing]]) {
      const p = await browser.newPage({viewport: {width, height: 844}, hasTouch: true})
      p.on('pageerror', (e) => { errors.push(e.message); console.log(e.message) })
      p.on('request', (r) => { if (!r.url().startsWith('file:')) errors.push(r.url()) })
      p.setDefaultTimeout(5000)
      await check(p)
      await p.close()
    }
    assert.deepEqual(errors, [])
  } finally { await browser.close() }
})().catch((e) => { console.error(e); process.exitCode = 1 })
