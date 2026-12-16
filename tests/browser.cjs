const launch = require('./launch.cjs')
const assert = require('node:assert/strict')
const url = require('node:url').pathToFileURL(
  process.cwd() + '/index.html',
).href
;(async () => {
  const browser = await launch()
  try {
    for (const width of [390, 1280, 320]) {
      const p = await browser.newPage({ viewport: { width, height: 880 } })
      const errors = []
      p.on('pageerror', (e) => {
        errors.push(e)
        console.log(e.message)
      })
      p.on('request', (r) => {
        if (!r.url().startsWith('file:')) errors.push(r.url())
      })
      await p.goto(url)
      if (process.env.YOMI_SHOTS)
        await p.screenshot({ fullPage: true, path: process.env.YOMI_SHOTS + '/home' + width + '.png' })
      const layout = await p.evaluate(() => ({
        heading: getComputedStyle($('h1')).fontSize,
        blue: getComputedStyle($('.level')).backgroundColor,
        row: [...document.querySelectorAll('.row [data-level]')].map((b) => b.offsetTop),
        readings: [...document.querySelectorAll('h1 rt')].map((rt) => rt.textContent),
      }))
      assert.equal(layout.heading, width <= 360 ? '26px' : '29px')
      assert.equal(layout.blue, 'rgb(229, 238, 246)')
      assert.equal(new Set(layout.row).size, 1)
      assert.deepEqual(layout.readings, ['きょう', 'はなし', 'で', 'あ'])
      const leaked = await p.evaluate(() => {
        state.recommended = 3
        home()
        const answers = new Set(material.stories.flatMap((story) =>
          story.scenes.flatMap((scene) =>
            [...scene.words, ...scene.spare].map((x) => reading(x.word)))))
        return [...document.querySelectorAll('.tag, .tag rt')]
          .map((el) => el.textContent).filter((t) => answers.has(t))
      })
      assert.deepEqual(leaked, [])
      if (process.env.YOMI_SHOTS)
        await p.screenshot({ fullPage: true, path: process.env.YOMI_SHOTS + '/level3-' + width + '.png' })
      await p.reload()
      await p.evaluate(() => {
        state.settings.ruby = 'tap'
        save()
        Math.random = () => 0.32
      })
      for (const level of [1, 2, 3, 3, 3, 3]) {
        await p.evaluate(
          (l) => document.querySelector('[data-level="' + l + '"]').click(),
          level,
        )
        if (level === 3)
          await p.evaluate(() =>
            document.querySelector('[data-book],#again').click(),
          )
        const before = await p.evaluate(() => state.collection.completed)
        const result = await p.evaluate(
          ({ width, level }) => {
            const overflow = [],
              kinds = new Set()
            function check() {
              // U-20: ignore intentional bare targets in word/part questions.
              const tree = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
              while (tree.nextNode()) {
                const node = tree.currentNode
                if (node.parentElement.closest('ruby')) continue
                if (/[《》]/.test(node.data)) throw Error('未変換 ' + node.data)
                if (!/\p{Script=Han}/u.test(node.data)) continue
                const step = run.steps[run.index]
                if (step?.key && node.parentElement.closest('#body p:not(.note)')) {
                  if ($('#body p:not(.note) rt')) throw Error('読みの先出し')
                  continue
                }
                if (step?.x.part && node.parentElement.matches('h2') &&
                    [plain(step.x.word), step.x.part.text].some((t) => node.data.includes('「' + t + '」'))) continue
                throw Error('ふりがななし ' + node.data)
              }
              if ($('#read') && run.scene) {
                const title = $('h2').cloneNode(true)
                title.querySelectorAll('rt').forEach((rt) => rt.remove())
                if ($('.current') && (!title.textContent.includes(plain(run.story.title)) ||
                    !title.textContent.includes((run.story.scenes.indexOf(run.scene) + 1) + '場面め ／ 全' + run.story.totalScenes + '場面')))
                  throw Error('場面表示')
              }
              if (document.documentElement.scrollWidth > innerWidth)
                overflow.push($('h2,h1').innerText)
            }
            // Advance the waiting periods deterministically in this walkthrough.
            const timers = []
            const original = window.setTimeout
            window.setTimeout = (f) => timers.push(f)
            try {
              for (let i = 0; i < 200; i++) {
                check()
                if (!$('section')) throw Error('missing card')
                if ($('.primary')?.textContent === 'ホームへ') {
                  $('.primary').click()
                  return {
                    overflow,
                    kinds: [...kinds],
                    valid: validState(state),
                    total: state.total,
                    completed: state.collection.completed,
                    tickets: state.tickets.held,
                    ticket: run.ticket,
                    correct: run.correct,
                  }
                }
                timers.splice(0).forEach((f) => f())
                if ($('#read')) {
                  if ($('[data-lookup]')) $('[data-lookup]').click()
                  $('#read').disabled = false
                  $('#read').click()
                  continue
                }
                if (!$('.choice,#hit')) {
                  $('.primary').click()
                  continue
                }
                const step = run.steps[run.index]
                kinds.add(step.type)
                // First two scenes, with a reload after completing scene one.
                if (step.key && width !== 320 && state.levelDone[3] < 2) {
                  const known = state.levelDone[3] === 1 &&
                    ['北風|きたかぜ', '旅人|たびびと'].includes(step.key)
                  const title = known ? 'この お話《はなし》では、どう 読《よ》む？' : 'なんて 読《よ》むかな？'
                  if ($('h2').innerHTML !== ruby(title)) throw Error('A-1 ' + step.key)
                }
                const q =
                  step.type === 'question'
                    ? storyQuestion(step)
                    : step.key
                      ? wordTask(step)
                      : step.x.next
                        ? sentenceTask(step)
                        : soundTask(step)
                const wrong = width === 320
                if ($('#hit')) {
                  for (let j = 0; j < (wrong ? 1 : q.answer); j++)
                    $('#hit').click()
                } else {
                  const choices = [...document.querySelectorAll('.choice')]
                  const norm = (x) => x.replace(/\s/g, '')
                  const target = norm(q.format ? q.format(q.answer) : q.answer)
                  const b = choices.find(
                    (b) => norm(b.lastChild.innerHTML) === target,
                  )
                  if (!wrong && !b)
                    throw Error(
                      'no answer ' +
                        target +
                        ' / ' +
                        choices.map((b) => b.innerHTML),
                    )
                  const pick = wrong ? choices.find((x) => x !== b) : b
                  pick.disabled = false
                  pick.click()
                }
                $('.primary').click()
              }
              throw Error('loop ' + document.body.innerText)
            } finally {
              window.setTimeout = original
            }
          },
          { width, level },
        )
        console.log(width, level, JSON.stringify(result))
        assert.equal(result.completed, before + 1)
        assert.ok(result.valid)
        if (width !== 320) assert.equal(result.correct, level === 3 ? 7 : 10)
        assert.equal(result.tickets, width === 320 ? 0 : Math.min(3, before + 1))
        assert.equal(result.ticket, width === 320 ? 'practice' : before < 3 ? 'earned' : 'limit')
        assert.deepEqual(result.overflow, [])
        await p.reload()
        assert.equal(
          await p.evaluate(() => state.collection.completed),
          before + 1,
        )
      }
      assert.deepEqual(errors, [])
      await p.close()
    }
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
