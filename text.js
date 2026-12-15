'use strict'
const rubyPattern =
  /｜([^｜《》／]+)《([ぁ-ゖァ-ヺー]+)》|([\p{Script=Han}々]+)《([ぁ-ゖァ-ヺー]+)》/gu
const plain = (s) => s.replace(rubyPattern, '$1$3').replaceAll('／', '')
const reading = (s) => s.replace(rubyPattern, '$2$4').replaceAll('／', '')
const size = (s) => Array.from(plain(s).replace(/\s/g, '')).length
const beats = (s) => s.match(/.[ゃゅょャュョぁぃぅぇぉァィゥェォ]?/gu) || []
const wordKey = (w) => plain(w.word) + '|' + reading(w.word)
if (typeof module !== 'undefined')
  module.exports = { plain, reading, size, beats, wordKey, rubyPattern }
