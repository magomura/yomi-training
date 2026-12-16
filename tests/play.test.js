const test = require('node:test')
const a = require('node:assert/strict')
const { fresh, settle, restore, ticketDay, listenedOnce, nextScene } = require('../engine')
const day = '2026-12-16'
const scenes = [1, 2, 3].map((i) => ({ id: 'test-kitakaze-' + i }))
const story = { id: 'test-kitakaze', totalScenes: 3, scenes }
function finish(s, level, errors, book = story, scene = scenes[0]) {
  const steps = Array.from({ length: 10 }, (_, i) => {
    const type = level !== 3 ? 'beat' : i < 5 ? 'wordPreview' : i < 8 ? 'readBlock' : 'question'
    const outcome = errors[i] ?? 0
    return { type, key: 'test-word-' + i, x: { id: 'test-item-' + i },
      misses: Math.min(2, outcome), confirmed: outcome === 3, hint: true }
  })
  const r = { index: 0, level, correct: 0, graded: 0, recovered: 0, steps, story: book, scene }
  const before = structuredClone(s.tickets)
  for (const step of steps) {
    a.ok(settle(s, r, step, day, () => .5))
    a.equal(settle(s, r, step, day, a.fail), false)
    if (r.index < 10) a.deepEqual(s.tickets, before)
  }
  return r
}

test('E-20 E-22 S-5 S-9 first tries, retries, cap and rollover', () => {
  for (const level of [1, 2]) {
    const s = fresh()
    const misses = [2, 2, 2, 2, 2, 1, 1]
    a.equal(finish(s, level, [...misses, 2]).ticket, 'practice')
    for (let i = 0; i < 3; i++) a.equal(finish(s, level, misses).ticket, 'earned')
    a.equal(finish(s, level, []).ticket, 'limit')
    a.equal(s.tickets.held, 3)
    s.tickets.playedToday = 2
    ticketDay(s.tickets, '2026-12-17')
    a.deepEqual(s.tickets, { day: '2026-12-17', held: 3, earnedToday: 0,
      playedToday: 0, totalUsed: 0, totalEarned: 3 })
  }
})

test('E-21 both questions need evidence and at least one independent answer', () => {
  // 0 = first try, 1 = retry, 2 = failed confirmation, 3 = successful confirmation
  for (const x of [0, 1, 2, 3]) for (const y of [0, 1, 2, 3]) {
    const s = fresh()
    const r = finish(s, 3, { 8: x, 9: y })
    a.equal(s.tickets.held, Number(x !== 2 && y !== 2 && Math.min(x,y) < 2))
    a.equal(r.correct, 5 + Number(x === 0) + Number(y === 0))
    a.equal(s.collection.completed, 1)
  }
})

test('C-3 C-5 five distinct completed sessions, one pending chest', () => {
  const s = fresh()
  a.equal(listenedOnce(s, { index: 9 }, day), false)
  for (let n = 1; n <= 6; n++) {
    const r = finish(s, 1, [])
    a.ok(listenedOnce(s, r, day))
    a.equal(listenedOnce(s, r, day), false)
    a.deepEqual(s.listened, { total: n, lastDate: day, bonusPending: true })
    a.equal(s.collection.owned.includes('listen'), n >= 5)
    a.equal(s.collection.lastAwards.includes('listen'), n === 5)
  }
})

test('C-6 C-7 prior completion and reading unlock once, no retroactive tickets', () => {
  for (const level of [1, 3]) for (const completed of [4, 5, 16]) {
    const s = fresh()
    s.collection.completed = completed
    const first = '2026-12-01'
    s.stories[story.id] = { finishedDate: first, readThrough: 0,
      scenes: Object.fromEntries(scenes.map(({ id }) => [id, { first, last: first, times: 1 }])) }
    const loaded = restore(JSON.stringify(s))
    a.deepEqual(loaded.game.runner.unlocked, [1])
    a.equal(loaded.tickets.held, 0)
    a.deepEqual(finish(loaded, level, []).opened, [2, 3])
    a.equal(loaded.tickets.totalEarned, 1)
    a.deepEqual(finish(loaded, level, Array(10).fill(2)).opened, [])
    a.equal(loaded.tickets.held, 1)
    a.equal(loaded.stories[story.id].finishedDate, first)
  }
})

test('S-11 complete material preserves all prior values, stage 3 waits for final scene', () => {
  const s = fresh()
  s.game.runner.stages[1] = { plays: 1, best: 5, cleared: false }
  finish(s, 3, [], { ...story, scenes: [scenes[0]] })
  a.equal(s.stories[story.id].finishedDate, null)
  const loaded = restore(JSON.stringify(s))
  a.deepEqual(loaded, s)
  for (const scene of scenes.slice(1)) {
    a.equal(nextScene(loaded, story), scene)
    a.ok(!loaded.collection.owned.includes('book1'))
    a.deepEqual(loaded.game.runner.unlocked, [1])
    finish(loaded, 3, [], story, scene)
  }
  a.equal(loaded.stories[story.id].finishedDate, day)
  a.ok(loaded.collection.owned.includes('book1'))
  a.deepEqual(loaded.game.runner.unlocked, [1, 3])
})

test('マーク別の記録を復元し、不正な内訳を検出する', () => {
  const s = fresh()
  const last = { stars: 154, combo: 154, defeated: 46, gates: 4, chest: true }
  const stage = { plays: 1, best: 159, cleared: true, players: [null, { top: last, last }, null] }
  s.game.runner.stages[1] = stage
  a.deepEqual(restore(JSON.stringify(s)), s)
  for (const bad of [{ combo: 155 }, { defeated: -1 }, { chest: 1 }, { gates: 5 }]) {
    stage.players[1].last = { ...last, ...bad }
    a.throws(() => restore(JSON.stringify(s)))
  }
})
