'use strict'
// 絵と案内は保存せず、持っているIDと回数から表示する。
const journey = (() => {
  const labels = ['すべて', '景色《けしき》', '発見《はっけん》', '記念品《きねんひん》', '本《ほん》だな']
  const places = [
    ['船出《ふなで》の港《みなと》', 'かずトレの 三日月《みかづき》の港《みなと》から、ことばの 海《うみ》へ！', '#a6dcec', '#3683aa'],
    ['朝《あさ》もやの 入《い》り江《え》', 'きりの むこうに、ちいさな しまが みえてきたよ。', '#f8dcc0', '#639eac'],
    ['かもめの岬《みさき》', 'かもめが くるり。かぜの みちを おしえてくれたよ。', '#95d6ed', '#277d9c'],
    ['とびうおの海《うみ》', 'なみを こえて、とびうおが ひかりの なかへ！', '#b2e7e6', '#17899c'],
    ['貝《かい》がらの浜《はま》', 'すなに のこった ちいさな もよう。だれの あしあとかな？', '#ffe3aa', '#2e9995'],
    ['夕《ゆう》やけの灯台《とうだい》', 'ひが しずむと、とうだいに あかりが ともるよ。', '#ee997c', '#586c98'],
    ['星《ほし》うつしの 入《い》り江《え》', 'そらにも うみにも ほしが いっぱい。', '#172644', '#365682'],
    ['ことばの島《しま》', 'よんだ ことばが あつまって、しまに なったよ。', '#8ad7e1', '#237d9d'],
  ].map(([name, text, sky, sea], i) => ({
    id: 'place-' + i, kind: 1, name, text, sky, sea, i,
    hint: '10ステップを ' + milestones[i] + 'かい',
  }))
  const rare = [
    ['手紙《てがみ》の 入《はい》ったびん', 'びんの なかに、ちいさな てがみ。どこから きたのかな？'],
    ['月《つき》をはこぶ海《うみ》がめ', 'こうらの うえで、おつきさまが ゆれているよ。'],
    ['うたう貝《かい》がら', 'みみに あてると、なみの うたが きこえるよ。'],
    ['金色《きんいろ》のいかり', 'ふねが ゆっくり やすめるように、うみの そこで ささえるよ。'],
  ].map(([name, text], i) => ({
    id: discoveries[i], kind: 2, name, text, hint: '10ステップの あと、ときどき であえるよ',
  }))
  const keepsakes = [
    ['lookup', 'しらべる虫《むし》めがね', 'ふりがなを 10かい しらべる', 'とまって たしかめると、よめる ことばが ふえるね。'],
    ['reread', 'もどり道《みち》のコンパス', 'よみなおして じぶんで 3かい せいかい', 'もどって よむと、こたえの てがかりが みえてくるね。'],
    ['book1', 'はじめての一冊《いっさつ》', 'おはなしを 1さつ よみおえる', 'さいごまで よめたね。本《ほん》だなで また あえるよ。'],
    ['three', '三《み》つ星《ぼし》の帆《ほ》', 'おなじ LEVEL で 3かい つづけて ぜんぶ いちどで せいかい', 'ていねいに よんだ しるし。ほに ほしが かがやくよ。'],
    ['listen', 'きいたよの貝《かい》がら', '「きいたよ」が 5かい', 'こえに だして よんだ おはなしが、かいがらに ひびくよ。'],
    ['days', '旅《たび》の日誌《にっし》', 'あわせて 10にち れんしゅう', 'すこしずつ すすんだ たびの きろくだよ。'],
  ].map(([id, name, hint, text]) => ({ id, kind: 3, name, hint, text }))
  const items = [...places, ...rare, ...keepsakes]
  const byId = new Map(items.map((item) => [item.id, item]))

  const boat = '<path fill="#fffdf0" d="M0 -50V-6H-36Z"/><path fill="#ffb55d" d="M5 -41V-6H29Z"/><path fill="#234a67" d="M-43 -2H37L26 10H-32Z"/><path fill="#eb7053" d="M0 -50v-12l20 6Z"/>'
  const shell = '<path d="M-7 14Q-36 -2 -19 -11Q-15 -23 -6 -17Q0 -26 7 -17Q18 -22 20 -10Q34 0 7 14Z" fill="#f69074"/><path d="M0 12V-16M-3 12L-15 -9M3 12L15 -9" stroke="#ffe4bd" stroke-width="3"/>'
  const bird = '<path d="M-16 0Q-5 -3 0 6Q5 -3 16 0" fill="none" stroke="#244863" stroke-width="3" stroke-linecap="round"/>'
  const star = '<path d="M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z" fill="#ffdc80"/>'
  const at = (x, y, art, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`
  function coast({ i, sky, sea }) {
    const night = i === 6
    const fish = '<path fill="#fff" d="M0 0q14 -16 33 -11Q24 6 0 0l-9 8 -3 -14Z"/><circle cx="24" cy="-7" r="2" fill="#21526a"/>'
    const scene = [
      '<path fill="#214965" d="M0 100h98v8H0zM19 108h7v26h-7zM72 108h7v19h-7z"/><path fill="#fff6db" d="M15 100V67h45v33Z"/><path fill="#d56448" d="M5 68l31 -24 35 24Z"/><path fill="#295368" d="M29 80h14v20H29Z"/>',
      '<path stroke="#fff" stroke-width="8" opacity=".56" d="M0 77H180M210 59H360M-20 51H116"/>',
      '<path fill="#486867" d="M226 69l49 60h85V41Z"/><path fill="#83a663" d="M215 75Q261 28 360 34v21Z"/>' + at(164, 43, bird, 1.4) + at(207, 24, bird),
      at(211, 84, fish, 1.35) + at(269, 59, fish) + at(290, 90, fish, .6),
      '<path fill="#fff2cb" d="M119 164Q192 125 261 127T360 104V164Z"/>' + at(288, 145, shell, .8),
      '<path fill="#31495b" d="M216 129Q285 82 360 99v40Z"/><path fill="#fff0d5" d="M278 107l9 -65h18l9 65Z"/><path fill="#c9554c" d="M283 70h26l2 13h-30ZM278 42l18 -17 18 17Z"/><path fill="#fff794" d="M287 45h18v12h-18Z"/><path fill="#fffac5" opacity=".52" d="M287 45v12L180 73V29Z"/>',
      Array.from({ length: 20 }, (_, j) => at(14 + (j * 79) % 337, 10 + (j * 37) % 65, star, j % 3 ? .35 : .8)).join('') + at(212, 123, star) + at(265, 141, star, .6),
      '<ellipse cx="278" cy="111" rx="74" ry="12" fill="#ffdc92"/><path fill="#865b42" d="M268 110q1 -38 24 -60q-13 26 -12 60Z"/><path fill="#21765c" d="M290 54q-28 -45 -62 -7l47 5q-33 5 -32 30l46 -24 35 25q2 -25 -26 -30l40 -10q-25 -23 -48 11Z"/>',
    ][i]
    return `<svg class="postcard" viewBox="0 0 340 220" aria-hidden="true">
      <rect width="340" height="220" fill="${sky}"/>
      <rect y="124" width="340" height="96" fill="${sea}"/>
      <g transform="translate(-10 28)">
      <path fill="${sky}" d="M0 0H360V164H0Z"/>
      <circle cx="${i === 5 ? 190 : 80}" cy="${i === 5 ? 73 : 40}" r="22" fill="${night ? '#fff7d5' : '#ffcd65'}"/>
      ${night ? '' : '<path fill="#fff" opacity=".78" d="M192 39q4 -11 17 -8q13 -24 33 0q15 -4 21 8Z"/>' + at(124, 22, bird, .55)}
      <path fill="${night ? '#203754' : '#588d8a'}" d="M0 65Q48 62 110 95Q232 100 360 57V112H0Z"/>
      <path fill="${sea}" d="M0 91H360V164H0Z"/>
      <path fill="#fff" opacity=".14" d="M0 128Q90 103 186 128T360 124V164H0Z"/>
      <path stroke="#fff" opacity=".65" stroke-linecap="round" stroke-width="3" d="M22 117h43m-21 23h18m17 9h50m76 -5h24m16 -35h27m-93 -9h14m105 48h33"/>
      ${scene}${at(i < 2 ? 203 : 128, 120, boat, 1.15)}
      <path fill="#fff" opacity=".14" d="M0 163H360V192H0Z"/>
      <path stroke="#fff" opacity=".5" stroke-width="3" stroke-linecap="round" d="M55 177h35m98 -9h47m37 12h24"/>
      </g>
    </svg>`
  }

  const book = '<path fill="#2c6389" d="M-33 -23H33V24H-33Z"/><path fill="#fffbea" d="M-29 -29Q-10 -29 0 -22Q10 -29 29 -29V15Q12 15 0 21Q-12 15 -29 15Z"/><path stroke="#d5ae71" stroke-width="2" d="M0 -22V20M-22 -15l14 3m-14 5 14 3m16 -8 14 -3M8 -4l14 -3"/>'
  const icons = {
    lock: '<path fill="none" stroke="#758c91" stroke-width="7" d="M-13 1v-13a13 13 0 0 1 26 0V1"/><rect x="-23" y="-5" width="46" height="35" rx="7" fill="#758c91"/><circle cy="11" r="5" fill="white"/>',
    'rare-0': '<g transform="rotate(28)"><path fill="#4da7ab" d="M-9 -33H9v17Q21 -13 21 -3V30H-21V-3Q-21 -13 -9 -16Z"/><path fill="#ffedbf" d="M-16 0h32v21h-32Z"/><path fill="none" stroke="#c76b48" stroke-width="2" d="M-16 1L0 13L16 1"/><path fill="#875131" d="M-7 -40H7v10H-7Z"/></g>',
    'rare-1': '<circle cy="-13" r="24" fill="#ffd26f"/><path fill="#338581" d="M-23 0Q-48 -11 -37 8L-28 14Q-34 36 -13 18H8Q22 37 23 13Q42 8 36 0Q32 -6 23 3Z"/><ellipse cy="5" rx="25" ry="14" fill="#1d5d61"/><circle cx="32" r="2" fill="white"/>',
    'rare-2': at(0, 4, shell, 1.35) + at(31, -24, star),
    'rare-3': '<g fill="none" stroke="#cc8128" stroke-width="7"><circle cy="-24" r="8"/><path d="M0 -16V29M-19 -7H19M-29 5Q0 53 29 5"/></g><path fill="#cc8128" d="M-36 -1v17l16 -12ZM36 -1v17L20 4Z"/>',
    lookup: '<path stroke="#b86a2c" stroke-width="11" stroke-linecap="round" d="M6 9L30 33"/><circle cx="-8" cy="-9" r="23" fill="#a3e1ee" stroke="#205077" stroke-width="6"/>' + at(-14, -15, star),
    reread: '<circle r="32" fill="#fcf6d9" stroke="#c48b45" stroke-width="6"/><path fill="#d45f45" d="M-8 -7L18 -24L8 7Z"/><path fill="#245273" d="M8 7L-18 24L-8 -7Z"/>',
    book1: book + at(16, -4, star, 1.25),
    three: at(0, 22, boat, .85) + at(-24, -23, star) + at(2, -36, star) + at(25, -22, star),
    listen: at(0, 3, shell, 1.6) + at(24, -23, star),
    days: '<rect x="-26" y="-32" width="52" height="64" rx="5" fill="#296482"/><path stroke="#ffda84" stroke-width="4" d="M-16 -32V32M-3 13H16"/>' + at(5, -8, star, 1.5),
    book,
  }
  function picture(item, locked = false) {
    if (!locked && item.kind === 1) return coast(item)
    const icon = locked ? 'lock' : item.id
    return `<svg class="postcard" viewBox="0 0 340 220" aria-hidden="true"><g transform="translate(-50 0) scale(2.445)">
      <rect width="180" height="90" fill="${locked ? '#ecf0ee' : '#deeff2'}"/>
      <circle cx="90" cy="45" r="40" fill="#ffffff90"/>
      ${at(90, 46, icons[icon])}${locked ? '' : at(38, 25, star) + at(145, 59, star, .75)}</g>
    </svg>`
  }
  const openAlbum = '<button id="album">コレクションを 見《み》る →</button>'
  function homeCard() {
    const c = state.collection
    const owned = places.filter((item) => c.owned.includes(item.id))
    const next = places.find((item) => !c.owned.includes(item.id))
    const laps = Math.max(0, c.completed - milestones.at(-1))
    const current = next ? owned.at(-1) : places[(places.length - 1 + laps) % places.length]
    const message = !next ? 'すべての 景色《けしき》を めぐる 旅《たび》だよ。'
      : c.completed >= milestones[next.i] ? 'つぎの 10ステップで、これまでの ぶんも 見《み》つかるよ。'
      : 'つぎの 景色《けしき》まで、あと ' + (milestones[next.i] - c.completed) + 'かい'
    return `<section class="voyage">
      <p class="eyebrow">ことばの 海《うみ》の 旅《たび》</p>
      ${coast(current || places[0])}
      <h2>${current ? current.name : 'かずトレの 三日月《みかづき》の港《みなと》から<br>ことばの 海《うみ》へ！'}</h2>
      <p>${message}</p>${openAlbum}</section>`
  }
  function summary() {
    const awards = state.collection.lastAwards.map((id) => byId.get(id)).filter(Boolean)
    const catchUp = awards.some((item) =>
      item.kind === 1 && milestones[item.i] < state.collection.completed)
    return `<div class="finds">
      <h2>${awards.length ? '見《み》つけたよ！' : '旅《たび》が すすんだよ！'}</h2>
      ${catchUp ? '<p>これまでの ぶんも、見《み》つかったよ。</p>' : ''}
      ${awards.map((item) => `<div>${picture(item)}<span>${item.name}</span></div>`).join('')}
      ${run.newBook ? `<div>${picture({ id: 'book' })}<span>本《ほん》だなに「${run.story.title}」が ならんだよ。</span></div>` : ''}
      ${openAlbum}</div>`
  }

  function album(filter = 0) {
    const entries = items.filter((x) => !filter || x.kind === filter)
    const books = material.stories.filter((s) => !s.retired && state.stories[s.id]?.finishedDate)
    const shelf = books.map((story, i) => {
      const record = state.stories[story.id]
      return `<button class="tile book" data-shelf="${i}">
        ${picture({ id: 'book' })}${record.readThrough ? '<span class="ribbon" aria-label="しおり"></span>' : ''}
        <span>${story.title}</span><small>${record.finishedDate}</small></button>`
    }).join('')
    const cards = entries.map((item) => {
      const locked = !state.collection.owned.includes(item.id)
      return `<button class="tile" data-item="${item.id}" ${locked ? 'disabled' : ''}>
        ${picture(item, locked)}<span>${locked ? item.hint : item.name}</span></button>`
    }).join('')
    show(`<button id="back" class="text-button">← ホームへ</button>
      <h1>コレクション</h1>
      <nav class="filters">${labels.map((label, i) =>
        `<button data-filter="${i}" aria-pressed="${i === filter}">${label}</button>`).join('')}</nav>
      ${cards ? `<div class="tiles">${cards}</div>` : ''}
      ${!filter || filter === 4 ? `<h2 class="shelf">本《ほん》だな</h2>
        ${shelf ? `<div class="tiles">${shelf}</div>` : '<p>さいごまで 読《よ》んだ お話《はなし》が ならぶよ。</p>'}` : ''}`)
    $('#back').onclick = home
    for (const b of document.querySelectorAll('[data-filter]'))
      b.onclick = () => album(Number(b.dataset.filter))
    for (const b of document.querySelectorAll('[data-item]:enabled'))
      b.onclick = () => {
        const item = byId.get(b.dataset.item)
        show(`<section class="voyage">${picture(item)}<h1>${item.name}</h1>
          <p>${item.text}</p><button id="back">コレクションへ</button></section>`)
        $('#back').onclick = () => album(filter)
      }
    for (const b of document.querySelectorAll('[data-shelf]'))
      b.onclick = () => readBook(books[b.dataset.shelf])
  }

  function readBook(story) {
    const reader = { dict: catalog([story], wordKey), looked: new Set() }
    const lines = []
    const pages = story.scenes.map((scene, i) => {
      const body = scene.blocks.map((block) => block.map((line) => {
        const index = lines.push(line) - 1
        return `<span data-line="${index}"></span>`
      }).join('')).map((block) => `<p>${block}</p>`).join('')
      return `<section><h2>${i + 1}場面《ばめん》め</h2>${body}</section>`
    }).join('')
    show(`<button id="back" class="text-button">← コレクションへ</button>
      <h1>${story.title}</h1><p>${story.credit}</p>
      ${story.source ? '<details><summary>お話《はなし》の もと</summary><p id="source"></p></details>' : ''}
      <article class="passage">${pages}</article>
      <section><h2>お話《はなし》 してみよう</h2><p>${story.talk}</p>
      <button id="done">さいごまで 読《よ》んだ</button>
      <button id="return">コレクションへ</button></section>`)
    if (story.source) {
      const { author, card, base, changes, checked } = story.source
      $('#source').textContent = [author, card, base, changes, checked].join('\n')
    }
    const nodes = [...document.querySelectorAll('[data-line]')]
    const parts = lines.map((line) => annotated(line, true, reader, 2))
    nodes.forEach((node, i) => { node.innerHTML = parts[i].html })
    $('article').onclick = (event) => {
      const target = event.target.closest('[data-lookup]')
      if (!target) return
      const index = target.closest('[data-line]').dataset.line
      reader.looked.add(parts[index].refs[target.dataset.lookup].key)
      for (const node of nodes) {
        const row = parts[node.dataset.line]
        for (const button of node.querySelectorAll('[data-lookup]')) {
          if (reader.looked.has(row.refs[button.dataset.lookup].key)) {
            button.querySelector('rt').hidden = false
            button.replaceWith(button.firstChild)
          }
        }
      }
      nodes[index].tabIndex = -1
      nodes[index].focus({ preventScroll: true })
    }
    $('#back').onclick = $('#return').onclick = () => album(4)
    $('#done').onclick = (event) => {
      event.currentTarget.disabled = true
      state.stories[story.id].readThrough++
      save()
      album(4)
    }
  }
  return { homeCard, summary, album }
})()
