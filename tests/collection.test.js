const test = require('node:test')
const a = require('node:assert/strict')
const { fresh, settle, restore, validState, completeScene } = require('../engine')
const day = '2026-12-16'
const date = (i) => '2026-11-' + String(i + 1).padStart(2, '0')
const scene = { id: 'test-one' }
const story = { id: 'test-book', scenes: [scene], totalScenes: 1 }
function finish(s, { when = day, rng = () => 0.9, level = 1, misses = 0 } = {}) {
  const r = { level, index: 9, graded: 9, correct: 9, recovered: 0, story, scene }
  const step = { type: 'question', x: {}, misses }
  a.equal(settle(s, r, step, when, rng), true)
  a.equal(settle(s, r, step, when, rng), false)
  a.ok(validState(s))
  return s.collection.lastAwards
}

test('C-1 C-4 S-5 milestones, even with errors, no duplicate awards', () => {
  const s = fresh()
  const at = [1, 2, 3, 5, 7, 10, 14, 18]
  for (let n = 1; n <= 22; n++) {
    const awards = finish(s, { misses: 2 })
    a.deepEqual(awards, at.includes(n) ? ['place-' + at.indexOf(n)] : [])
    a.equal(s.collection.completed, n)
  }
  const before = structuredClone(s.collection)
  settle(s, { level: 1, index: 0, graded: 0, correct: 0 }, { type: 'beat', x: {} }, day, a.fail)
  a.deepEqual(s.collection, before)
  a.equal(before.owned.length, 8)
})

test('C-2 three draws per date, strict 12% threshold, guaranteed fifteenth', () => {
  const s = fresh()
  for (let i = 0; i < 14; i++) {
    finish(s, { when: date(Math.floor(i / 3)), rng: () => 0.12 })
    a.equal(s.collection.missDraws, i + 1)
    if (i % 3 === 2) finish(s, { when: date(Math.floor(i / 3)), rng: a.fail })
  }
  a.ok(finish(s, { when: date(4), rng: () => 0.99 }).includes('rare-3'))
  a.equal(s.collection.missDraws, 0)
  for (let i = 0; i < 3; i++)
    a.ok(finish(s, { when: date(5), rng: () => 0.119 }).includes('rare-' + i))
  finish(s, { when: date(6), rng: a.fail })
  a.equal(s.collection.owned.filter((id) => id.startsWith('rare-')).length, 4)
})

test('C-3 saved totals, non-consecutive days, per-level streaks and retention', () => {
  const s = fresh()
  s.collection.lookups = 9
  s.collection.rereads = 2
  for (let i = 0; i < 9; i++) {
    const awards = finish(s, { level: i % 2 + 1, misses: i < 8 ? 2 : 0, when: date(i * 2) })
    a.ok(awards.every((id) => id.startsWith('place-')))
  }
  s.collection.lookups++
  s.collection.rereads++
  a.deepEqual(finish(s, { when: date(18) }), ['place-5', 'lookup', 'reread', 'days'])
  a.deepEqual(finish(s, { when: date(18) }), ['three'])
  finish(s, { misses: 2 })
  a.equal(s.collection.streaks[1], 0)
  a.ok(s.collection.owned.includes('three'))
  a.deepEqual(finish(s), [])
})

test('C-6 C-7 trial records credited once with a single draw, including replay', () => {
  for (const level of [1, 3]) {
    const old = fresh()
    old.collection.completed = 4
    old.collection.owned.push('test-unknown')
    completeScene(old, story, scene, date(0))
    const s = restore(JSON.stringify(old))
    let calls = 0
    a.deepEqual(finish(s, { level, rng: () => { calls++; return 0.8 } }),
      ['place-0', 'place-1', 'place-2', 'place-3', 'book1'])
    a.equal(calls, 1)
    a.equal(s.collection.dailyDraws, 1)
    a.equal(s.stories[story.id].finishedDate, date(0))
    a.ok(s.collection.owned.includes('test-unknown'))
    a.deepEqual(restore(JSON.stringify(s)), s)
    a.deepEqual(finish(s, { level }), [])
  }
})

test('S-11 incomplete story only earns book1 after the final scene', () => {
  const s = fresh()
  const partial = { ...story, totalScenes: 2 }
  completeScene(s, partial, scene, day)
  a.ok(!finish(s).includes('book1'))
  const end = { id: 'test-end' }
  completeScene(s, { ...partial, scenes: [scene, end] }, end, day)
  a.ok(finish(s).includes('book1'))
})
