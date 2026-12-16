const test = require('node:test'),
  a = require('node:assert/strict')
const {
  fresh,
  restore,
  validState,
  changeWord,
  completeScene,
  nextScene,
} = require('../engine')
const {
  catalog,
  wordContext,
  dueWords,
  reviewScene,
  storyPlan,
  wordAt,
  confirmation,
} = require('../stories')
const { wordKey } = require('../text'),
  { stories } = require('../tools/import').load()
const dict = catalog(stories, wordKey),
  date = '2026-12-15',
  scene = stories[0].scenes[0]
test('E4 E15 E16 E25', () => {
  const s = fresh()
  const steps = storyPlan(scene, false, [], wordKey)
  a.deepEqual(
    steps.map((t) => t.type),
    [
      'wordReview',
      'wordReview',
      'wordPreview',
      'wordPreview',
      'wordPreview',
      'readBlock',
      'readBlock',
      'readBlock',
      'question',
      'question',
    ],
  )
  completeScene(s, stories[0], scene, date)
  for (const n of [0, 1, 5]) {
    for (const t of steps.slice(0, n)) changeWord(s, t.key, 1, date)
    const due = dueWords(s, dict, date)
    a.equal(due.length, n)
    a.equal(reviewScene(s, stories, due, wordKey).scene, scene)
    for (const again of [false, true]) {
      const plan = storyPlan(scene, again, due, wordKey)
      a.equal(new Set(plan.slice(0, 5).map((t) => t.key)).size, 5)
      a.equal(plan.filter((t) => t.type === 'wordReview').length, again ? 5 : 2)
    }
  }
  for (const sc of stories[0].scenes)
    for (const q of sc.questions) {
      const { answer, ordered } = confirmation(sc, q.confirm)
      a.equal(ordered.length, 3)
      a.ok(ordered.includes(answer))
    }
})
test('E12 E14 E26 S12', () => {
  const s = fresh(),
    key = wordKey(scene.words[0])
  for (let i = 0; i < 6; i++) changeWord(s, key, 0, date)
  const w = s.words[key]
  a.equal(w.box, 1)
  a.equal(w.due, '2026-12-16')
  for (const due of ['2026-12-19', '2026-12-26', '2027-01-16', null]) {
    changeWord(s, key, 0, w.due)
    a.equal(w.due, due)
  }
  a.equal(dueWords(s, dict, '2027-01-30').length, 0)
  a.deepEqual(restore(JSON.stringify(s)), s)
  w.due = date
  a.ok(!validState(s))
  w.due = null
  changeWord(s, key, 'lookup', date)
  a.equal(w.box, 4)
  a.equal(w.due, date)
  changeWord(s, key, 2, date)
  a.equal(w.box, 0)
  w.due = null
  a.ok(!validState(s))
})
test('E27 exact spelling, longest match', () => {
  const words = [
    '走《はし》',
    '走《はし》って',
    '舟《ふね》',
    '行《い》き先《さき》',
  ].map((word) => ({ word }))
  const map = catalog([{ scenes: [{ words, spare: [] }] }], wordKey)
  a.equal(wordAt('走《はし》って／くる', 0, 5, map), words[1])
  a.equal(wordAt('わたし舟《ぶね》に', 3, 5, map), undefined)
  a.equal(wordAt('行《い》き先《さき》', 5, 5, map), words[3])
})
test('S7 S11 incomplete story survives expansion', () => {
  const s = fresh(),
    story = { id: 'test-story', totalScenes: 3, scenes: [{ id: 'test-first' }] }
  completeScene(s, story, story.scenes[0], date)
  a.equal(s.stories[story.id].finishedDate, null)
  story.scenes.push({ id: 'test-second' }, { id: 'test-third' })
  const y = restore(JSON.stringify(s))
  a.deepEqual(s, y)
  for (const scene of story.scenes.slice(1)) {
    a.equal(nextScene(y, story), scene)
    completeScene(y, story, scene, date)
  }
  a.equal(y.stories[story.id].finishedDate, date)
})

test('A-1/A-3: completed scenes decide the context, not the review slot', () => {
  const s = fresh(), story = stories[0]
  const contexts = (sc, again = false) => storyPlan(sc, again, [], wordKey)
    .slice(0, 5).map((step) => wordContext(s, story, step.key, wordKey))
  a.deepEqual(contexts(scene), Array(5).fill('upcoming'))
  completeScene(s, story, scene, date)
  const before = structuredClone(s)
  a.deepEqual(contexts(story.scenes[1]), ['read', 'read', 'upcoming', 'upcoming', 'upcoming'])
  a.deepEqual(contexts(scene, true), Array(5).fill('read'))
  a.equal(wordContext(s, story, '旅人|りょじん', wordKey), 'other')
  a.deepEqual(s, before)
})

test('A-1: an earlier unread occurrence cannot hide a completed spare', () => {
  const word = { word: '空《そら》' }
  const story = { id: 'test-story', scenes: [
    { id: 'test-a', words: [word], spare: [] },
    { id: 'test-b', words: [], spare: [word] },
  ] }
  const s = fresh()
  const context = () => wordContext(s, story, wordKey(word), wordKey)
  completeScene(s, { ...story, id: 'test-other' }, story.scenes[1], date)
  a.equal(context(), 'upcoming')
  completeScene(s, story, story.scenes[1], date)
  a.equal(context(), 'read')
})
