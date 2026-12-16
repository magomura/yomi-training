'use strict'
function fresh() {
  return {
    version: 1,

    // 全体の記録（かずトレと同じ考え方）
    total: 0, // 決着した本ステップの数（readBlock を含む）
    graded: 0, // そのうち、正誤をつけたステップの数
    correct: 0, // 初回正解の数
    lastStudyDate: null, // 'YYYY-MM-DD'（端末の日付）
    days: {}, // { 'YYYY-MM-DD': その日に決着したステップ数 }
    studyDays: 0, // 取り組んだ日の通算（とぎれても減らない）

    // 種類ごとの記録（9種類とも同じ形）
    types: {
      beat: { total: 0, correct: 0, misses: 0, last5: [] },
      pick: { total: 0, correct: 0, misses: 0, last5: [] },
      split: { total: 0, correct: 0, misses: 0, last5: [] },
      whichBreak: { total: 0, correct: 0, misses: 0, last5: [] },
      nextChunk: { total: 0, correct: 0, misses: 0, last5: [] },
      chunkRead: { total: 0, correct: 0, misses: 0, last5: [] },
      wordReview: { total: 0, correct: 0, misses: 0, last5: [] },
      wordPreview: { total: 0, correct: 0, misses: 0, last5: [] },
      question: { total: 0, correct: 0, misses: 0, last5: [] },
    }, // last5 は直近5回の初回正解（1/0）

    // 音ごとの記録（LEVEL 1。10 の 2-1）
    tags: {
      sokuon: { total: 0, correct: 0, last5: [] },
      youon: { total: 0, correct: 0, last5: [] },
      chouon: { total: 0, correct: 0, last5: [] },
    },

    items: {}, // 項目ごとの記録（LEVEL 1・2）
    words: {}, // 言葉の復習（LEVEL 3）
    stories: {}, // 物語の進みぐあい

    recent: [], // 最近の結果（5回まで）
    levelDone: { 1: 0, 2: 0, 3: 0 }, // LEVEL ごとの、10ステップを終えた回数

    recommended: 1, // おすすめの LEVEL（下げない）
    breakStage: 0, // 区切りの段階 0〜2

    // あそびチケット
    tickets: {
      held: 0, // 持っている枚数
      day: null, // 'YYYY-MM-DD'。下の2つを数えている日
      earnedToday: 0, // その日にもらった枚数（最大3）
      playedToday: 0, // その日にあそんだ回数（最大3）
      totalEarned: 0,
      totalUsed: 0,
    },

    // きいたよ
    listened: { total: 0, lastDate: null, bonusPending: false }, // bonusPending=次のゲームで金色の宝箱を出す

    // コレクション（13 を参照）
    collection: {
      completed: 0, // 10ステップを終えた回数
      owned: [], // 持っているもののID
      lastAwards: [], // 直近の回で手に入れたID
      drawDay: null,
      dailyDraws: 0,
      missDraws: 0,
      streaks: { 1: 0, 2: 0, 3: 0 },
      best: { 1: 0, 2: 0, 3: 0 },
      pendingLevel: null, // 始めたまま終えていない LEVEL
      lookups: 0, // ふりがなを見て確かめた回数
      recovered: 0, // 解き直し正解の数
      rereads: 0, // 読み直したあと、質問に自力で正解した数
    },

    // ゲームの記録
    game: {
      runner: {
        unlocked: [1], // 遊べるステージ
        stages: {}, // { '1': { plays: 2, best: 34, cleared: true } }
      },
    },

    // 設定
    settings: { ruby: 'tap' }, // 'tap' = おして出す、'always' = いつも出す
  }
}
const object = (x) => x !== null && typeof x === 'object' && !Array.isArray(x)
const count = (x) => Number.isSafeInteger(x) && x >= 0
function date(x) {
  if (typeof x !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(x)) return false
  const day = new Date(x + 'T00:00:00Z')
  return Number.isFinite(day.getTime()) && day.toISOString().startsWith(x)
}
const isId = (v) => typeof v === 'string' && v.trim().length > 0
function fill(x, defaults) {
  for (const [k, v] of Object.entries(defaults)) {
    if (!Object.hasOwn(x, k)) x[k] = v
    else if (object(v) && object(x[k])) fill(x[k], v)
  }
  return x
}
function shape(x, ref) {
  if (object(ref))
    return object(x) && Object.keys(ref).every((k) => shape(x[k], ref[k]))
  if (Array.isArray(ref)) return Array.isArray(x)
  if (typeof ref === 'number') return count(x)
  return ref === null || typeof x === typeof ref
}
// 旧版のステージにはマーク別の記録がない。
function validPlayers(players) {
  if (players === undefined) return true
  function result(r) {
    return object(r) && count(r.stars) && r.stars <= 154 &&
      count(r.combo) && r.combo <= r.stars && count(r.gates) && r.gates <= 4 &&
      count(r.defeated) && r.defeated >= 10 * r.gates && r.defeated <= 200 &&
      typeof r.chest === 'boolean'
  }
  return Array.isArray(players) && players.length === 3 &&
    players.every((p) => p === null || (object(p) && result(p.top) && result(p.last)))
}
function validState(x) {
  if (!shape(x, fresh())) return false
  const { collection: c, tickets: t } = x
  return (
    x.version === 1 &&
    x.correct <= x.graded &&
    x.graded <= x.total &&
    x.breakStage <= 2 &&
    [1, 2, 3].includes(x.recommended) &&
    [null, 1, 2, 3].includes(c.pendingLevel) &&
    ['tap', 'always'].includes(x.settings.ruby) &&
    [x.lastStudyDate, t.day, x.listened.lastDate, c.drawDay].every(
      (v) => v === null || date(v),
    ) &&
    Object.entries(x.days).every(([k, v]) => date(k) && count(v)) &&
    x.recent.length <= 5 &&
    x.recent.every((r) =>
      object(r) && [1, 2, 3].includes(r.level) && date(r.date) &&
      count(r.correct) && count(r.graded) &&
      r.correct <= r.graded && r.graded <= 10
    ) &&
    c.owned.every(isId) &&
    c.lastAwards.every(isId) &&
    x.game.runner.unlocked.every((n) => count(n) && n > 0) &&
    Object.values(x.game.runner.stages).every((stage) =>
      object(stage) && count(stage.plays) && count(stage.best) &&
      typeof stage.cleared === 'boolean' && validPlayers(stage.players)
    ) &&
    new Set(c.owned).size === c.owned.length &&
    t.earnedToday <= 3 &&
    t.playedToday <= 3 &&
    [...Object.values(x.types), ...Object.values(x.tags)].every(
      (v) =>
        count(v?.total) && count(v.correct) && v.correct <= v.total &&
        Array.isArray(v.last5) &&
        v.last5.length <= 5 &&
        v.last5.every((i) => i === 0 || i === 1),
    ) &&
    Object.values(x.words).every(
      (w) =>
        count(w?.box) &&
        w.box <= 5 && w.correct <= w.seen &&
        (w.box === 5 ? w.due === null : date(w.due)) &&
        ['seen', 'correct', 'misses', 'looked'].every((k) => count(w[k])),
    ) &&
    Object.values(x.items).every(
      (i) => count(i?.seen) && count(i.misses) && typeof i.weak === 'boolean',
    ) &&
    Object.values(x.stories).every(
      (s) =>
        object(s?.scenes) &&
        (s.finishedDate === null || date(s.finishedDate)) &&
        count(s.readThrough) &&
        Object.values(s.scenes).every(
          (v) => date(v?.first) && date(v.last) && count(v.times),
        ),
    )
  )
}
function restore(raw) {
  if (raw === null) return fresh()
  const x = JSON.parse(raw)
  if (
    ![
      'version',
      'total',
      'graded',
      'correct',
      'days',
      'types',
      'words',
      'stories',
      'tickets',
      'collection',
    ].every((k) => Object.hasOwn(x, k)) ||
    !count(x.tickets?.held) ||
    !count(x.collection?.completed) ||
    !Array.isArray(x.collection.owned)
  )
    throw Error('missing')
  // 既存の種類は last5 のみ補完可能。壊れた集計値をゼロに戻さない。
  for (const v of Object.values(x.types))
    if (!count(v?.total) || !count(v.correct) || !count(v.misses))
      throw Error('invalid type')
  if (!Object.hasOwn(x, 'studyDays')) x.studyDays = Object.keys(x.days).length
  if (!validState(fill(x, fresh()))) throw Error('invalid')
  return x
}
function recordStore(storage, notify) {
  const key = 'yomi-training:v1'
  let state,
    writable = true
  try {
    state = restore(storage().getItem(key))
  } catch {
    state = fresh()
    writable = false
    notify('記録《きろく》を読《よ》みこめませんでした。今回《こんかい》は記録《きろく》を保存《ほぞん》せずに練習《れんしゅう》できます。')
  }
  function save() {
    if (!writable) return false
    try {
      storage().setItem(key, JSON.stringify(state))
      return true
    } catch {
      writable = false
      notify('記録《きろく》を保存《ほぞん》できませんでした。このまま練習《れんしゅう》できます。')
      return false
    }
  }
  const c = state.collection
  if (c.pendingLevel) {
    c.streaks[c.pendingLevel] = 0
    c.pendingLevel = null
    save()
  }
  return { state, save }
}
function today(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
if (typeof module !== 'undefined')
  module.exports = { fresh, validState, recordStore, restore, today }

function shuffle(xs, rng = Math.random) {
  const out = xs.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
function weak({ last5 }) {
  return last5.length === 5
    ? last5.reduce((n, x) => n + x, 0) < 4
    : last5.includes(0)
}
function plan(state, d, types, rng = Math.random) {
  const used = new Set(),
    splitWords = new Set()
  return types.map((type) => {
    const split = type === 'split'
    const pool = split
      ? d.splits
      : ['beat', 'pick'].includes(type)
        ? d.words
        : d.sentences
    let candidates = pool.filter(
      (x) =>
        !x.retired &&
        !used.has(x.id) &&
        (!split || x.words.every((w) => !splitWords.has(w))),
    )
    if (candidates.some((x) => x.tags?.length === 1)) {
      candidates = candidates.filter(
        (x) =>
          x.tags.length === 1 || x.tags.every((t) => state.tags[t].correct),
      )
    }
    const item = (x) => state.items[type + ':' + x.id]
    if (rng() < 0.3) {
      const items = candidates.filter((x) => item(x)?.weak)
      const tags = candidates.filter((x) =>
        x.tags?.some((t) => weak(state.tags[t])),
      )
      if (items.length || tags.length) candidates = items.length ? items : tags
    }
    const x = shuffle(candidates, rng).sort(
      (a, b) => (item(a)?.seen || 0) - (item(b)?.seen || 0),
    )[0]
    if (!x) throw Error('教材が足りません ' + type)
    used.add(x.id)
    if (split) x.words.forEach((id) => splitWords.add(id))
    return { type, x }
  })
}
function soundsPlan(state, d, rng = Math.random) {
  const first = ['beat', 'pick', 'split']
  const rest = shuffle(
    ['beat', 'beat', 'beat', 'pick', 'pick', 'pick', 'split'],
    rng,
  )
  return plan(
    state,
    d,
    [...shuffle(first.concat(rest.slice(0, 3)), rng), ...rest.slice(3)],
    rng,
  )
}
function tally(r, success) {
  r.total++
  r.correct += Number(success)
  r.last5 = [...r.last5, Number(success)].slice(-5)
}
const milestones = [1, 2, 3, 5, 7, 10, 14, 18]
const discoveries = ['rare-0', 'rare-1', 'rare-2', 'rare-3']

function ticketDay(t, date) {
  if (t.day === date) return
  t.day = date
  t.earnedToday = t.playedToday = 0
}

function awardTicket(t, run, date) {
  ticketDay(t, date)
  if (t.earnedToday >= 3) return 'limit'
  if (run.level === 3) {
    const questions = run.steps?.filter((step) => step.type === 'question' && step.done) || []
    const solved = (q) => (q.misses ?? 0) < 2
    if (questions.length !== 2 || !questions.some(solved) ||
        !questions.every((q) => solved(q) || q.confirmed === true)) return 'practice'
  } else if (run.correct + (run.recovered || 0) < 5) return 'practice'
  t.held++
  t.earnedToday++
  t.totalEarned++
  return 'earned'
}

function unlockStages(s) {
  const opened = []
  const stages = s.game.runner.unlocked
  if (s.collection.completed >= 5 && !stages.includes(2)) opened.push(2)
  if (Object.values(s.stories).some((b) => b.finishedDate) && !stages.includes(3))
    opened.push(3)
  stages.push(...opened)
  return opened
}

function listenAward(s) {
  const c = s.collection
  if (s.listened.total >= 5 && !c.owned.includes('listen')) {
    c.owned.push('listen')
    c.lastAwards.push('listen')
  }
}
function listenedOnce(s, run, date) {
  if (run.index !== 10 || run.listened) return false
  run.listened = true
  s.listened.total++
  s.listened.lastDate = date
  s.listened.bonusPending = true
  listenAward(s)
  return true
}

// 10ステップの決着からだけ呼ぶ。試用中の達成分は拾い、抽選は今回分だけ。
function collect(s, date, rng) {
  const c = s.collection
  const awards = []
  function give(id) {
    if (!c.owned.includes(id)) awards.push(id)
  }
  milestones.forEach((at, i) => {
    if (c.completed >= at) give('place-' + i)
  })
  if (c.drawDay !== date) {
    c.drawDay = date
    c.dailyDraws = 0
  }
  const remaining = discoveries.filter((id) => !c.owned.includes(id))
  if (remaining.length && c.dailyDraws < 3) {
    c.dailyDraws++
    if (c.missDraws >= 14 || rng() < 0.12) {
      give(remaining[Math.floor(rng() * remaining.length)])
      c.missDraws = 0
    } else c.missDraws++
  }
  if (c.lookups >= 10) give('lookup')
  if (c.rereads >= 3) give('reread')
  if (Object.values(s.stories).some((book) => book.finishedDate)) give('book1')
  if ([1, 2, 3].some((level) => c.best[level] >= 3)) give('three')
  if (s.studyDays >= 10) give('days')
  c.owned.push(...awards)
  c.lastAwards = awards
  listenAward(s)
}

function settle(s, run, step, date, rng = Math.random) {
  if (step.done) return false
  step.done = true
  const { type, x, misses = 0, focus } = step,
    ok = misses === 0,
    c = s.collection,
    l = run.level
  s.total++
  s.lastStudyDate = date
  s.days[date] = (s.days[date] || 0) + 1
  s.studyDays = Object.keys(s.days).length
  if (type !== 'readBlock') {
    if (type === 'wordReview' || type === 'wordPreview')
      changeWord(s, step.key, misses, date)
    if (type === 'question' && step.reread && misses < 2) c.rereads++
    s.graded++
    run.graded++
    tally(s.types[type], ok)
    s.types[type].misses += misses
    if (ok) {
      s.correct++
      run.correct++
    }
    if (misses === 1) {
      c.recovered++
      run.recovered++
    }
    if (x.id) {
      const r = (s.items[type + ':' + x.id] ??= { seen: 0, misses: 0 })
      r.seen++
      r.misses += misses
      r.weak = !ok
    }
    if (x.tags) {
      const tags = ok
        ? x.tags
        : type === 'pick'
          ? [focus]
          : x.tags.length === 1
            ? x.tags
            : []
      tags.forEach((t) => tally(s.tags[t], ok))
    }
  }
  run.index++
  if (run.index === 10) {
    c.completed++
    c.pendingLevel = null
    s.levelDone[l]++
    c.streaks[l] = run.correct === run.graded ? c.streaks[l] + 1 : 0
    c.best[l] = Math.max(c.best[l], c.streaks[l])
    s.recent = [
      { level: l, correct: run.correct, graded: run.graded, date },
      ...s.recent,
    ].slice(0, 5)
    if (l === 3) {
      const finished = s.stories[run.story.id]?.finishedDate
      completeScene(s, run.story, run.scene, date)
      run.newBook = !finished && Boolean(s.stories[run.story.id].finishedDate)
    }
    collect(s, date, rng)
    run.ticket = awardTicket(s.tickets, run, date)
    run.opened = unlockStages(s)
    if (l < 3 && s.levelDone[l] >= 3 && run.correct >= 8)
      s.recommended = Math.max(s.recommended, l + 1)
    if (l === 2)
      s.breakStage = Math.min(
        2,
        Math.max(
          0,
          s.breakStage + (run.correct >= 8 ? 1 : run.correct <= 5 ? -1 : 0),
        ),
      )
  }
  return true
}
if (typeof module !== 'undefined')
  Object.assign(module.exports, { ticketDay, listenedOnce, settle, shuffle, soundsPlan, weak, plan })
function sentencePlan(s, d, rng = Math.random) {
  const all = ['beat', 'pick', 'split']
  const trouble = all.filter((t) => weak(s.types[t]))
  const pick = () => shuffle(trouble.length ? trouble : all, rng)[0]
  return plan(
    s,
    d,
    [
      pick(),
      pick(),
      'whichBreak',
      'whichBreak',
      'nextChunk',
      'nextChunk',
      ...Array(4).fill('chunkRead'),
    ],
    rng,
  )
}
if (typeof module !== 'undefined') module.exports.sentencePlan = sentencePlan

function changeWord(s, key, action, date) {
  const w = (s.words[key] ??= {
    seen: 0,
    correct: 0,
    misses: 0,
    looked: 0,
    box: 0,
    due: date,
  })
  if (action === 'lookup') {
    w.looked++
    w.box = Math.max(0, w.box - 1)
    w.due = date
    return
  }
  w.seen++
  if (action > 0) {
    w.misses += action
    w.box = 0
    w.due = date
  } else {
    w.correct++
    if (w.due !== null && w.due <= date) {
      w.box++
      const d = new Date(date + 'T12:00:00')
      d.setDate(d.getDate() + [0, 1, 3, 7, 21, 0][w.box])
      w.due = w.box === 5 ? null : today(d)
    }
  }
}
function completeScene(s, story, scene, date) {
  const r = (s.stories[story.id] ??= {
    scenes: {},
    finishedDate: null,
    readThrough: 0,
  })
  const entry = (r.scenes[scene.id] ??= { first: date, times: 0 })
  entry.times++
  entry.last = date
  if (
    story.scenes.length === story.totalScenes &&
    story.scenes.every((x) => r.scenes[x.id])
  )
    r.finishedDate ??= date
}
function nextScene(s, story) {
  return story.scenes.find((scene) => !s.stories[story.id]?.scenes[scene.id])
}
if (typeof module !== 'undefined')
  Object.assign(module.exports, { changeWord, completeScene, nextScene })
