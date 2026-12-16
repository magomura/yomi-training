const test = require('node:test'),
  a = require('node:assert/strict')
const {
  fresh,
  weak,
  soundsPlan,
  shuffle,
  settle,
  validState,
} = require('../engine')
const d = require('../tools/import').load()
let seed = 321
const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647
test('E2 E5 E6 E7 E11', () => {
  const s = fresh(),
    counts = [0, 0, 0]
  for (let i = 0; i < 10000; i++) {
    const steps = soundsPlan(s, d, rng)
    a.equal(new Set(steps.slice(0, 6).map((t) => t.type)).size, 3)
    a.equal(new Set(steps.map((t) => t.x.id)).size, 10)
    a.equal(new Set(steps.flatMap((t) => t.x.words || [])).size, 6)
    for (const [type, n] of Object.entries({ beat: 4, pick: 4, split: 2 }))
      a.equal(steps.filter((t) => t.type === type).length, n)
    const w = steps.find((t) => t.type === 'pick').x
    const opts = shuffle([w.kana, ...w.wrong.map((x) => x.text)], rng)
    a.equal(opts.filter((t) => t === w.kana).length, 1)
    counts[opts.indexOf(w.kana)]++
  }
  a.ok(counts.every((n) => n > 3000 && n < 3700))
})
test('E8–10 S5 completion only once', () => {
  for (const [last5, yes] of [
    [[0], true],
    [[1, 1, 1, 1, 0], false],
    [[1, 1, 1, 0, 0], true],
  ])
    a.equal(weak({ last5 }), yes)
  const s = fresh(),
    r = { level: 1, index: 8, graded: 8, correct: 8, recovered: 0 }
  const t = { type: 'pick', x: d.words[0], focus: 'sokuon', misses: 1 }
  settle(s, r, t, '2026-12-15')
  a.ok(s.items['pick:' + t.x.id].weak)
  const retry = { type: t.type, x: t.x }
  settle(s, r, retry, '2026-12-15')
  settle(s, r, retry, '2026-12-15')
  a.equal(s.collection.completed, 1)
  a.ok(!s.items['pick:' + t.x.id].weak)
  a.deepEqual(s.tags.sokuon.last5, [0, 1])
  a.ok(validState(s))
})
test('E3 E5 E17', () => {
  const s = fresh()
  s.types.split.last5 = [0]
  const steps = require('../engine').sentencePlan(s, d, rng)
  a.deepEqual(
    steps.map((t) => t.type),
    [
      'split',
      'split',
      'whichBreak',
      'whichBreak',
      'nextChunk',
      'nextChunk',
      ...Array(4).fill('chunkRead'),
    ],
  )
  a.equal(new Set(steps.map((t) => t.x.id)).size, 10)
  for (const [score, stage] of [
    [8, 1],
    [9, 2],
    [10, 2],
    [6, 2],
    [5, 1],
    [4, 0],
    [4, 0],
  ]) {
    settle(
      s,
      { index: 9, level: 2, correct: score - 1, graded: 9 },
      { ...steps[2] },
      '2026-12-15',
    )
    a.equal(s.breakStage, stage)
  }
})

test('E-23 E-28 partial work records steps only, recommendations never regress', () => {
  const s = fresh()
  s.recommended = 3
  s.levelDone[1] = 2
  const run = { level: 1, index: 0, correct: 0, graded: 0 }
  const before = structuredClone(s)
  for (const step of soundsPlan(s, d, rng)) {
    settle(s, run, step, '2026-12-16')
    a.equal(s.recommended, 3)
    a.equal(s.total, run.index)
    if (run.index < 10)
      for (const k of ['collection', 'tickets', 'game', 'levelDone', 'recent'])
        a.deepEqual(s[k], before[k])
  }
  a.equal(s.levelDone[1], 3)
  a.equal(s.collection.completed, 1)
})
