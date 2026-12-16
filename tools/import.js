'use strict'
const fs = require('node:fs'),
  assert = require('node:assert/strict')
const { plain, reading, size, beats, wordKey, rubyPattern } = require('../text')
const unique = (xs) => assert(new Set(xs).size === xs.length, '重複 ' + xs)
const range = (i, min, max) =>
  assert(Number.isInteger(i) && i >= min && i <= max, '範囲外 ' + i)
const kana = (s) =>
  assert(typeof s === 'string' && /^[ぁ-ゖァ-ヺー]+$/u.test(s), String(s))
const clue = (s) =>
  assert(typeof s === 'string' && /^[ぁ-ゖァ-ヺー 、。]+$/u.test(s), String(s))
function marked(s) {
  assert(
    s &&
      !/(^／|／(?:$|[／。、」』]))|[<>&]/.test(s) &&
      !/[｜《》\p{Script=Han}々]/u.test(reading(s)),
    s,
  )
}
function three(xs) {
  assert(xs.length === 3 && xs.every((x) => typeof x === 'string' && x.length))
  unique(xs.map(plain))
}
function question(q) {
  three(q.choices)
  range(q.answer, 0, 2)
  ;[q.q, ...q.choices].forEach(marked)
}
function prefix(xs, parts) {
  three([parts[0], ...xs])
  xs.forEach((x) => assert(parts.join('').startsWith(x) && !x.includes('／')))
}
function sounds(w) {
  const b = beats(w.kana).map((t) =>
    t.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96)),
  )
  range(b.length, 2, 6)
  const groups = [
    'あかがさざただなはばぱまやゃらわ',
    'いきぎしじちぢにひびぴみり',
    'うくぐすずつづぬふぶぷむゆゅる',
    'えけげせぜてでねへべぺめれ',
    'おこごそぞとどのほぼぽもよょろ',
  ]
  function match(tag, i) {
    if (tag === 'sokuon') return b[i] === 'っ'
    if (tag === 'youon') return /[ゃゅょ]$/.test(b[i])
    if (tag !== 'chouon' || !i) return false
    const g = groups.findIndex((s) => s.includes(b[i - 1].at(-1)))
    return (
      b[i] === 'ー' || ['あ', 'い', 'う', 'いえ', 'うお'][g]?.includes(b[i])
    )
  }
  unique(w.tags)
  assert(w.tags.length)
  for (const tag of w.tags)
    assert(
      b.some((_, i) => match(tag, i)),
      w.kana,
    )
  for (const tag of ['sokuon', 'youon'])
    assert.equal(
      w.tags.includes(tag),
      b.some((_, i) => match(tag, i)),
    )
  if (b.includes('ー')) assert(w.tags.includes('chouon'))
  for (const x of w.wrong) {
    kana(x.text)
    range(x.target, 0, b.length - 1)
    assert(w.tags.includes(x.focus) && match(x.focus, x.target), w.kana)
  }
}
const confirmedParts = require('./confirmed-parts.json')

// 一字のルビは完全一致。熟語の一括ルビは位置の矛盾だけを拒否し、境界は人が確認する。
function checkPart(word, { text, yomi }, report) {
  assert(typeof text === 'string' && /^\p{Script=Han}$/u.test(text), word)
  kana(yomi)
  let uncertain = false
  for (const [, a, b, c, d] of word.matchAll(rubyPattern)) {
    const base = a || c, sound = b || d
    const chars = Array.from(base)
    if (base === text && sound === yomi) return
    if (base === text || sound === yomi || !sound.includes(yomi)) continue
    for (const [i, char] of chars.entries()) {
      if (char !== text) continue
      if (i === 0 && !sound.startsWith(yomi)) continue
      if (i === chars.length - 1 && !sound.endsWith(yomi)) continue
      uncertain = true
    }
  }
  assert(uncertain, word + ' と part が不一致 ' + text + '＝' + yomi)
  if (!confirmedParts.some(([w, t, y]) => w === word && t === text && y === yomi))
    report(word + ' の ' + text + '＝' + yomi)
}
function validate({ manifest, words, splits, sentences, stories }, report = console.warn) {
  unique(
    [
      ...words,
      ...splits,
      ...sentences,
      ...stories,
      ...stories.flatMap((s) => s.scenes),
    ].map((x) => {
      assert(
        /^[a-z0-9-]+$/.test(x.id) &&
          !x.id.startsWith('test-') &&
          x.id !== 'constructor',
      )
      return x.id
    }),
  )
  for (const w of words) {
    kana(w.kana)
    clue(w.clue)
    three([w.kana, ...w.wrong.map((x) => x.text)])
    sounds(w)
  }
  for (const s of splits) {
    const parts = s.words.map((id) => words.find((w) => w.id === id).kana)
    unique(s.words)
    assert.equal(parts.length, 3)
    prefix(s.firstWrong, parts)
    assert.equal(s.wrong.length, 2)
    unique([parts, ...s.wrong].map((xs) => xs.join('／')))
    for (const xs of s.wrong)
      assert(
        xs.length === 3 && xs.every(Boolean) && xs.join('') === parts.join(''),
      )
  }
  for (const s of sentences) {
    const parts = s.text.split('／'),
      n = s.next
    ;[s.text, ...s.wrongBreaks, ...s.firstWrong, ...n.wrong].forEach(marked)
    range(parts.length, 2, 6)
    range(size(s.text), 15, 45)
    unique([s.text, ...s.wrongBreaks])
    assert.equal(s.wrongBreaks.length, 2)
    for (const x of s.wrongBreaks)
      assert.equal(x.replaceAll('／', ''), parts.join(''))
    prefix(s.firstWrong, parts)
    range(s.cue, 0, parts.length - 1)
    range(n.at, 1, parts.length - 1)
    three([parts[n.at], ...n.wrong])
    question(n.support)
    question(s.question)
  }
  for (const story of stories) {
    range(story.totalScenes, Math.max(1, story.scenes.length), 9999)
    if (manifest.sample !== true)
      assert.equal(story.totalScenes, story.scenes.length)
    assert(['classic', 'retold', 'original'].includes(story.kind))
    if (story.kind === 'classic')
      for (const k of 'author died aozoraId card base baseParent input changes checked'.split(
        ' ',
      ))
        assert(story.source[k])
    if (story.kind === 'retold') assert(story.credit.includes('再話'))
    ;[story.title, story.credit, story.talk].forEach(marked)
    const past = []
    for (const scene of story.scenes) {
      const { words, spare, questions, blocks, recap } = scene,
        lines = blocks.flat()
      if (recap) marked(recap)
      assert(
        words.length === 3 &&
          spare.length === 2 &&
          blocks.length === 3 &&
          questions.length === 2,
      )
      blocks.forEach((b) => range(b.length, 1, 3))
      lines.forEach(marked)
      range(lines.length, 5, 9)
      range(size(lines.join('')), 120, 240)
      past.push(...lines)
      const all = [...words, ...spare]
      unique(all.map(wordKey))
      unique(all.map((w) => w.meaning))
      for (const w of all) {
        marked(w.word)
        kana(reading(w.word))
        clue(w.meaning)
        if (spare.includes(w)) assert(!('again' in w))
        assert(
          (spare.includes(w) || w.again === true ? past : lines).some((l) =>
            l.includes(w.word),
          ),
          w.word,
        )
        const base = plain(w.word)
        assert(
          w.phrase.includes(base) &&
            !/[\p{Script=Han}々<>&《》]/u.test(w.phrase.replace(base, '')),
          w.phrase,
        )
        three([reading(w.word), ...w.wrong])
        w.wrong.forEach(kana)
        if (w.part) {
          const p = w.part
          checkPart(w.word, p, (msg) => report('要確認 ' + scene.id + ' ' + msg))
          three([p.yomi, ...p.wrong])
          p.wrong.forEach(kana)
        }
      }
      function refs(arr) {
        range(arr.length, 1, 2)
        return arr.map(({ block: b, sentence: i }) => {
          range(b, 0, 2)
          range(i, 0, blocks[b].length - 1)
          return blocks.slice(0, b).flat().length + i
        })
      }
      for (const q of questions) {
        question(q)
        assert(['fact', 'reason', 'order', 'refer', 'cause'].includes(q.kind))
        const e = refs(q.evidence),
          c = q.confirm
        unique(e)
        assert(refs(c.answer).every((i) => e.includes(i)))
        const groups = [c.answer, ...c.wrong].map(refs)
        unique(groups.flat())
        three(
          groups.map((g) => {
            if (g.length === 2) assert.equal(g[1], g[0] + 1)
            return g.map((i) => lines[i]).join('')
          }),
        )
      }
    }
  }
}
function load(dir = 'docs/materials/samples') {
  const get = (file) => {
    const obj = JSON.parse(fs.readFileSync(dir + '/' + file, 'utf8'))
    assert.equal(obj.format, 1)
    return obj
  }
  const manifest = get('manifest.json'),
    { words, splits } = get(manifest.words)
  const { sentences } = get(manifest.sentences)
  const stories = manifest.stories.map((id) => {
    assert(/^[a-z0-9-]+$/.test(id))
    const { story } = get('stories/' + id + '.json')
    assert.equal(id, story.id)
    return story
  })
  return { manifest, words, splits, sentences, stories }
}
const generate = (d) =>
  '// Generated by node tools/import.js\nconst material = ' +
  JSON.stringify(d, null, 2) +
  ';\n'
if (require.main === module) {
  const d = load(
    process.argv.includes('--check-full') ? 'docs/materials' : undefined,
  )
  validate(d)
  if (!process.argv.includes('--check-full'))
    fs.writeFileSync('data/material.js', generate(d))
  console.log(
    d.words.length,
    d.sentences.length,
    d.stories.map((x) => x.scenes.map((s) => s.id)),
  )
}
module.exports = { load, validate, generate, checkPart }
