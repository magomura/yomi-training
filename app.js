'use strict'
const $ = (s) => document.querySelector(s)
const { state, save } = recordStore(
  () => window.localStorage,
  (msg) => {
    $('aside').hidden = false
    $('aside').innerHTML = ruby(msg)
  },
)
const levels = ['', '音《おと》の かたまり', 'ことばの かたまり', 'ものがたりを 読《よ》もう']
const available = 3
function show(html) {
  // 操作文の《読み》だけを展開。出題語は plain、本文は annotated で別に処理する。
  $('main').innerHTML = ruby(html)
  const title = $('main h1,main h2')
  if (title) {
    title.tabIndex = -1
    title.focus({ preventScroll: true })
  }
  window.scrollTo(0, 0)
}
function bar(n) {
  return (
    '<div class="track"><div style="width:' +
    Math.min(n * 10, 100) +
    '%"></div></div>'
  )
}
function home() {
  const l = state.recommended,
    n = Math.min(10, state.days[today()] || 0)
  const tags = [
    [],
    ['きっぷ', 'きゅうり', 'ケーキ'],
    ['大《おお》きな', '船《ふね》が', '出《で》ました。'],
    ['ことば', 'おはなし', 'たしかめ'],
  ]
  show(`<div class="hero">
  <svg viewBox="0 0 180 144" aria-hidden="true">
    <defs><clipPath id="sea"><circle cx="100" cy="72" r="70"/></clipPath></defs>
    <g clip-path="url(#sea)">
      <path fill="#d9ecf4" d="M24 0h152v144H24z"/>
      <circle cx="130" cy="41" r="19" fill="#f7c664"/>
      <path fill="white" d="M97 54q5-12 16-7q11-19 24 0q11-4 16 7z"/>
      <path fill="#85b7b6" d="M28 88Q62 42 101 85Q141 74 173 62v50H28z"/>
      <path fill="#559abb" d="M24 92q39-9 75 0t76-2v60H24"/>
      <path fill="#34789e" d="M25 111q30-9 64 0t90-4v45H25"/>
      <path fill="#24608f" d="M53 98h63l-12 12H64z"/>
      <path fill="#fffdf1" d="M86 38V94H49z"/>
      <path fill="#e58f53" d="M90 51v43h25zM86 38V25L69 31z"/>
      <path stroke="#d6f3fa" stroke-width="3" stroke-linecap="round" d="M55 114h26m26 5h16m-42 9h17m34-24h15"/>
    </g>
    <path fill="none" stroke="#24608f" stroke-width="2.6" stroke-linecap="round" d="M23 36q8-2 12 5q2-8 10-9m1 20q5 0 8 4q2-6 7-6"/>
  </svg>
  <p class="eyebrow">すこしずつ、読《よ》めるを ふやそう</p>
  <h1>今日《きょう》は、どんな<br>お話《はなし》に 出《で》会《あ》えるかな。</h1>
  <p class="lead">｜1回《いっかい》10ステップ。じぶんのペースで。<br>読《よ》めない字《じ》は、止《と》まって たしかめよう。</p></div>
  <section><span class="level">LEVEL ${l}</span>
  <h2>${levels[l]}</h2>
  <p>${['', '手《て》を たたくように、音《おと》を かぞえよう。', 'ことばの まとまりで 読《よ》んでみよう。', 'ことばを たしかめて、お話《はなし》を 読《よ》もう。'][l]}</p>
  ${tags[l].map((t) => '<span class="tag">' + t + '</span>').join('')}
  <button class="primary" data-level="${l}">LEVEL ${l}の 10ステップ はじめる →</button>
  <div class="row">${[1, 2, 3]
    .filter((i) => i !== l)
    .map(
      (i) =>
        `<button data-level="${i}">LEVEL ${i}<br><span style="font-size:13px">${levels[i]}</span></button>`,
    )
    .join('')}</div></section>
  ${journey.homeCard()}
  <section>${playLink()}</section>
  <section><div class="row"><strong>今日《きょう》のミッション</strong><b>${n} / 10ステップ</b></div>${bar(n)}</section>
  <details><summary>おうちの方《かた》へ</summary><p>学習《がくしゅう》日数《にっすう》 ${state.studyDays}日《にち》 ・ 合計《ごうけい》 ${state.total}ステップ<br>記録《きろく》はこのブラウザに保存《ほぞん》されます。</p>
  <label>物語《ものがたり》のふりがな <select><option value="tap">おしてだす</option><option value="always">いつもだす</option></select></label></details>`)
  $('#album').onclick = () => journey.album()
  $('#play').onclick = () => playground()
  $('select').value = state.settings.ruby
  $('select').onchange = (e) => {
    state.settings.ruby = e.target.value
    save()
  }
  for (const b of document.querySelectorAll('[data-level]')) {
    const level = Number(b.dataset.level)
    b.disabled = level > available
    b.onclick = () => start(level)
  }
}
home()

let run
function start(level) {
  if (level === 3) return chooseStory()
  begin(level, (level === 2 ? sentencePlan : soundsPlan)(state, material))
}
function begin(level, steps, extra = {}) {
  run = {
    level,
    steps,
    index: 0,
    correct: 0,
    graded: 0,
    recovered: 0,
    ...extra,
  }
  state.collection.pendingLevel = level
  save()
  nextStep()
}
function frame(body, shown = run.index) {
  show(`<div class="row"><b>LEVEL ${run.level}</b><strong>${Math.min(10, shown + 1)} / 10</strong><button id="exit" class="text-button">ここでおわる</button></div>
  ${bar(run.index)}<section>${body}</section>`)
  $('#exit').onclick = () => {
    if (!confirm('ここまでに する？')) return
    state.collection.pendingLevel = null
    state.collection.streaks[run.level] = 0
    save()
    show(`<section><h1>ここまで、おつかれさま。</h1>
      <p>${run.index} ステップ できたよ。</p>
      <p>チケットは、10ステップを さいごまで やると もらえるよ。</p>
      <button class="primary">ホームへ</button></section>`)
    $('.primary').onclick = home
  }
}
function finish() {
  const closing = run.scene?.closing
  const next = closing && run.story.scenes[run.story.scenes.indexOf(run.scene) + 1]
  show(`<section><p class="eyebrow">☆ TODAY’S MISSION ・ LEVEL ${run.level}</p>
  <h1>10ステップ、取《と》り組《く》めたね！</h1><p>はじめに できたのは ${run.graded}問《もん》の うち ${run.correct}問《もん》。</p>
  ${run.recovered ? '<p>もういちど 考《かんが》えて、' + run.recovered + '問《もん》 できたよ。</p>' : ''}
  ${run.looked?.size ? '<p>ことばを しらべた 回数《かいすう》　' + run.looked.size + '回《かい》</p>' : ''}
  ${run.graded > run.correct + run.recovered ? '<p>こたえを 見《み》て すすんだのは ' + (run.graded - run.correct - run.recovered) + '問《もん》。</p>' : ''}
  ${journey.summary()}
  ${(run.opened || []).map((n) => '<p class="level">ステージ ' + n + ' が ひらいたよ！</p>').join(' ')}
  <p class="ticket-note">${ticketMessage()}</p>
  <button id="listen" ${run.listened ? 'disabled' : ''}>${run.listened
    ? 'きいたよ！ つぎの あそびに たからばこが でるよ。'
    : 'おうちの人《ひと》が 聞《き》いたら、<br>ここを 長《なが》おし<br><span>2びょう おしてね</span>'}</button>
  ${closing ? '<p class="feedback">' + closing + '</p>' : ''}
  ${next ? '<button id="continue">つづきを 読《よ》む →</button>' : ''}
  ${run.scene ? '<p>お話《はなし》 してみよう。<br>' + ruby(run.story.talk) + '</p>' : ''}
  <div>${playLink(true)}</div>
  <button class="primary">ホームへ</button></section>`)
  $('#play').onclick = () => playground()
  if (!run.listened) listenButton($('#listen'))
  if (next) $('#continue').onclick = () => playScene(run.story, next, false, run.dict)
  $('#album').onclick = () => journey.album()
  $('.primary').onclick = home
}
function commitStep(step) {
  if (settle(state, run, step, today())) save()
}
function nextStep() {
  if (run.index === 10) return finish()
  const step = run.steps[run.index]
  if (step.type === 'readBlock') return readStory(step)
  if (step.type === 'chunkRead')
    return readChunks(step.x.text, () => mainTask(step))
  mainTask(step)
}
const big = (t) => '<p class="expression">' + t + '</p>'
const boxes = (word, index = -1, dots = false) =>
  beats(word)
    .map(
      (b, i) =>
        `<span class="box ${i === index ? 'active' : ''}">${dots ? '●<br>' : ''}${b}</span>`,
    )
    .join('')
const dots = (w) =>
  beats(w)
    .map((b) => (/[っッ]/.test(b) ? '◌' : '●'))
    .join('')
function soundTask({ type, x }) {
  if (type === 'split') {
    const parts = x.words.map(
      (id) => material.words.find((w) => w.id === id).kana,
    )
    return {
      title: '3つの ことばに 分《わ》けよう',
      body: big(parts.join('')),
      answer: parts.join(' ／ '),
      wrong: x.wrong.map((a) => a.join(' ／ ')),
      hints: [
        '知《し》っている ことばを 1つ さがそう。',
        '<mark>' + parts[0] + '</mark>' + parts.slice(1).join(''),
      ],
      help: () => [
        {
          title: 'さいしょの ことばは どれ？',
          body: big(parts.join('')),
          answer: parts[0],
          wrong: x.firstWrong,
        },
      ],
    }
  }
  const w = x.kana,
    n = beats(w).length
  const explain = x.tags
    .map(
      (t) =>
        ({
          sokuon: '小《ちい》さい「っ」は、「つ」と 言《い》わないで、1つぶん まつよ。',
          youon: '小《ちい》さい「ゃ・ゅ・ょ」は、前《まえ》の 字《じ》と くっついて 1つ。',
          chouon: 'のばす 音《おと》も、1つぶん。',
        })[t],
    )
    .join('<br>')
  const tap = {
    title: '声《こえ》に 出《だ》して たたこう',
    body: boxes(w),
    answer: n,
    guide: w,
    explain,
  }
  if (type === 'beat')
    return {
      title: '音《おと》の 数《かず》だけ たたこう',
      body: big(w),
      answer: n,
      explain,
      hints: [explain, boxes(w), boxes(w, -1, true)],
      help: () => [{ title: '箱《はこ》は いくつ？', body: boxes(w), answer: n }, tap],
    }
  return {
    title: 'どの 書《か》き方《かた》かな？',
    body: '<p>' + (x.emoji || '') + ' ' + x.clue + '</p>',
    answer: w,
    wrong: x.wrong.map((a) => a.text),
    explain: boxes(w) + '<br>' + explain,
    hints: [
      '声《こえ》に 出《だ》して、ゆっくり 言《い》って みよう。',
      dots(w),
      '箱《はこ》ごとに 読《よ》もう。',
    ],
    help: (choice) => {
      const { focus, target } = x.wrong.find((a) => a.text === choice),
        unit = beats(w)[target]
      const body = boxes(w, target)
      if (beats(choice).length !== n)
        return [
          {
            title: '●が ' + n + 'つなのは どっち？',
            answer: w,
            wrong: [choice],
            format: (t) => t + '　' + dots(t),
          },
          {
            title:
              (focus === 'chouon' ? '「' + w + '」の、のばす ' : '') +
              '「' +
              unit +
              '」は、●いくつ？',
            body,
            answer: '1',
            wrong: ['0', '2'],
          },
        ]
      return [
        {
          title: {
            sokuon: '「つ」と 言《い》わないで、1つぶん まつのは どっち？',
            youon: '「' + unit + '」と 1つの 音《おと》で 読《よ》むのは どっち？',
            chouon: '「' + w + '」と 同《おな》じ 書《か》き方《かた》は どっち？',
          }[focus],
          answer: w,
          wrong: [choice],
          format: (t) => boxes(t, target),
        },
        { ...tap, body, guide: null },
      ]
    },
  }
}
function mainTask(step) {
  const task =
    step.type === 'question'
      ? storyQuestion(step)
      : step.key
        ? wordTask(step)
        : step.x.next
          ? sentenceTask(step)
          : soundTask(step)
  ask(
    task,
    (choice) => {
      const ok = choice === task.answer
      if (!ok && !step.misses) {
        step.misses = 1
        if (step.type === 'pick')
          step.focus = step.x.wrong.find((w) => w.text === choice).focus
        message('ひとつずつ、たしかめよう', 'ゆっくりで だいじょうぶ。', () =>
          assist(task.help(choice), () => mainTask(step)),
        )
        $('.primary').textContent = 'たしかめる'
        return
      }
      if (!ok) step.misses = 2
      if (!ok && step.type === 'question')
        return message('いっしょに 考《かんが》えよう', solution(task), () =>
          confirmText(step),
        )
      commitStep(step)
      message(
        ok ? '○ せいかい！' : 'いっしょに 考《かんが》えよう',
        solution(task, !ok),
        nextStep,
        true,
      )
    },
    step.misses ? 'もういちど やってみよう' : '',
  )
}
function solution(q, missed = false) {
  return (
    '<strong>' +
    (q.format ? q.format(q.answer) : q.answer) +
    (typeof q.answer === 'number' ? ' つ' : '') +
    '</strong><div>' +
    (missed && q.readingNote ? q.readingNote + '<br>' : '') +
    (q.explain || '') +
    '</div>'
  )
}
function assist(tasks, back, i = 0, attempt = 0) {
  if (i === tasks.length) return back()
  const q = tasks[i],
    forward = () => assist(tasks, back, i + 1)
  if (q.read) return q.read(forward)
  ask(
    q,
    (answer) => {
      const ok = answer === q.answer
      if (!ok && !attempt) return assist(tasks, back, i, 1)
      message(
        ok ? 'そう、そのとおり！' : 'いっしょに 考《かんが》えよう',
        solution(q),
        forward,
      )
    },
    (attempt ? 'もういちど 考《かんが》えてみよう' : 'ひとつずつ、たしかめよう') +
      '　' +
      (i + 1) +
      ' / ' +
      tasks.length,
  )
}
function message(title, body, go, settled = false) {
  frame(
    '<h2>' +
      title +
      '</h2><div class="feedback">' +
      body +
      '</div><button class="primary">次《つぎ》へ →</button>',
    run.index - Number(settled),
  )
  if (run.index === 10) $('#exit').remove()
  $('.primary').onclick = go
}
function waitFor(ms, buttons) {
  const note = $('#wait')
  if (!ms) return
  note.innerHTML = ruby('少《すこ》しまってね …')
  buttons.forEach((b) => (b.disabled = true))
  setTimeout(() => {
    note.textContent = ''
    buttons.forEach((b) => (b.disabled = false))
  }, ms)
}
function choicesFor(q, rng = Math.random) {
  return q.ordered || shuffle([q.answer, ...q.wrong], rng)
}
function ask(q, submit, label = '') {
  const tap = typeof q.answer === 'number'
  const opts = tap ? [] : choicesFor(q)
  let chosen = tap ? 0 : null,
    h = 0
  frame(`<p class="eyebrow">${label}</p><h2>${q.title}</h2><div id="body">${q.body || ''}</div>
  <div id="wait" role="status" class="note"></div>
  ${
    tap
      ? '<div id="dots" aria-live="polite">○</div><div class="row"><button id="hit">● たたく</button><button id="undo">1つ けす</button></div>'
      : opts
          .map(
            (t, i) =>
              `<button class="choice" aria-pressed="false"><small>${i + 1}</small><span>${q.format ? q.format(t) : t}</span></button>`,
          )
          .join('')
  }
  <button class="primary" disabled>${tap ? 'できた' : '答《こた》える'}</button>
  <div id="hint" aria-live="polite"></div>${q.hints ? '<button class="text-button" id="help">ヒントを見《み》る</button>' : ''}`)
  if (q.setup) q.setup()
  const send = $('.primary'),
    buttons = [...document.querySelectorAll('.choice')]
  if (tap) {
    const update = (n) => {
      chosen = Math.min(8, Math.max(0, n))
      send.disabled = !chosen
      $('#dots').textContent = chosen ? '●'.repeat(chosen) + ' ' + chosen : '○'
      if (q.guide) $('#body').innerHTML = boxes(q.guide, chosen)
    }
    $('#hit').onclick = () => update(chosen + 1)
    $('#undo').onclick = () => update(chosen - 1)
    update(0)
  } else {
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          buttons.forEach((el) =>
            el.setAttribute('aria-pressed', String(el === b)),
          )
          chosen = opts[i]
          send.disabled = false
        }),
    )
    waitFor(q.delay || 800, buttons)
  }
  send.onclick = () => {
    send.disabled = true
    submit(chosen)
  }
  if (q.hints)
    $('#help').onclick = () => {
      const hint = q.hints[h++]
      $('#hint').innerHTML = ruby(typeof hint === 'function' ? hint() : hint)
      if (h === 3 && q.hints.length === 3)
        buttons.forEach((b, i) => (b.lastChild.innerHTML = boxes(opts[i])))
      $('#help').innerHTML = ruby(h === 1 ? '図《ず》を見《み》る' : '考《かんが》え方《かた》を見《み》る')
      if (h === q.hints.length) $('#help').remove()
    }
}
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.target.matches('select')) return
  if (!['Enter', ' ', 'Backspace', '1', '2', '3'].includes(e.key)) return
  if (e.repeat) {
    e.preventDefault()
    return
  }
  if (['Enter', ' '].includes(e.key) && e.target.closest('button,summary'))
    return
  const b =
    e.key === 'Enter'
      ? $('.primary')
      : e.key === ' '
        ? $('#hit,#read')
        : e.key === 'Backspace'
          ? $('#undo')
          : document.querySelectorAll('.choice')[+e.key - 1]
  if (b) {
    e.preventDefault()
    b.click()
  }
})

function ruby(s) {
  return s.replace(
    rubyPattern,
    (_, a, b, c, d) => '<ruby>' + (a || c) + '<rt>' + (b || d) + '</rt></ruby>',
  )
}
function chunks(s, stage = 0, at = -1, render = ruby) {
  if (stage === 2) return render(s.replaceAll('／', ''))
  return s
    .split('／')
    .map(
      (p, i) =>
        `<span class="chunk stage${stage} ${i === at ? 'active' : ''}">${render(p)}</span>`,
    )
    .join('')
}
function readPage(title, html, button, ms, next, guide = '') {
  frame(
    `<h2>${title}</h2>${guide}<div class="passage">${html}</div><div class="note" id="wait" role="status"></div><button class="primary" id="read">${button}</button>`,
  )
  const b = $('#read')
  waitFor(ms, [b])
  b.onclick = () => {
    b.disabled = true
    next()
  }
}
const sentenceDelay = (s) => Math.min(8000, size(s) * 120)
function readChunks(s, next, i = 0) {
  const parts = s.split('／'),
    stage = state.breakStage,
    last = stage === 2 || i === parts.length - 1
  readPage(
    '声《こえ》に 出《だ》して 読《よ》もう',
    chunks(s, stage, i),
    last ? '読《よ》めた' : 'つぎの かたまり',
    stage === 2 ? sentenceDelay(s) : Math.max(300, size(parts[i]) * 100),
    last ? next : () => readChunks(s, next, i + 1),
  )
}
function fromQuestion(q) {
  return {
    title: ruby(q.q),
    answer: q.choices[q.answer],
    wrong: q.choices.filter((_, i) => i !== q.answer),
    format: ruby,
  }
}
function sentenceTask({ type, x }) {
  const { text, next: n } = x,
    parts = text.split('／')
  if (type === 'whichBreak')
    return {
      title: '読《よ》みやすい 区切《くぎ》りは どれ？',
      answer: text,
      wrong: x.wrongBreaks,
      format: (s) => chunks(s),
      hints: [
        '声《こえ》に 出《だ》して 読《よ》もう。ことばの とちゅうで 切《き》れて いないかな。',
        ruby(parts[x.cue]) + ' で ひとかたまり。',
      ],
      help: () => [
        {
          title: 'さいしょの かたまりは どれ？',
          body:
            '「が」「を」「に」などは、前《まえ》の ことばと いっしょだよ。<p class="passage">' +
            chunks(text, 2) +
            '</p>',
          answer: parts[0],
          wrong: x.firstWrong,
          format: ruby,
        },
      ],
    }
  if (type === 'nextChunk')
    return {
      title: 'つぎに つづくのは？',
      body:
        '<p class="passage">' +
        chunks(parts.slice(0, n.at).join('／')) +
        ' □</p>',
      answer: parts[n.at],
      wrong: n.wrong,
      format: ruby,
      explain: chunks(text),
      hints: [
        '前《まえ》の かたまりを もういちど 読《よ》もう。',
        () => {
          for (const b of document.querySelectorAll('.choice'))
            if (b.lastChild.innerHTML === ruby(n.wrong[0]))
              b.classList.add('fade')
          return 'のこりの 2つを くらべてみよう。'
        },
      ],
      help: () => [
        {
          ...fromQuestion(n.support),
          body: chunks(parts.slice(0, n.at).join('／')),
        },
      ],
    }
  return {
    ...fromQuestion(x.question),
    explain: chunks(text),
    hints: [chunks(text, state.breakStage)],
    help: () => [
      {
        read: (go) =>
          readPage(
            'もういちど 読《よ》もう',
            chunks(text, state.breakStage),
            'わかった',
            sentenceDelay(text),
            go,
          ),
      },
    ],
  }
}

function sceneLabel(story, scene) {
  return `${story.scenes.indexOf(scene) + 1}場面《ばめん》め ／ 全《ぜん》${story.totalScenes}場面《ばめん》`
}
function chooseStory() {
  const stories = material.stories.filter((x) => !x.retired)
  const dict = catalog(stories, wordKey),
    due = dueWords(state, dict, today())
  const review = reviewScene(state, stories, due, wordKey)
  const entries = stories
    .map((story) => {
      const record = state.stories[story.id]
      const last =
        Object.values(record?.scenes || {})
          .map((x) => x.last)
          .sort()
          .at(-1) || ''
      return {
        story,
        scene: nextScene(state, story),
        last,
        finished: record?.finishedDate,
      }
    })
    .filter((e) => e.scene || e.story.totalScenes > e.story.scenes.length)
    .sort((a, b) => b.last.localeCompare(a.last))
  const visible = entries.filter((e, i) => i < 3 || e.last)
  show(
    '<h1>お話《はなし》を えらぼう</h1>' +
      visible
        .map(
          ({ story, scene, last, finished }, i) =>
            `<section><h2>${ruby(story.title)}</h2>${finished && scene ? 'つづきが ふえたよ' : ''}
    <p class="note">${ruby(story.credit)}</p>
    ${
      scene
        ? `<p>${sceneLabel(story, scene)}</p>
    <p>${ruby(scene.recap || story.talk)}</p>
    <button class="primary" data-book="${i}">${last ? 'つづきを 読《よ》む' : 'はじめる'} →</button>`
        : `<p>全《ぜん》${story.totalScenes}場面《ばめん》</p>つづきは じゅんびちゅう`
    }</section>`,
        )
        .join('') +
      (review
        ? '<section><h2>もういちど 練習《れんしゅう》</h2><button id="again">読《よ》んだ 場面《ばめん》で 練習《れんしゅう》する →</button></section>'
        : '') +
      '<button id="back" class="text-button">ホームへ</button>',
  )
  $('#back').onclick = home
  for (const b of document.querySelectorAll('[data-book]'))
    b.onclick = () => {
      const { story, scene } = visible[b.dataset.book]
      playScene(story, scene, false, dict)
    }
  if (review) $('#again').onclick = () => playScene(review.story, review.scene, true, dict)
}
function playScene(story, scene, again, dict) {
  const due = dueWords(state, dict, today())
  begin(3, storyPlan(scene, again, due, wordKey), {
    story, scene, dict, looked: new Set(),
  })
}
function wordTask({ x, source, type }) {
  // 全作品の辞書は掲載順。復習の用例と補助問題は今の作品を優先する。
  const local = type === 'wordReview'
    ? catalog([run.story], wordKey).get(wordKey(x))
    : null
  const context = wordContext(state, run.story, wordKey(x), wordKey)
  if (local) {
    x = local.x
    source = local.source
  }
  const y = reading(x.word),
    p = x.part
  return {
    title: {
      read: 'この お話《はなし》では、どう 読《よ》む？',
      upcoming: 'なんて 読《よ》むかな？',
      other: 'べつの お話《はなし》の ふくしゅうだよ。どう 読《よ》む？',
    }[context],
    body:
      '<p class="note">' +
      (type === 'wordPreview'
        ? 'これから 読《よ》む お話《はなし》に 出《で》てくる ことば'
        : 'ことばの 練習《れんしゅう》') +
      '</p>' +
      big(plain(x.word)) +
      '<p>' +
      x.phrase +
      '</p>',
    answer: y,
    wrong: x.wrong,
    hints: [x.meaning, dots(y), 'はじめの 音《おと》は「' + beats(y)[0] + '」'],
    readingNote: {
      read: `この お話《はなし》では『${y}』と 読《よ》むよ。`,
      upcoming: `『${y}』と 読《よ》むよ。この あと、お話《はなし》に 出《で》てくるよ。`,
      other: `『${y}』と 読《よ》むよ。`,
    }[context],
    explain: ruby(x.word) + '　' + x.meaning,
    help: () => [
      {
        title: 'どういう いみ？',
        body: big(x.phrase),
        answer: x.meaning,
        wrong: shuffle(
          [...source.words, ...source.spare].filter(
            (w) => w.meaning !== x.meaning,
          ),
        )
          .slice(0, 2)
          .map((w) => w.meaning),
      },
      p
        ? {
            title:
              '「' +
              plain(x.word) +
              '」の 中《なか》では、「' +
              p.text +
              '」を どう 読《よ》む？',
            answer: p.yomi,
            wrong: p.wrong,
          }
        : {
            title: '声《こえ》に 出《だ》して たたこう',
            body: big(ruby(x.word)),
            answer: beats(y).length,
            explain: boxes(y),
          },
    ],
  }
}
function annotated(line, current, reader = run, stage = state.breakStage) {
  const refs = []
  let offset = 0
  const html = chunks(line, stage, -1, (part) => {
    const start = offset
    offset += part.length
    return part.replace(rubyPattern, (raw, a, b, c, d, i) => {
      const w = wordAt(line, start + i, raw.length, reader.dict)
      const key = w ? wordKey(w) : wordKey({ word: raw })
      const id = refs.push({ w, key }) - 1
      const shown = state.settings.ruby === 'always' || reader.looked.has(key)
      const content =
        '<ruby>' +
        (a || c) +
        '<rt' +
        (shown ? '' : ' hidden') +
        '>' +
        (b || d) +
        '</rt></ruby>'
      return current && !shown
        ? '<button data-lookup="' + id + '">' + content + '</button>'
        : content
    })
  })
  return { html, refs }
}
function readStory(step, i = 0) {
  const lines = step.x,
    last = i === lines.length - 1
  const draw = () => {
    const parts = lines.map((l, j) => annotated(l, j === i))
    const output = parts
      .map(
        (p, j) =>
          '<p class="' +
          (j === i ? 'current' : 'other') +
          '">' +
          p.html +
          '</p>',
      )
      .join('')
    const refs = parts[i].refs
    const canLookUp = state.settings.ruby === 'tap' &&
      refs.some(({ key }) => !run.looked.has(key))
    return { output, refs, canLookUp }
  }
  const view = draw()
  readPage(
    ruby(run.story.title) +
      '<span class="scene">' + sceneLabel(run.story, run.scene) + '</span>',
    view.output + '<div id="notice" class="note" role="status"></div>',
    last ? '読《よ》めた' : 'つぎの 文《ぶん》へ',
    sentenceDelay(lines[i]),
    () => {
      if (last) {
        commitStep(step)
        nextStep()
      } else readStory(step, i + 1)
    },
    view.canLookUp
      ? '<p class="guide">読《よ》めない 字《じ》は、おして たしかめよう</p>'
      : '',
  )
  $('.passage').onclick = (e) => {
    const b = e.target.closest('[data-lookup]')
    if (!b) return
    const { key, w } = view.refs[b.dataset.lookup]
    if (run.looked.has(key)) return
    run.looked.add(key)
    state.collection.lookups++
    if (w) changeWord(state, key, 'lookup', today())
    save()
    const updated = draw()
    view.refs = updated.refs
    if (!updated.canLookUp) $('.guide')?.remove()
    $('.passage').innerHTML =
      updated.output +
      ruby('<div id="notice" class="note" role="status">止《と》まって しらべられたね</div>')
    $('#read').focus({ preventScroll: true })
  }
}
function storyQuestion(step) {
  const q = step.x,
    blocks = run.scene.blocks
  const lines = q.evidence.map((r) => blocks[r.block][r.sentence])
  const open = (highlight) => {
    step.reread = true
    $('#passages').open = true
    if (highlight)
      for (const p of document.querySelectorAll('[data-evidence]'))
        p.className = 'current'
    return highlight
      ? 'しるしの ところを 読《よ》もう。'
      : 'どの文《ぶん》に 書《か》いて あったかな。'
  }
  return {
    ...fromQuestion(q),
    delay: 1500,
    body:
      '<details id="passages"><summary>本文《ほんぶん》を 見《み》る</summary>' +
      blocks
        .map((block, b) =>
          block
            .map(
              (l, i) =>
                '<p ' +
                (q.evidence.some((r) => r.block === b && r.sentence === i)
                  ? 'data-evidence'
                  : '') +
                '>' +
                chunks(l, state.breakStage) +
                '</p>',
            )
            .join(''),
        )
        .join('') +
      '</details>',
    setup: () => {
      $('#passages').ontoggle = (e) => {
        if (e.target.open) step.reread = true
      }
    },
    hints: [() => open(false), () => open(true)],
    explain: lines.map((l) => chunks(l, state.breakStage)).join('<br>'),
    help: () => [
      {
        read: (go) => {
          step.reread = true
          function again(i) {
            readPage(
              'ここを 読《よ》みなおそう',
              chunks(lines[i], state.breakStage),
              i === lines.length - 1 ? 'わかった' : 'つぎの 文《ぶん》へ',
              sentenceDelay(lines[i]),
              i === lines.length - 1 ? go : () => again(i + 1),
            )
          }
          again(0)
        },
      },
    ],
  }
}
function confirmText(step) {
  const q = {
    ...confirmation(run.scene, step.x.confirm),
    title: 'たしかめ　どの文《ぶん》に 書《か》いてあるかな？',
    body: ruby(step.x.q),
    format: ruby,
    delay: 1500,
  }
  ask(q, (answer) => {
    step.confirmed = answer === q.answer
    commitStep(step)
    message(
      step.confirmed ? 'そう、そのとおり！' : 'ここに 書《か》いてあるよ',
      solution(q),
      nextStep,
      true,
    )
  })
}

function ticketMessage() {
  if (run.ticket === 'earned') return 'あそびチケットを 1まい もらったよ！'
  if (run.ticket === 'limit') return '今日《きょう》の チケットは、もう 3まい もらったよ。つづきは また あした。'
  return '今回《こんかい》は、チケットは おやすみ。つぎの 10ステップで、また もらえるよ。<br>' +
    (run.level === 3 ? 'しつもんは、本文《ほんぶん》を 見《み》て たしかめよう'
      : '小《ちい》さな ステップで たしかめながら すすもう')
}

function listenButton(button) {
  let timer, input
  function cancel() {
    clearTimeout(timer)
    input = null
    button.classList.remove('holding')
    window.removeEventListener('blur', cancel)
    document.removeEventListener('visibilitychange', cancel)
  }
  function hold(key) {
    if (input != null || button.disabled) return
    input = key
    button.classList.add('holding')
    window.addEventListener('blur', cancel)
    document.addEventListener('visibilitychange', cancel)
    timer = setTimeout(() => {
      cancel()
      if (!button.isConnected || !listenedOnce(state, run, today())) return
      save()
      const top = window.scrollY
      finish()
      window.scrollTo(0, top)
    }, 2000)
  }
  button.onpointerdown = (e) => {
    if (e.isPrimary && e.button === 0) hold(e.pointerId)
  }
  button.onpointermove = (e) => {
    const box = button.getBoundingClientRect()
    if (input === e.pointerId && (e.clientX < box.left || e.clientX > box.right ||
        e.clientY < box.top || e.clientY > box.bottom)) cancel()
  }
  button.onpointerleave = button.onpointerup = button.onpointercancel = cancel
  button.oncontextmenu = (e) => e.preventDefault()
  button.onblur = cancel
  button.onkeydown = (e) => {
    if (![' ', 'Enter'].includes(e.key)) return
    e.preventDefault()
    if (!e.repeat) hold(e.key)
  }
  button.onkeyup = (e) => { if (e.key === input) cancel() }
}

// 日付をまたいで画面を開いたままでも、前日の上限でボタンを押せなくしない。
function refreshTickets() {
  if (state.tickets.day === today()) return
  ticketDay(state.tickets, today())
  if ($('#play')) {
    const card = $('#play').parentElement
    card.innerHTML = playLink(Boolean($('#listen')))
    $('#play').onclick = () => playground()
  } else if ($('[data-stage]') && !$('[role=alert]')) playground()
}
function nextMidnight() {
  const now = new Date()
  const next = new Date(now)
  next.setHours(24, 0, 0, 0)
  setTimeout(() => {
    refreshTickets()
    nextMidnight()
  }, next - now)
}
nextMidnight()
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshTickets()
})

function playBlock(stage) {
  const t = state.tickets
  ticketDay(t, today())
  if (t.playedToday >= 3) return '今日《きょう》は 3かい あそんだよ。つづきは また あした。'
  if (!t.held) return '10ステップを ていねいに さいごまで やると、チケットを もらえるよ'
  if (stage && !state.game.runner.unlocked.includes(stage)) return 'まだ ひらいて いないよ。'
  return ''
}
function playLink(summary = false) {
  const reason = playBlock()
  return `<div class="ticket">あそびチケット <b>${state.tickets.held} まい</b></div>
    ${reason && (!summary || state.tickets.held) ? '<p class="lead">' + reason + '</p>' : ''}
    <button id="play" ${reason ? 'disabled' : ''}>あそびばへ →</button>`
}

let selectedPlayer = 0
function playground(error = '') {
  const game = YomiGames.runner
  const reason = error || playBlock()
  const t = state.tickets
  show(`<p class="eyebrow">あそびば</p><h1>${game.name}</h1>
    <div class="ticket">チケット ${t.held}まい <b>今日《きょう》 あと ${3 - t.playedToday}かい</b></div>
    ${reason ? '<p role="alert">' + reason + '</p>' : ''}
    ${state.listened.bonusPending ? '<p>つぎは 金色《きんいろ》の たからばこが でるよ！</p>' : ''}
    <p>きろくを のこす マークを えらぼう</p>
    <div class="players">${game.avatars.map((name, i) =>
      `<button data-player="${i}" aria-pressed="${selectedPlayer === i}">${name}</button>`
    ).join('')}</div>
    ${game.stages.map((n) => {
      const open = state.game.runner.unlocked.includes(n)
      const hint = n === 2 ? '10ステップを 5かい おえよう' : 'お話《はなし》を 1つ よみおえよう'
      const record = state.game.runner.stages[n]?.players?.[selectedPlayer]
      const score = record ? 'ベスト ' + game.points(record.top) + ' pt<br>まえ ' + game.points(record.last) + ' pt' : 'きろくなし'
      return `<button class="stage" data-stage="${n}" ${!open || reason ? 'disabled' : ''}>
        ${open ? game.preview(n) : '<span class="padlock" aria-label="かぎ"></span>'}
        <span><small>ステージ ${n}</small><br>${open ? game.titles[n] : 'おたのしみ'}
        <br><small>${open ? score : hint}</small></span></button>`
    }).join('')}
    <button id="back">ホームへ</button>`)
  $('#back').onclick = home
  for (const b of document.querySelectorAll('[data-player]')) {
    b.onclick = () => {
      selectedPlayer = Number(b.dataset.player)
      playground(error)
      $(`[data-player="${selectedPlayer}"]`).focus()
    }
  }
  for (const b of document.querySelectorAll('[data-stage]:enabled'))
    b.onclick = () => confirmPlay(Number(b.dataset.stage))
}

function confirmPlay(stage) {
  const game = YomiGames.runner
  show(`<section><p class="eyebrow">ステージ ${stage}</p><h1>${game.titles[stage]}</h1>
    ${game.preview(stage)}
    <p>${game.avatars[selectedPlayer]}　48びょうで ゴール！ そのあと ボスに いどめるよ。</p>
    <p>カニは １かい、タコの あしは ２だんジャンプ。フグは くぐろう。</p>
    <p>★16こで にじのウェーブ！ おおむれが きたら「いま！」で おそう。おおむれは バリアを とおるよ。</p>
    <h2>チケットを 1まい つかって あそぶ？</h2>
    <button id="startGame" class="primary">あそぶ</button>
    <button id="cancelGame">やめる</button></section>`)
  $('#cancelGame').onclick = () => playground()
  const button = $('#startGame')
  button.onclick = () => {
    if (button.disabled || !button.isConnected) return
    button.disabled = true
    const reason = playBlock(stage)
    if (reason) return playground(reason)
    const t = state.tickets
    const bonus = state.listened.bonusPending
    t.held--
    t.playedToday++
    t.totalUsed++
    state.listened.bonusPending = false
    if (!save()) {
      t.held++
      t.playedToday--
      t.totalUsed--
      state.listened.bonusPending = bonus
      return playground('いまは あそびばを ひらけません')
    }
    show(`<div class="row"><button id="stopGame" class="text-button">やめる</button>
      <h2>${game.titles[stage]}</h2>
      <button id="pauseGame" class="text-button">きゅうけい</button></div>
      <div id="runner"></div>`)
    $('#stopGame').onclick = () => game.stop()
    $('#pauseGame').onclick = () => game.pause()
    const player = selectedPlayer
    game.start($('#runner'), {
      stage, bonus, player, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      onCourseEnd: (round) => saveCourse(stage, player, round),
    }, () => {
      $('#stopGame').hidden = $('#pauseGame').hidden = $('#alt').hidden = true
      $('#go').onclick = home
    })
  }
}

// 通常コースの決着だけを記録。ボス戦は同じチケットのおまけ。
function saveCourse(stage, player, round) {
  const r = (state.game.runner.stages[stage] ??= { plays: 0, best: 0, cleared: false })
  r.plays++
  r.best = Math.max(round.stars + (round.chest ? 5 : 0), r.best)
  r.cleared ||= round.cleared
  const points = YomiGames.runner.points
  let top = r.players?.[player]?.top
  const improved = !round.aborted && (!top || round.points > points(top))
  if (!round.aborted) {
    const { stars, combo, defeated, gates, chest } = round
    const last = { stars, combo, defeated, gates, chest }
    if (improved) top = last
    r.players ??= [null, null, null]
    r.players[player] = { top, last }
  }
  ticketDay(state.tickets, today())
  const saved = save()
  return { saved, improved: saved && improved, top: saved && top ? points(top) : null }
}
