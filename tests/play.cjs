const assert = require('node:assert/strict')
const launch = require('./launch.cjs')
const url = require('node:url').pathToFileURL(process.cwd() + '/index.html').href
const snapshot = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('yomi-training:v1')))
async function shot(p, name) {
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  assert.doesNotMatch(await p.textContent('main'), /undefined|《|》/)
  if (process.env.YOMI_SHOTS)
    await p.screenshot({
      path: process.env.YOMI_SHOTS + '/' + name + p.viewportSize().width + '.png',
      fullPage: true,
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
    story.scenes.forEach((s, i) => {
      s.id = 'test-kitakaze-' + (i + 1)
    })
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
  assert.deepEqual(saved.game.runner.unlocked, [1, 2, 3])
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
  await p.waitForSelector('canvas')
  await p.tap('#wave')
  assert.match(await p.textContent('#waveText'), /ためて/)
  await p.waitForTimeout(540)
  await shot(p, 'sail')
  await p.click('#pauseGame')
  assert.match(await p.textContent('#go'), /つづける/)
  await p.click('#go')
  for (const press of [
    () => p.click('.jump'),
    () => p.tap('.jump'),
    () => p.keyboard.press('Space'),
  ]) {
    await press()
    await p.waitForTimeout(190)
    assert.ok(await p.isVisible('canvas'))
    await p.waitForTimeout(890)
  }
  await p.evaluate(() => {
    today = () => '2099-01-01'
  })
  await p.click('#stopGame')
  assert.match(await p.textContent('h1'), /ここまで/)
  const result = await snapshot(p)
  assert.equal(result.game.runner.stages[1].plays, 1)
  assert.deepEqual(result.tickets, {
    ...used.tickets,
    playedToday: 0,
    earnedToday: 0,
    day: '2099-01-01',
  })
  assert.deepEqual(result.collection, used.collection)
  assert.deepEqual(result.stories, used.stories)
  await p.click('#go')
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
    commitStep({ type: 'beat', x: {} })
    finish()
  })
  assert.ok(await p.isDisabled('#play'))
  assert.match(await p.textContent('.ticket-note'), /3まい/)
  await p.evaluate(() => {
    state.tickets.day = '2025-12-01'
    refreshTickets()
    if ($('#play').disabled || !$('#listen') || state.tickets.held !== 5)
      throw Error('day rollover')
    run = { level: 2, index: 9, graded: 9, correct: 2, recovered: 0 }
    commitStep({ type: 'beat', x: {} })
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
  await p.evaluate(() => {
    state.tickets.playedToday = 3
  })
  await p.click('#startGame')
  assert.match(await p.textContent('[role=alert]'), /3かい/)
  await p.evaluate(() => {
    state.tickets.playedToday = 0
    state.listened.bonusPending = true
    save()
    playground()
    Storage.prototype.setItem = () => {
      throw Error('quota')
    }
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
    state.game.runner.unlocked = [1, 3]
    state.listened.bonusPending = true
    home()
  })
  await p.click('#play')
  await p.click('[data-stage="3"]')
  await p.click('#startGame')
  await p.waitForSelector('canvas')
  await p.waitForTimeout(1100)
  await shot(p, 'field')
  const size = await p.locator('canvas').boundingBox()
  assert.ok(size.width <= p.viewportSize().width && size.width >= 290)
  await p.click('#stopGame')
  const result = await snapshot(p)
  assert.ok(result.game.runner.stages[3].best > 0)
  assert.equal(result.game.runner.stages[3].players, undefined)
  assert.equal(result.tickets.held, 0)
  assert.equal(result.listened.bonusPending, false)
}

async function timing(p) {
  await p.goto(url)
  const timings = await p.evaluate(() => {
    let now, frame
    window.requestAnimationFrame = (fn) => {
      frame = fn
      return 1
    }
    window.cancelAnimationFrame = () => {
      frame = null
    }
    performance.now = () => now
    Math.random = () => 0.9
    // 実描画は controls と field で確認。ここでは仮想時計と入力だけを変える。
    const noop = () => {}
    const ctx = new Proxy(
      { createLinearGradient: () => ({ addColorStop: noop }) },
      { get: (obj, k) => obj[k] || noop },
    )
    HTMLCanvasElement.prototype.getContext = () => ctx
    function advance(hz, actions, duration) {
      actions.sort((a, b) => a[0] - b[0])
      const start = now
      for (let i = 1; frame && i <= duration * hz; i++) {
        while (actions.length && actions[0][0] <= i / hz) {
          const [time, code] = actions.shift()
          now = start + time * 1000
          window.dispatchEvent(new KeyboardEvent('keydown', { code }))
        }
        now = start + (i * 1000) / hz
        frame?.(now)
      }
    }
    function jumps(actions, t, high) {
      if (high) actions.push([t - 0.755, 'Space'])
      actions.push([t - 0.415, 'Space'])
    }
    function play(stage, hz, wave, app = false) {
      now = 0
      const rounds = [],
        results = [],
        actions = []
      const box = $('main')
      if (app) {
        state.tickets.held = 2
        state.listened.bonusPending = true
        playground()
        $('[data-player="1"]').click()
        $('[data-stage="1"]').click()
        $('#startGame').click()
      } else {
        YomiGames.runner.start(
          box,
          { stage, bonus: true, reducedMotion: true, onCourseEnd: (r) => rounds.push(r) },
          (r) => results.push(r),
        )
      }
      function pack(s, start, interval) {
        Array.from(s).forEach((type, i) => {
          if (type !== 'p') jumps(actions, start + i * interval, type === 'a')
        })
      }
      pack('cpaccpap', 2.8, 1.74)
      for (const [j, s] of ['capcacpacp', 'apcapccaca'].entries()) {
        const order =
          stage === 2 ? [...s].reverse().join('') : stage === 3 ? s.slice(3) + s.slice(0, 3) : s
        pack(order, 17.3 + j * 15.6, j ? 1.48 : 1.54)
      }
      if (wave) for (const t of [10.72, 21.15, 32, 43.86]) actions.push([t - 1.27, 'KeyX'])
      advance(hz, actions, 48)
      const end = now,
        title = $('h1').textContent
      if (wave && !$('#alt').hidden) {
        $('#go').click()
        // 固定乱数での船長の6回分。低いスミの連続は1回で越える。
        let base = 0
        for (const [delay, pattern] of [
          [3.11, [[0], [1.52]]],
          [2.07, [[1.24], [2.58, true]]],
          [
            2.88,
            [
              [0, true],
              [2.5, false, true],
              [3.88, true],
            ],
          ],
          [1.84, [[0, true], [1.46, false, true], [2.84]]],
          [2.72, [[0], [2.244, true], [3.704]]],
          [
            1.68,
            [
              [1.122, false, true],
              [3.594, true],
            ],
          ],
        ]) {
          base += delay
          for (const [dt, high, pair] of pattern)
            jumps(actions, base + dt + (pair ? 0.135 : 0), high)
          base = Math.ceil((base + pattern.at(-1)[0] + 0.63) * 120) / 120
        }
        advance(hz, actions, 60)
      }
      return { end, title, rounds, results, boss: $('h1').textContent }
    }
    const data = [1, 2, 3].map((stage) => ({
      slow: play(stage, 30, true),
      fast: play(stage, 120, true),
      crash: play(stage, 30, false),
    }))
    play(1, 30, true, true)
    return data
  })
  for (const { slow, fast, crash } of timings) {
    console.log('48s 30/120 Hz', slow.rounds[0].points, slow.boss, crash.end)
    assert.deepEqual(slow, fast)
    assert.equal(slow.end, 48000)
    assert.equal(slow.rounds.length, 1)
    const r = slow.rounds[0]
    assert.equal(r.stars, 154)
    assert.equal(r.combo, 154)
    assert.equal(r.gates, 4)
    assert.equal(r.points, (308 + r.defeated) * 100 + 500)
    assert.match(slow.title, /パーフェクト/)
    assert.equal(slow.results.length, 1)
    assert.equal(slow.results[0].bossWon, true)
    assert.equal(crash.end, 32000)
    assert.equal(crash.results[0].cleared, false)
    assert.equal(crash.rounds[0].gates, 0)
  }
  await p.reload()
  const saved = await snapshot(p)
  assert.equal(saved.tickets.totalUsed, 1)
  const stage = saved.game.runner.stages[1]
  assert.equal(stage.plays, 1)
  const record = stage.players[1]
  assert.deepEqual(record.top, record.last)
  assert.equal(record.top.combo, 154)
  assert.equal(stage.players[0], null)
  await p.click('#play')
  await p.click('[data-player="1"]')
  assert.match(await p.textContent('[data-stage="1"]'), /ベスト .* pt/)
  await p.click('[data-player="2"]')
  assert.match(await p.textContent('[data-stage="1"]'), /きろくなし/)
}
;(async () => {
  const browser = await launch()
  try {
    const errors = []
    for (const [width, check] of [
      [390, controls],
      [320, limits],
      [320, field],
      [1280, field],
      [1280, timing],
    ]) {
      const p = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: true })
      p.on('pageerror', (e) => {
        errors.push(e.message)
        console.log(e.message)
      })
      p.on('request', (r) => {
        if (!r.url().startsWith('file:')) errors.push(r.url())
      })
      p.setDefaultTimeout(5000)
      await check(p)
      await p.close()
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
