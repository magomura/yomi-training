const test = require('node:test'),
  a = require('node:assert/strict')
const { fresh, validState, recordStore, restore } = require('../engine')
test('S1–3 defaults and repairs', () => {
  const x = fresh()
  a.ok(validState(x))
  for (const k of ['words', 'stories', 'items']) a.deepEqual(x[k], {})
  x.days['2026-01-01'] = 2
  delete x.studyDays
  delete x.types.pick
  x.tickets.held = 8
  const y = restore(JSON.stringify(x))
  a.equal(y.studyDays, 1)
  a.equal(y.tickets.held, 8)
  a.ok(validState(y))
})
test('S2–4 only our key, no overwrite on failure', () => {
  for (const raw of [
    null,
    '?',
    ...['total', 'words', 'collection.owned', 'tickets.held', 'version'].map(
      (k) => {
        const x = fresh(),
          [p, q] = k.split('.')
        if (q) delete x[p][q]
        else if (p === 'version') x.version = 5
        else delete x[p]
        return JSON.stringify(x)
      },
    ),
  ]) {
    for (const fail of [true, false]) {
      const log = [],
        data = new Map([
          ['kazu-training:v1', 'safe'],
          ['yomi-training:v1', raw],
        ])
      const proxy = new Proxy(
        {
          getItem(k) {
            log.push(k)
            return data.get(k)
          },
          setItem(k, v) {
            log.push(k)
            if (fail) throw Error()
            data.set(k, v)
          },
        },
        {
          get(t, k) {
            log.push(k)
            return t[k]
          },
        },
      )
      const s = recordStore(
        () => proxy,
        () => {},
      )
      s.save()
      a.deepEqual(log, [
        'getItem',
        'yomi-training:v1',
        ...(raw === null ? ['setItem', 'yomi-training:v1'] : []),
      ])
      a.equal(data.get('kazu-training:v1'), 'safe')
      if (raw !== null || fail) a.equal(data.get('yomi-training:v1'), raw)
    }
  }
})
test('U19 cache', () => {
  const html = require('node:fs').readFileSync('index.html', 'utf8')
  for (const m of html.matchAll(/\?v=([^"]+)/g))
    a.equal(m[1], html.match(/<small\s*>v([^<]+)/)[1])
})

test('S-2 invalid nested data never reaches setItem, even on pending recovery', () => {
  const row = { level: 3, graded: 7, correct: 6, date: '2024-02-29' }
  for (const change of [
    ...[null, {}, { level: 4 }, { level: '1' }, { date: '2026-02-29' },
      { correct: 8 }, { correct: -1 }, { graded: 11 }, { graded: 6.5 },
    ].map((bad) => (s) => s.recent.push(bad && Object.keys(bad).length ? { ...row, ...bad } : bad)),
    (s) => s.recent = Array(6).fill(row),
    (s) => s.collection.lastAwards.push(5),
    (s) => s.collection.owned.push('test-a', 'test-a'),
    (s) => s.game.runner.unlocked.push(-1),
    (s) => s.game.runner.stages[1] = { plays: 1, best: -1, cleared: true },
    (s) => delete s.types.pick.total,
    (s) => s.types.pick.last5 = [1, 2],
    (s) => s.days['2026-04-31'] = 1,
    (s) => s.words['test-word'] = { box: 5, due: row.date, correct: 0, seen: 1, misses: 2, looked: 0 },
  ]) {
    const s = fresh()
    s.collection.pendingLevel = 1
    s.recent = [row]
    change(s)
    const raw = JSON.stringify(s)
    a.throws(() => restore(raw))
    let writes = 0, warnings = 0
    const store = recordStore(() => ({
      getItem: () => raw, setItem: () => writes++,
    }), () => warnings++)
    a.equal(store.save(), false)
    a.equal(writes, 0)
    a.equal(warnings, 1)
  }
})
test('S-3 keep unknown IDs and two misses in one attempt', () => {
  const s = fresh()
  s.recent.push({ level: 3, correct: 0, graded: 7, date: '2024-02-29' })
  s.collection.owned.push('test-old')
  s.items['pick:test-old'] = { seen: 1, misses: 2, weak: true }
  s.words['test-old'] = { seen: 1, correct: 0, misses: 2, looked: 1, box: 0, due: '2026-12-16' }
  const old = structuredClone(s)
  delete old.types.pick.last5
  delete old.settings
  a.deepEqual(restore(JSON.stringify(old)), s)
})
