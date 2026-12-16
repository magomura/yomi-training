'use strict'
function catalog(stories, key) {
  const words = new Map()
  for (const story of stories)
    for (const scene of story.scenes) {
      for (const x of [...scene.words, ...scene.spare]) {
        if (!words.has(key(x)))
          words.set(key(x), { x, source: scene, key: key(x) })
      }
    }
  return words
}
// 復習枠にも初めて読む言葉がある。同じ表記・読みなら読了済みの場面を優先する。
function wordContext(state, story, target, key) {
  const completed = state.stories[story.id]?.scenes
  let context = 'other'
  for (const scene of story.scenes) {
    if (![...scene.words, ...scene.spare].some((w) => key(w) === target)) continue
    if (completed?.[scene.id]) return 'read'
    context = 'upcoming'
  }
  return context
}
function dueWords(s, dict, date) {
  return Object.entries(s.words)
    .filter(([k, w]) => dict.has(k) && w.due !== null && w.due <= date)
    .sort(([, a], [, b]) => a.box - b.box || a.due.localeCompare(b.due))
    .map(([k]) => dict.get(k))
}
function reviewScene(s, stories, due, key) {
  const keys = new Set(due.map((w) => w.key))
  return stories
    .flatMap((story) =>
      story.scenes.map((scene) => ({
        scene,
        story,
        last: s.stories[story.id]?.scenes[scene.id]?.last,
        score: [...scene.words, ...scene.spare].filter((w) => keys.has(key(w)))
          .length,
      })),
    )
    .filter((r) => r.last)
    .sort((a, b) => b.score - a.score || a.last.localeCompare(b.last))[0]
}
function storyPlan(scene, again, due, key) {
  const preview = again
    ? []
    : scene.words.map((x) => ({
        type: 'wordPreview',
        x,
        key: key(x),
        source: scene,
      }))
  const used = new Set(preview.map((t) => t.key)),
    review = []
  const extras = [...(again ? scene.words : []), ...scene.spare].map((x) => ({
    x,
    key: key(x),
    source: scene,
  }))
  for (const entry of [...due, ...extras]) {
    if (used.has(entry.key)) continue
    review.push({ ...entry, type: 'wordReview' })
    used.add(entry.key)
    if (used.size === 5) break
  }
  return [
    ...review,
    ...preview,
    ...scene.blocks.map((x) => ({ type: 'readBlock', x })),
    ...scene.questions.map((x) => ({ type: 'question', x })),
  ]
}
function wordAt(sentence, pos, length, dict) {
  const text = sentence.replaceAll('／', '')
  let best
  for (const { x } of dict.values()) {
    const start = text.lastIndexOf(x.word, pos)
    if (start < 0 || start + x.word.length < pos + length) continue
    if (!best || x.word.length > best.word.length) best = x
  }
  return best
}
function confirmation(scene, c) {
  const order = (refs) => refs[0].block * 100 + refs[0].sentence
  const text = (refs) =>
    refs
      .map((r) => scene.blocks[r.block][r.sentence].replaceAll('／', ''))
      .join('')
  return {
    answer: text(c.answer),
    ordered: [c.answer, ...c.wrong]
      .sort((a, b) => order(a) - order(b))
      .map(text),
  }
}
if (typeof module !== 'undefined')
  module.exports = {
    catalog,
    wordContext,
    dueWords,
    reviewScene,
    storyPlan,
    wordAt,
    confirmation,
  }
