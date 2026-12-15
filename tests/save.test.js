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
