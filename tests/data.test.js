const test = require('node:test'),
  a = require('node:assert/strict')
const { load, validate, generate } = require('../tools/import')
const { beats, reading, size } = require('../text')
test('D0 sample sync and full check', () => {
  const s = load()
  validate(s)
  a.equal(
    generate(s),
    require('node:fs').readFileSync('data/material.js', 'utf8'),
  )
  validate(load('docs/materials'))
})
test('D1–12 reject damaged drafts', () => {
  for (const change of [
    (d) => d.words.push(d.words[0]),
    (d) => (d.sentences[0].text += '／'),
    (d) => (d.words[0].clue = '漢字'),
    (d) => (d.sentences[0].question.answer = 3),
    (d) => (d.words[0].wrong[0].target = 0),
    (d) => (d.splits[0].words[0] = 'test-missing'),
    (d) => (d.sentences[0].next.at = 12),
    (d, s) => s.blocks.pop(),
    (d, s) => (s.spare[0].again = false),
    (d, s) => s.questions[0].confirm.wrong.pop(),
    (d) => (d.stories[0].credit = 'なし'),
    (d) => (d.stories[0].totalScenes = 0),
  ]) {
    const d = load()
    change(d, d.stories[0].scenes[0])
    a.throws(() => validate(d))
  }
  const d = load()
  d.stories[0].scenes.length = 1
  validate(d)
  delete d.manifest.sample
  a.throws(() => validate(d))
})
test('E1 E24', () => {
  a.deepEqual(
    'きっぷ きゃく しゅっぱつ きょうりゅう ロケット キャッチ ケーキ'
      .split(' ')
      .map((x) => beats(x).length),
    [3, 2, 4, 4, 4, 3, 3],
  )
  a.equal(size('｜お話《おはなし》を／ 読《よ》む。'), 6)
  a.equal(reading('走《はし》って'), 'はしって')
})
