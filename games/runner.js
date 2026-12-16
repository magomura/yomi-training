'use strict'
window.YomiGames ||= {}
window.YomiGames.runner = (() => {
  const titles = [
    '',
    'しおかぜの みなと',
    'ゆうなぎの 灯台《とうだい》',
    '北風《きたかぜ》と 太陽《たいよう》の 道《みち》',
  ]
  const at = (x, y, art, scale = 1) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`
  const boat = `<path d="M-34 -16H38Q29 0 14 0H-19Z" fill="#164968"/>
    <path d="M-34 -16H38L33 -10H-31Z" fill="#e76435"/>
    <path d="M-1 -17V-76" stroke="#285575" stroke-width="4"/>
    <path d="M-4 -67L-32 -21H-4Z" fill="ivory" stroke="#36799c" stroke-width="2"/>
    <path d="M3 -59L30 -21H3ZM-2 -76L-24 -69L-2 -63Z" fill="#ef6939"/>
    <path d="M4 -44H13L18 -37H4Z" fill="#ffdb82"/>
    <path d="M-43 1H24M-58 -6H-42" stroke="white" stroke-width="4" stroke-linecap="round"/>`
  const star = `<path fill="#ffd748" stroke="#a95b1d" stroke-width="3" stroke-linejoin="round"
    d="M0 -22L7 -7L23 -5L11 7L14 22L0 14L-14 22L-11 7L-23 -5L-7 -7Z"/>
    <path d="M0 -14L-5 -3L-13 -2" fill="none" stroke="ivory" stroke-width="3"/>`
  const cloud = '<path d="M0 0q10 -25 34 -18q26 -47 63 -4q26 -8 41 22Z" fill="white" opacity=".8"/>'
  const lighthouse = `<path d="M-95 4Q-33 -42 76 -11L106 4" fill="#345571"/>
    <path d="M-26 -16L-15 -121H15L26 -16Z" fill="ivory"/>
    <path d="M-22 -54H22L20 -74H-20ZM-23 -122L0 -145L23 -122Z" fill="#ce5649"/>
    <path fill="#ffdf74" stroke="#305478" stroke-width="5" d="M-13 -121H13V-98H-13Z"/>
    <path fill="#fff4ad" opacity=".48" d="M-14 -117L-167 -145V-76L-14 -104Z"/>`
  const tree = `<path d="M0 0Q0 -21 16 -60" fill="none" stroke="#855239" stroke-width="8"/>
    <path fill="#37876b" d="M-11 -31Q-31 -63 8 -83Q35 -109 75 -82Q47 -79 43 -55Q21 -25 -11 -31Z"/>
    <path fill="#7fb959" d="M-8 -63Q20 -107 75 -82Q39 -82 25 -66Z"/>`
  function scene(stage) {
    const field = stage === 3
    const sunset = stage === 2
    const sky = sunset ? '#f3ad94' : field ? '#b6dedd' : '#a6dff3'
    const sea = sunset ? '#677fac' : '#2889af'
    const detail = field
      ? at(414, 244, tree, 0.65) +
        at(605, 242, tree, 1.2) +
        '<path fill="none" stroke="white" stroke-width="4" stroke-linecap="round" d="M380 111h94q28 0 19 -16q-9 -12 -19 0M437 124h84q32 0 49 13M12 160h71q39 0 28 -23q-11 -14 -24 0"/>'
      : sunset
        ? at(538, 238, lighthouse)
        : at(560, 238, lighthouse, 0.68) + at(475, 242, boat, 0.53) + at(316, 249, boat, 0.37)
    const land = field
      ? `<path fill="#8ebf61" d="M0 230Q150 177 341 227T720 206V410H0Z"/>
      <path fill="#ffdf99" d="M322 219Q558 236 361 263Q261 282 720 274V350H0V283Q56 261 311 256Q509 234 322 219Z"/>
      <path fill="#efb970" d="M0 322H720V346H0Z"/>`
      : `<path fill="${sea}" d="M0 229H720V410H0Z"/>
      <path fill="${sunset ? '#a198b0' : '#50b6c7'}" d="M0 247q90 -13 180 0t180 0t180 0t180 0V313H0Z"/>
      <path fill="none" stroke="#fff" opacity=".6" stroke-width="4" d="M23 265h76m52 -17h80m117 12h82m80 4h150"/>`
    const stripe = field
      ? '<path fill="#538e50" d="M16 389l-7 -19 15 10 8 -18 -1 27ZM101 365l-7 -16 14 8 7 -15 -1 23Z"/><circle cx="63" cy="369" r="5" fill="#fff3b5"/>'
      : '<path fill="none" stroke="#b4e7ed" stroke-width="5" stroke-linecap="round" opacity=".68" d="M9 370h42m27 -19h21m5 39h29"/>'
    return `<rect width="720" height="410" fill="${sky}"/>
      <circle cx="${sunset ? 225 : 570}" cy="${sunset ? 153 : 82}" r="${sunset ? 66 : 48}" fill="#ffdc78"/>
      <g class="clouds">${[34, 298, 754, 1018].map((x, i) => at(x, i % 2 ? 60 : 101, cloud, i % 2 ? 0.73 : 1)).join('')}</g>
      <path d="M0 206Q83 153 191 207Q317 142 447 218Q592 135 720 199V302H0Z" fill="${sunset ? '#ac7790' : '#71b5ad'}"/>
      ${land}${detail}
      <path d="M0 320H720" stroke="#fff7de" stroke-width="5"/>
      <g class="ripples">${Array.from({ length: 6 }, (_, i) => at(144 * i, 0, stripe)).join('')}</g>`
  }
  const svg = (body) => `<svg viewBox="0 0 720 410" aria-hidden="true">${body}</svg>`
  function preview(stage) {
    return svg(scene(stage) + at(144, 320, boat, 1.6) + at(305, 160, star, 1.3))
  }
  const avatars = ['🐱 ミケ', '🐧 ペン', '🐰 モモ']
  const points = (r) => (r.stars + r.combo + r.defeated + (r.chest ? 5 : 0)) * 100
  const format = (n) => n.toLocaleString('ja-JP')
  // ゲームは描画と判定だけを担当し、通常コース終了時の保存は呼び出し側に任せる。
  let pause = () => {}
  let stop = () => {}
  function start(
    container,
    { stage, bonus, reducedMotion: still, player = 0, onCourseEnd },
    onEnd,
  ) {
    const $ = (s) => container.querySelector(s)
    container.innerHTML = `<div id="sea"><canvas width="1920" height="1040" aria-label="ほしあつめ"></canvas>
 <div id="overlay" hidden><b id="flag"></b><h1></h1><p id="note"></p><div id="buttons"><button id="go"></button><button id="alt" hidden>ホームへ</button></div></div></div>
 <div id="controls"><button id="wave"><kbd>X</kbd><span id="waveText">ほしのウェーブ</span></button><button class="jump" id="jump"><kbd>Space</kbd>ジャンプ ・ ２だん</button></div><p class="gameGuide"></p>`
    const c = $('canvas').getContext('2d'),
      W = 960,
      H = 520,
      X = 154,
      Y = 394,
      PI = Math.PI
    const ocean = $('#sea'),
      go = $('#go'),
      jump = $('#jump'),
      alt = $('#alt')
    const events = new AbortController()
    const on = (el, name, fn) => el.addEventListener(name, fn, { signal: events.signal })
    let chestTaken = false,
      finished = false
    const stats = () => ({
      stars: score,
      combo: best,
      defeated: knocked,
      gates: broken,
      chest: chestTaken,
    })
    const ink = '#10294b',
      milk = '#fffcde',
      gold = '#ffdc44',
      red = '#e84846'
    const sin = Math.sin,
      cos = Math.cos
    function fill(col) {
      c.fillStyle = col
      c.fill()
    }
    function stroke(col, w) {
      c.strokeStyle = col
      c.lineWidth = w
      c.stroke()
    }
    function circle(x, y, r, col, ry = r, edge = '', w = 3) {
      c.beginPath()
      c.ellipse(x, y, r, ry, 0, 0, PI * 2)
      fill(col)
      if (edge) stroke(edge, w)
    }
    function box(x, y, w, h, r, col) {
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      fill(col)
    }
    function path(d, col, edge, w = 3) {
      const p = new Path2D(d)
      if (col) {
        c.fillStyle = col
        c.fill(p)
      }
      if (edge) {
        c.lineWidth = w
        c.strokeStyle = edge
        c.stroke(p)
      }
    }
    function put(x, y, s, angle, fn) {
      c.save()
      c.translate(x, y)
      c.scale(s, s)
      c.rotate(angle)
      fn()
      c.restore()
    }
    function text(t, x, y, size, col = 'white', align = 'center', outline = 0) {
      c.font = '900 ' + size + 'px "Yu Gothic",system-ui,sans-serif'
      c.textAlign = align
      c.textBaseline = 'middle'
      if (outline) {
        c.lineWidth = outline
        c.strokeStyle = ink
        c.strokeText(t, x, y)
      }
      c.fillStyle = col
      c.fillText(t, x, y)
    }
    function grad(y, h, a, b) {
      let g = c.createLinearGradient(0, y, 0, h)
      g.addColorStop(0, a)
      g.addColorStop(1, b)
      return g
    }
    function star(x, y, r, angle = 0) {
      put(x, y, r / 20, angle, () => {
        path(
          'M0 -23L7 -8L24 -6L12 6L15 22L0 14L-15 22L-12 6L-24 -6L-7 -8Z',
          '#ffbd16',
          '#fff9cb',
          5,
        )
        path('M0 -22L7 -8L23 -6L0 3L-15 20L-11 6L-23 -6L-7 -8Z', '#ffe951')
        path('M-10 -4L-4 -5L0 -13', null, 'white', 3)
      })
    }
    function eye(x, y, size, dx = 0) {
      circle(x, y, size, 'white', size * 1.13)
      circle(x + dx, y + 1, size * 0.57, ink, size * 0.74)
      circle(x + dx + 1, y - 2, size * 0.19, 'white')
    }
    function cat(t) {
      path(
        'M-38 -2L-16 -21L-6 -39L4 -16Q20 -13 29 -16L41 -33L43 0Q45 21 22 23L-15 22Z',
        '#fff3d5',
        ink,
        4,
      )
      path('M-16 -19L-7 -35L-3 -17ZM31 -15L40 -28L39 -8Z', '#fc9982')
      circle(13, 3, 29, '#fff7df', 20)
      circle(1, 4, 3.6, ink, 5)
      circle(26, 2, 3.6, ink, 5)
      path('M10 8q3 6 7 0', null, ink, 2.5)
      circle(-6, 10, 4, '#f98972', 2)
      circle(33, 8, 4, '#f98972', 2)
      path('M-8 -22Q-19 -31 -8 -38Q-6 -48 6 -44Q19 -47 23 -35Q33 -29 22 -21Z', 'white', ink, 3)
      path('M-9 -25L24 -27L24 -17L-7 -15Z', '#187ba0', ink, 2)
      circle(8, -21, 4, gold)
      path('M-10 15L-42 4L-31 14L-48 21L-10 23Z', '#fa5754', ink, 3)
      path('M-46 15Q-3 21 51 8L35 35Q3 47 -31 36Z', '#15749e', ink, 4)
      path('M-44 18Q0 24 48 11L43 21Q-6 34 -39 25Z', '#ff9f38')
      circle(12, 30, 5, gold)
      circle(-11, 32, 4, gold)
    }
    function crab(t) {
      for (const sign of [-1, 1]) {
        c.save()
        c.scale(sign, 1)
        for (let j = 0; j < 3; j++)
          put(23, 0, 1, sin(t * 12 + j) * 0.16, () =>
            path(
              'M0 0Q' + (25 - j * 6) + ' ' + (j * 9 - 10) + ' ' + (19 - j * 5) + ' 21',
              null,
              '#932942',
              5,
            ),
          )
        put(34, -16, 1, sin(t * 7) * 0.38, () =>
          path('M-12 12Q-20 -4 -6 -19L1 -7L12 -19Q26 5 0 13Z', red, '#8f2b42', 3),
        )
        c.restore()
      }
      circle(0, 2, 32, '#fe6044', 24, '#8f2b42', 4)
      circle(0, 12, 20, '#ff905b', 10)
      eye(-13, -8, 10, -2)
      eye(12, -8, 10, -2)
      path('M-24 -21L-5 -13M5 -13L23 -21M-5 9Q0 3 6 9', null, ink, 4)
    }
    function puff(t) {
      path('M23 0L51 -18L49 15Z', '#f77bba', ink, 3)
      for (let j = 0; j < 10; j++)
        put(0, 0, 1, (PI * j) / 5, () => path('M-9 -26L0 -46L10 -25Z', '#feabde', ink, 3))
      circle(0, 0, 33, '#974bc3', 33, ink, 4)
      circle(0, 13, 25, '#f493d0', 16)
      eye(-17, -4, 10, -3)
      eye(5, -4, 10, -3)
      circle(-8, 12, 6, ink, 5)
      path('M-26 -17L-11 -10M-2 -11L14 -20', null, ink, 4)
    }
    function arm(t) {
      path(
        'M-39 60Q-47 -24 -23 -95Q-12 -139 21 -145Q42 -145 34 -121Q7 -94 24 -23L43 60Z',
        '#be3973',
        ink,
        5,
      )
      path('M-4 60Q-34 -23 -8 -93Q3 -127 29 -136Q0 -99 22 -23L40 60Z', '#ff7382')
      for (let i = 0; i < 5; i++) circle(4 + i * 2, -89 + 29 * i, 8, '#ffcd8d', 6, '#ae3657', 2)
      path('M-14 -157L-5 -172M-34 -145L-52 -154', null, milk, 6)
    }
    function captain(t) {
      for (let i = 0; i < 5; i++)
        put((i - 2) * 32, 48, 1, sin(t * 2 + i) * 0.22, () =>
          path('M-22 -4Q-43 56 10 65Q42 61 29 36Q21 59 16 31L20 -5Z', '#bc316f', '#752153', 4),
        )
      circle(0, -4, 99, '#eb537f', 91, '#702354', 5)
      circle(-23, -55, 42, '#ff8595', 17)
      path('M-86 -51L-58 -137L-8 -101L49 -136L76 -66Z', '#263761', ink, 6)
      path('M-86 -51Q-10 -82 76 -66', null, '#ffae3c', 13)
      star(-10, -92, 15)
      eye(-51, -2, 23, -7)
      eye(8, -2, 23, -7)
      path('M-73 -31L-34 -13M-9 -12L36 -37', null, '#682449', 9)
      circle(-23, 36, 25, '#ff9d87', 20, '#952458', 4)
      circle(-27, 36, 12, '#641a46', 10)
    }
    function bg(t, wave) {
      if (!duel && stage === 2) wave = Math.max(1, wave)
      if (!duel && stage === 3) wave = 0
      const u = still ? 0 : t
      const g = grad(
        0,
        417,
        ['#1983d0', '#625bbe', '#242770'][wave],
        ['#9ff2e3', '#ffbf85', '#bd84d6'][wave],
      )
      c.fillStyle = g
      c.fillRect(0, 0, W, H)
      circle(695, 156, 83, '#fff9af33')
      circle(695, 156, 64, wave === 2 ? '#ffeada' : '#ffe497')
      if (wave === 2) {
        for (let i = 0; i < 38; i++)
          circle((i * 97) % 960, 60 + ((i * 71) % 205), (i % 3) + 1, '#ffe9aa')
      }
      for (let i = 0; i < 5; i++)
        put(
          ((i * 286 - u * 18 + 2400) % 1200) - 150,
          120 + ((i * 91) % 143),
          0.72 + (i % 3) * 0.24,
          0,
          () =>
            path('M0 0Q12 -31 44 -23Q65 -75 110 -37Q146 -42 159 -13Q185 -17 198 0Z', '#fff9ee77'),
        )
      for (let i = 0; i < 6; i++)
        put(((i * 282 - u * 37 + 5100) % 1500) - 245, 360, 0.7 + (i % 3) * 0.22, 0, () => {
          path(
            'M-96 0Q-41 -55 -10 -42Q42 -170 100 -93Q140 -46 168 -51L264 0Z',
            wave === 2 ? '#59468c' : '#326f99',
          )
          path('M-12 -39Q49 -161 100 -93Q46 -110 17 -32Z', '#62b9b0')
          path('M-68 0Q3 -62 49 -27Q136 -114 211 0Z', wave === 2 ? '#463974' : '#157985')
        })
      c.fillStyle = grad(354, 520, wave === 2 ? '#5551aa' : '#1dadd0', '#10416b')
      c.fillRect(0, 354, 960, 166)
      for (let i = 0; i < 28; i++)
        box(
          ((i * 179 - u * 75 + 4400) % 1100) - 65,
          362 + ((i * 43) % 65),
          18 + (i % 4) * 13,
          3,
          2,
          '#b4fdfa88',
        )
      if (!duel && stage === 2) {
        put(715, 355, 1, 0, () => {
          path('M-116 0Q-19 -56 98 0Z', '#253868')
          path('M-28 -11L-14 -144H14L28 -11Z', '#fff2ce')
          path('M-24 -54H24L21 -79H-21ZM-22 -145L0 -171L22 -145Z', '#e65348')
          box(-13, -144, 26, 22, 2, gold)
          path('M-14 -140L-190 -174V-75L-14 -126Z', '#fff89f66')
        })
      }
      if (!duel && stage === 3) {
        path('M0 313Q198 233 452 328T960 294V520H0Z', '#70af57')
        path(
          'M520 304Q788 346 531 363Q409 383 960 382V469H0V378Q89 356 491 351Q714 343 520 304Z',
          '#ffdb91',
        )
        for (let i = 0; i < 4; i++)
          put(
            ((i * 325 + 45 - u * 36 + 2600) % 1300) - 130,
            350 - (i % 2) * 30,
            1.13 - (i % 2) * 0.3,
            0,
            () => {
              path('M0 0Q0 -56 28 -78', null, '#87462a', 12)
              path(
                'M-8 -44Q-32 -90 22 -112Q50 -140 117 -109Q70 -92 77 -70Q51 -22 -8 -44Z',
                '#1d836d',
              )
              path('M-7 -89Q35 -148 117 -109Q80 -110 43 -86Z', '#a4cf58')
            },
          )
        path('M342 143h109q38 0 28 -24q-12 -17 -26 1M415 164h115q51 0 29 25', null, '#fff9', 6)
      }
      if (!duel && !still && mode === 'run' && t >= 31)
        put(884, 251, 0.81, sin(u * 3) * 0.06, () => captain(u))
    }
    function water(t) {
      if (!duel && stage === 3) {
        box(0, 431, W, 14, 0, '#cf9450')
        box(0, 445, W, 84, 0, '#278466')
        for (let i = 0; i < 14; i++)
          put(
            ((i * 85 + 26000 - (still ? 0 : t * 165)) % 1190) - 100,
            465 + (i % 3) * 15,
            1,
            0,
            () => path('M0 0l-9 -17 15 10 7 -13 -2 20Z', '#93ce5a'),
          )
        return
      }
      for (let j = 0; j < 3; j++) {
        c.beginPath()
        c.moveTo(0, H)
        for (let x = 0; x <= 975; x += 5)
          c.lineTo(x, 435 + j * 31 + sin(x * 0.034 + (still ? 0 : t * 4) + j * 3) * 6)
        c.lineTo(975, H)
        c.closePath()
        fill(['#19bace', '#0d86b3', '#125785'][j])
        stroke(['#c2fffa', '#65e4e8', '#52aacd'][j], 5)
      }
    }
    let duel = false,
      hp = 6,
      hitAt = -9,
      winAt = 0,
      tries = 0,
      inkHits = 0,
      missed = 0,
      clashes = {},
      report = null

    let round = 0,
      rank = 1,
      shift = -9,
      roundEnd = 0,
      lastError = '',
      lastWave = -1
    const names = ['', 'スミの うみ', 'あしと れんしゃ', 'スミの かべ']
    const colors = ['', '#86fdea', '#ffbd74', '#ff8bbc']
    function setupDuel() {
      hp = 6
      hitAt = -9
      winAt = tries = inkHits = missed = round = 0
      lastError = ''
      lastWave = -1
      nextVolley()
    }
    function nextVolley() {
      const prev = rank
      rank = hp > 4 ? 1 : hp > 2 ? 2 : 3
      const change = prev !== rank || !round
      if (change) shift = clock
      round++
      const speed = [0, 1.75, 1.52, 1.36][rank]
      let time = clock + speed + (change ? 1.36 : 0.32)
      items = []
      function add(kind, z, dt) {
        items.push({ kind, z, time, travel: speed, done: false })
        time += dt
      }
      const coin = Math.random() < 0.5
      const wave = lastWave === -1 ? Number(coin) : (lastWave + 1 + Number(coin)) % 3
      lastWave = wave
      const rest = () => 0.96 + Math.random() * 0.18
      if (rank === 1) {
        if (round === 1) add('low', 0, 1.52)
        else {
          add('high', 1, 1.24)
          add('low', 0, 1.34)
        }
        add('orb', round === 1 ? 124 : 236, 0)
      } else if (rank === 2) {
        if (wave === 1) add('high', 1, 1.08)
        add('arm', 0, 1.46)
        if (wave === 2) add('high', 1, 1.04)
        add('low', 0, 0.26)
        add('low', 0, 1.12)
        add('orb', hp === 4 ? 236 : 124, 0)
      } else {
        if (wave === 0) {
          add('arm', 0, 1.4)
          add('high', 1, rest())
          add('low', 0, 1.26)
        }
        if (wave === 1) {
          add('low', 0, rest())
          add('high', 1, rest())
          add('arm', 0, 1.46)
        }
        if (wave === 2) {
          add('high', 1, rest())
          add('low', 0, 0.27)
          add('low', 0, 1.08)
          add('high', 1, rest())
        }
        add('gate', hp === 2 ? 124 : 236, 0)
      }
      roundEnd = time + 0.63
    }
    function isStar(o) {
      return o.kind === 'orb' || o.kind === 'gate'
    }
    function flight(o) {
      const u = Math.max(0, (clock - o.time + o.travel) / o.travel)
      const y = Y - (o.z === 1 ? 128 : o.z)
      const f = Math.min(1, u * (isStar(o) ? 1 : 1.27))
      return {
        x: 750 - (750 - X) * u,
        y: o.kind === 'gate' || o.kind === 'arm' ? y : 265 + (y - 265) * f - sin(f * PI) * 30,
      }
    }
    function damage(o) {
      o.done = true
      if (clock < inv) return
      inv = clock + 0.56
      lastError = o.kind
      lives--
      inkHits++
      burst(X, Y - h, '#d08bff')
    }
    function duelTick() {
      if (winAt) {
        if (clock >= winAt + 1.95) finish()
        return
      }
      for (const o of items) {
        if (o.done) continue
        if (o.returned) {
          if (clock - o.returned >= 0.5) {
            o.done = true
            hp--
            hitAt = clock
            burst(758, 252, gold)
            if (!hp) {
              winAt = clock
              return
            }
          }
          continue
        }
        const { x, y } = flight(o)
        if (x < X - 57) {
          o.done = true
          if (isStar(o)) {
            missed++
            tries++
            lastError = o.kind
          }
          continue
        }
        if (isStar(o)) {
          const gap = Math.abs(y - Y + h)
          if (o.kind === 'gate' && Math.abs(x - X) < 23 && gap > 48) {
            missed++
            tries++
            damage(o)
          } else if (air && Math.hypot(x - X, gap) < (o.kind === 'gate' ? 35 : 47)) {
            tries++
            o.returned = clock
            o.start = { x, y }
            burst(x, y, gold)
          }
        } else if (Math.abs(x - X) < 46 && (o.kind === 'arm' ? h < 166 : Math.abs(Y - h - y) < 57))
          damage(o)
      }
      if (!lives) return finish()
      if (clock >= roundEnd) {
        if (tries >= 10) return finish()
        nextVolley()
      }
    }
    function inkWall(x, y) {
      for (const [a, b] of [
        [78, y - 82],
        [y + 82, 456],
      ]) {
        if (b - a < 10) continue
        box(x - 24, a, 48, b - a, 17, '#de91ff')
        box(x - 20, a + 4, 40, b - a - 8, 15, '#31134e')
        for (let k = a + 21; k < b - 10; k += 30) circle(x - 6, k, 5, '#9a57ae')
      }
      for (const dy of [-82, 82]) box(x - 31, y + dy - 4, 62, 8, 4, '#ffc44f')
    }
    function duelDraw() {
      const t = clock,
        u = still ? 0 : t,
        d = t - hitAt,
        won = hp === 0
      bg(t, 2)
      if (rank > 1) {
        c.fillStyle = rank === 2 ? '#bc443a2e' : '#870b5955'
        c.fillRect(0, 0, W, H)
      }
      const retreat = won ? Math.max(0, (d - 0.35) / 1.4) : 0
      const cy = 265 + sin(u * 2.6) * 9 + (still ? 0 : retreat * retreat * 300)
      put(
        793 + (still ? 0 : Math.max(0, 1 - d * 2) * 32),
        cy,
        1.21,
        still ? 0 : won ? retreat * 0.85 : -0.06 + sin(u * 2) * 0.035,
        () => {
          captain(u)
          if (rank > 1 && !won && d > 0.6) {
            path('M-83 -38L-33 -11M-9 -11L46 -42', null, '#49163f', 12)
            for (let n = 0; n < rank - 1; n++)
              put(81 + n * 13, -47 + n * 24, 0.72, 0, () =>
                path(
                  'M-15 0Q0 0 0 -15M6 -15Q6 0 20 0M20 6Q6 6 6 20M0 20Q0 6 -15 6',
                  null,
                  '#ffed87',
                  5,
                ),
              )
          }
          if (d < 0.6 || won) {
            for (const x of [-51, 8]) {
              circle(x, -2, 22, '#fff5cd')
              put(x, -2, 1, 0, () => path('M-10 -10L10 10M10 -10L-10 10', null, ink, 6))
            }
          }
        },
      )
      if (d < 0.64 && !won) text('ヒット！', 626, 132, 36, gold, 'center', 7)
      if (!won)
        for (const o of items) {
          if (o.done || t < o.time - o.travel) continue
          let { x, y } = flight(o)
          if (o.returned) {
            const a = (t - o.returned) * 2
            x = o.start.x + (762 - o.start.x) * a
            y = o.start.y + (264 - o.start.y) * a - sin(a * PI) * 72
            for (let i = 1; i <= 4; i++) circle(x - i * 15, y, i === 1 ? 12 : 9 - i, '#ffec98')
          }
          if (o.kind === 'arm') {
            put(x, 384, 1, 0, () => arm(u))
          } else if (isStar(o)) {
            if (o.kind === 'gate' && !o.returned) inkWall(x, y)
            circle(x, y, 37, '#ffdb4138', 37, '#fff2a0', 4)
            star(x, y, 24, sin(u * 5) * 0.15)
            if (!o.returned) {
              const tx = X,
                ty = Y - o.z
              c.save()
              c.setLineDash([6, 8])
              circle(tx, ty, 40, '#fff9b533', 40, '#ffe880', 3)
              c.restore()
              if (rank < 3 && x > tx + 150)
                text(o.z > 200 ? '２だん' : '１かい', tx, ty - 57, 24, milk, 'center', 6)
            }
          } else {
            put(x, y, 1, 0, () => {
              path('M0 -22L60 -16L39 -6L83 2L33 7L57 19L0 23Z', '#824bb2')
              circle(0, 0, 28, '#2d1147', 27, '#e695ff', 4)
              path('M-18 -8L-5 -2M4 -2L15 -8', null, '#ffa4f6', 5)
            })
          }
        }
      water(t)
      put(X, Y - h, 1, still ? 0 : air ? -v * 0.00036 : sin(t * 6) * 0.035, () => cat(u))
      particles = particles.filter((p) => t - p.t < 0.32)
      for (const p of particles) {
        const k = (t - p.t) / 0.32
        circle(p.x + cos(p.a) * k * 80, p.y + sin(p.a) * k * 72, 6 * (1 - k), p.col)
      }
      box(16, 15, 928, 57, 25, '#091e41e6')
      text('きみ', 38, 45, 22, 'white', 'left')
      text('♥'.repeat(lives) + '♡'.repeat(3 - lives), 105, 45, 34, '#ff8989', 'left')
      text(rank + ' / 3　' + names[rank], 402, 45, 24, colors[rank])
      text('タコせんちょう', 660, 45, 23)
      for (let i = 0; i < 6; i++)
        box(
          761 + i * 26 + Math.floor(i / 2) * 7,
          33,
          22,
          23,
          6,
          i < hp ? colors[3 - Math.floor(i / 2)] : '#465070',
        )
      if (t - shift < 1.14 && !won) {
        box(200, 149, 495, 135, 22, '#101d43ed')
        text('ROUND  ' + rank + '   /   3', 447, 184, 25, colors[rank])
        text(
          ['', 'ほしを はねかえせ！', 'れんしゃに ちゅうい！', 'すきまを ねらえ！'][rank],
          447,
          240,
          40,
          milk,
        )
      }
      const next = items.find((o) => !o.done && !o.returned)
      const hints = {
        arm: 'あしは ２だんジャンプ！',
        gate: 'かべの すきまに とびこもう！',
        low: 'スミだ！　ジャンプで よけよう',
        high: 'たかい スミは　そのまま くぐろう',
        orb: 'ジャンプで ほしを はねかえそう！',
      }
      const tip = next
        ? rank === 3 && next.kind !== 'gate'
          ? 'スミと あしを よけよう！'
          : hints[next.kind]
        : items.some((o) => o.returned && !o.done)
          ? 'はねかえした！'
          : d < 0.7
            ? 'あと ' + hp + 'かい！'
            : 'つぎの ほしを ねらおう！'
      text(won ? 'タコせんちょうに かった！' : tip, 420, 483, 26, milk, 'center', 6)
      if (!won) text('★ ' + round + ' / 10', 866, 483, 23, gold, 'center', 5)
      if (won) {
        if (!still)
          for (let i = 0; i < 68; i++)
            put((i * 149 + 37 * sin(d * 3 + i)) % 960, (43 * i + d * 228) % 580, 1, i + d * 5, () =>
              box(-5, -3, 11, 7, 2, [gold, '#ff6c91', '#79ffed'][i % 3]),
            )
        text('やったね！', 464, 198, 72, gold, 'center', 11)
        text('たこせんちょうの まけだ〜！', 459, 267, 26, 'white', 'center', 7)
      }
    }
    function pictureMedal() {
      const win = duel
        ? hp === 0
        : score === total && best === total && clock >= seconds && lives > 0 && !leaks
      put(735, 242, 1.18, 0, () => {
        for (let i = 0; i < 24; i++)
          put(0, 0, 1, (i * PI) / 12, () => path('M-8 -136L0 -164L8 -136Z', '#ffe38a99'))
        path(
          'M-76 52L-114 185L-58 163L-24 197L0 84L24 197L58 163L114 185L76 52Z',
          '#ef526a',
          ink,
          5,
        )
        circle(0, 0, 127, '#ef9b20', 127, ink, 6)
        circle(0, 0, 115, '#ffe492', 115, '#fff8c3', 5)
        circle(0, 0, 99, '#186387', 99, '#c0771f', 4)
        put(-3, 6, 1.45, -0.1, () => cat(0))
        star(0, -82, 24)
        star(-48, -63, 13)
        star(48, -63, 13)
        box(-127, 49, 254, 44, 10, gold)
        text(
          win ? (duel ? 'BOSS CLEAR' : 'PERFECT') : '★ ' + (duel ? 6 - hp : score) + ' ★',
          0,
          73,
          29,
          ink,
        )
      })
    }

    // 大群は高さやバリアに関係なくハートを1つ消費。虹の波面が届けば10匹まとめて撃退。
    const gateTimes = [10.72, 21.15, 32, 43.86]
    let walls = [],
      broken = 0,
      leaks = 0,
      rainTime = -9,
      scatter = [],
      wallWarning = -9
    function newWalls() {
      walls = gateTimes.map((time) => ({ time, done: false }))
      broken = leaks = 0
      rainTime = wallWarning = -9
      scatter = []
    }
    function nextWall() {
      return walls.find((w) => !w.done)
    }
    function gapTo(w) {
      return w.time - clock
    }
    function inRange(w) {
      return w && pos(w) <= 948 && pos(w) >= X
    }
    function wallTick() {
      const w = nextWall()
      if (!w) return
      const x = pos(w)
      if (
        pulse?.big &&
        pulse.born >= w.time - 2.9 &&
        x <= 948 &&
        pulse.x >= x - 38 &&
        pulse.x <= x + 58
      ) {
        w.done = true
        broken++
        rainTime = clock
        knocked += 10
        pulse.hits += 10
        lastHit = clock
        chain = Math.max(chain, pulse.hits)
        scatter = []
        for (let j = 0; j < 10; j++) {
          const y = 117 + (j % 5) * 66,
            xx = x + Math.floor(j / 5) * 53
          scatter.push({ x: xx, y, i: j })
          burst(xx, y, j % 2 ? gold : '#8bfffc')
        }
      } else if (x <= X) {
        w.done = true
        leaks++
        lives--
        drop()
        shield = false
        inv = clock + 0.7
        wallWarning = clock
        burst(X, Y - h, '#d0a6ff')
      }
    }
    function jelly(i, u) {
      put(0, 0, 0.9, 0.06 * sin(u * 6 + i), () => {
        for (let j = -1; j <= 1; j++)
          put(14 * j, 5, 1, 0.24 * sin(u * 8 + j), () =>
            path('M-6 0Q-12 28 4 25Q10 21 5 2Z', '#f06d98', ink, 3),
          )
        path(
          'M-28 7Q-34 -29 0 -29Q33 -28 28 7Q14 16 0 7Q-13 17 -28 7Z',
          i % 2 ? '#f75188' : '#ad5ce1',
          ink,
          3,
        )
        path('M-20 -6L-7 -1M3 -1L15 -7', null, ink, 6)
        circle(-8, 0, 2, milk)
        circle(6, 0, 2, milk)
        circle(-11, -18, 6, '#ffd0da', 3)
      })
    }
    function wallArt(t, u) {
      const w = nextWall(),
        x = w ? pos(w) : 2000
      if (x <= 1005) {
        const y0 = 96
        box(x - 30, y0 - 8, 92, 338, 31, '#330b54bc')
        for (let j = 0; j < 5; j++) {
          box(
            x - 20,
            y0 + j * 66,
            70,
            7,
            3,
            ['#ff739f', '#ffb04e', '#ffe169', '#66fadb', '#b28cff'][j],
          )
          for (let k = 0; k < 2; k++) put(x + k * 50, 121 + j * 66, 1, 0, () => jelly(j + k, u))
        }
      }
      if (!still && t - rainTime < 0.72) {
        const f = (t - rainTime) / 0.72
        for (const k of scatter)
          put(
            k.x + (k.i % 2 ? 1 : -1) * (85 + k.i * 20) * f,
            k.y - (150 + (k.i % 4) * 61) * f + 145 * f * f,
            1 - f * 0.9,
            f * (k.i % 2 ? 5 : -6),
            () => jelly(k.i, u),
          )
      }
    }
    function wallMessage() {
      const w = nextWall()
      if (clock - rainTime < 0.86) return 'おおむれ クリア！　＋1,000 pt'
      if (clock - wallWarning < 1.1) return 'にじで まもろう！　♥ −1'
      if (w && gapTo(w) < 4.3) {
        if (inRange(w)) {
          if (pulse?.big && pulse.x < pos(w) + 50) return 'いけ！　にじの ウェーブ！'
          return energy === capacity
            ? 'いま！　にじで ふきとばせ！'
            : 'にじが あと ' + (capacity - energy) + 'こ！'
        }
        return energy === capacity
          ? 'おおむれが くるよ！　にじを のこそう'
          : 'おおむれが くる！　あと ★ ' + (capacity - energy) + ' で にじ'
      }
      if (energy === capacity)
        return !w ? 'ゴールまで にじで いこう！' : 'にじが たまった！　つかう？ のこす？'
      return !w
        ? 'ゴールまで もうすこし！'
        : clock < 4
          ? '★ 16こで にじを ためよう！'
          : 'つぎの おおむれまで ' + Math.max(1, Math.ceil((pos(w) - 948) / 400)) + ' びょう'
    }

    const waveButton = $('#wave'),
      waveText = $('#waveText')
    let pulse = null,
      readyAt = 0,
      energy = 0,
      knocked = 0,
      chain = 0,
      tumble = [],
      lastHit = -5
    const cooldown = 1.4,
      capacity = 16
    function resetWave() {
      newWalls()
      pulse = null
      readyAt = energy = knocked = chain = 0
      tumble = []
      lastHit = -5
      syncButton()
    }
    function syncButton() {
      if (duel) return
      const full = energy === capacity,
        ready = clock >= readyAt
      const name =
        full && ready && inRange(nextWall())
          ? 'いま！ にじのウェーブ'
          : !ready
            ? 'ためてるよ…'
            : full
              ? 'にじのウェーブ！'
              : 'ほしのウェーブ'
      if (waveText.textContent !== name) waveText.textContent = name
      waveButton.classList.toggle('rainbow', full && ready)
      waveButton.style.setProperty(
        '--load',
        (1 - Math.max(0, readyAt - clock) / cooldown) * 100 + '%',
      )
    }
    function wave() {
      if (mode !== 'run' || duel) return
      advance(performance.now())
      if (mode !== 'run' || clock < readyAt) return
      const big = energy === capacity
      if (big) {
        energy = 0
      }
      readyAt = clock + cooldown
      pulse = { born: clock, y: Y - h, big, hits: 0, x: X }
      syncButton()
    }
    function targetY(o) {
      if (o.kind === 'arm') return 323
      if (o.kind === 'crab') return 406
      return Y - altitude(o)
    }
    function sweep() {
      if (!pulse) return
      const p = pulse
      p.x = X + (clock - p.born) * 1190
      if (p.x > 1080) {
        pulse = null
        return
      }
      for (const o of items) {
        if (o.done || o.kind === 'star' || o.kind === 'chest') continue
        const x = pos(o),
          y = targetY(o)
        if (x > 970 || x > p.x + 38) break
        if (x < p.x - 45 || x < X - 20) continue
        if (!p.big && Math.abs(p.y - y) > (o.kind === 'arm' ? 115 : 89)) continue
        o.done = true
        p.hits++
        knocked++
        lastHit = clock
        chain = Math.max(chain, p.hits)
        tumble.push({ x, y, kind: o.kind, start: clock, n: p.hits })
        burst(x, y, p.big ? '#ff78bb' : '#7dfff4')
      }
    }
    function imp(t) {
      for (let i = -1; i <= 1; i++)
        put(i * 13, 6, 1, 0.35 * sin(t * 8 + i), () =>
          path('M-5 1Q-14 22 4 18L7 0Z', '#28c5a9', ink, 3),
        )
      path('M-25 4Q-27 -11 -7 -23L0 -31L8 -22Q31 -10 24 7Q3 16 -25 4Z', '#3be0b5', ink, 3)
      path('M-18 -9L16 -9Q24 9 -4 7Q-24 6 -18 -9Z', ink)
      circle(-10, -2, 3.4, milk)
      circle(5, -2, 3.4, milk)
    }
    function drawWave() {
      const p = pulse
      if (p) {
        const x = p.x,
          y = p.big ? 263 : p.y
        const colors = p.big
          ? ['#ff6797', '#ffad49', '#ffe764', '#69ffcc', '#70dfff', '#c9a2ff']
          : ['#1d96ff', '#45f9fa', '#fffac7']
        const r = p.big ? 185 : 85
        c.save()
        c.beginPath()
        c.rect(0, 80, W, 365)
        c.clip()
        for (let i = 0; i < colors.length; i++) {
          const front = x - i * 12
          c.beginPath()
          c.moveTo(front - 71, y - r)
          c.quadraticCurveTo(front + 70, y, front - 71, y + r)
          stroke(colors[i], p.big ? 15 : 18 - i * 3)
        }
        for (let i = 0; i < 9; i++) {
          const a = (i / 8 - 0.5) * 1.8
          const xx = x - 20 - 62 * a * a,
            yy = y + a * r
          if (!still) {
            c.beginPath()
            c.moveTo(xx, yy)
            c.lineTo(xx - 40 - (i % 3) * 32, yy + 3)
            stroke(colors[i % colors.length] + '99', 4)
          }
          if (i % 2 === 0)
            put(xx + 21, yy, i === 4 ? 1 : 0.48, a, () =>
              path('M0 -24L6 -6L20 0L6 6L0 24L-6 6L-20 0L-6 -6Z', '#ffffff', '#59cfe0', 2),
            )
        }
        c.restore()
      }
      tumble = tumble.filter((k) => clock - k.start < 0.52)
      for (const k of tumble) {
        const f = (clock - k.start) / 0.52
        if (!still) {
          const spread = (k.n % 3) - 1
          put(
            k.x + (122 + spread * 185) * f,
            k.y - (298 - 62 * spread) * f + 119 * f * f,
            (1 - f * 0.86) * (k.kind === 'arm' ? 0.7 : 0.89),
            f * (spread === -1 ? -6 : 5),
            () => {
              if (k.kind === 'crab') crab(clock)
              else if (k.kind === 'puff') puff(clock)
              else if (k.kind === 'arm') arm(clock)
              else imp(clock)
            },
          )
        }
        circle(
          k.x,
          k.y - 20 - (still ? 0 : f * 60),
          14 * (1 - f),
          '#9df8ff77',
          14 * (1 - f),
          milk,
          2,
        )
      }
      if (p && p.hits && clock - lastHit < 0.55) {
        const caption = p.hits === 1 ? 'HIT!' : p.hits + ' HIT!'
        text(caption, 119, 154, 32, gold, 'center', 7)
      }
    }
    function waveBar() {
      syncButton()
      const full = energy === capacity
      box(21, 456, 271, 48, 21, '#0b2544ed')
      text('× ' + knocked + ' ひき', 37, 481, 21, milk, 'left')
      box(146, 472, 130, 15, 7, '#4b6582')
      const palette = ['#ff7b9c', '#ffab58', '#ffe45d', '#59edbd', '#65d9ff', '#d5a3ff']
      for (let i = 0; i < energy; i++)
        box(147 + i * 8, 473, 7.5, 13, 3, palette[Math.floor((i * 6) / capacity)])
      const active = nextWall() && gapTo(nextWall()) < 4.3
      if (active) box(313, 456, 623, 48, 23, inRange(nextWall()) ? '#a32356' : '#533279')
      text(wallMessage(), 626, 481, 26, full || active ? gold : milk, 'center', 5)
    }
    let mode = 'run',
      clock = 0,
      frame = 0,
      phase = 0,
      items = [],
      score = 0,
      lives = 3,
      combo = 0,
      best = 0,
      total = 0,
      shield = false
    let lost = 0,
      lostUntil = 0,
      taken = -1
    let tick = 0,
      origin = 0,
      offset = 0,
      air = 0,
      h = 0,
      v = 0,
      inv = 0,
      particles = [],
      label = '',
      until = 0
    const seconds = 48
    function build() {
      items = []
      const add = (time, kind, ht) => items.push({ time, kind, ht, done: false })
      function line(t) {
        for (let i = -1; i <= 1; i++) add(t + 0.23 * i, 'star', 0)
      }
      function pattern(t, type) {
        const height = type === 'puff' ? 125 : 0
        for (const sign of [-1, 1]) add(t + sign * (type === 'crab' ? 0.174 : 0.235), 'imp', height)
        if (t > 16 && type === 'puff')
          for (const sign of [-1, 1]) add(t + sign * 0.43, 'imp', height + 52)
        if (type === 'puff') {
          line(t)
          add(t, type, 125)
          return
        }
        if (type === 'crab') {
          add(t, type, 0)
          for (let i = -2; i <= 2; i++) add(t + i * 0.155, 'star', 124 - 17 * i * i)
        } else {
          add(t, type, 0)
          ;[58, 117, 179, 232, 244, 218, 167, 84].forEach((val, i) =>
            add(t - 0.6 + i * 0.165, 'star', val),
          )
        }
      }
      if (bonus) add(1.84, 'chest', 0)
      line(1.22)
      const seq = ['crab', 'puff', 'arm', 'crab', 'crab', 'puff', 'arm', 'puff']
      const packs = [
        ['crab', 'arm', 'puff', 'crab', 'arm', 'crab', 'puff', 'arm', 'crab', 'puff'],
        ['arm', 'puff', 'crab', 'arm', 'puff', 'crab', 'crab', 'arm', 'crab', 'arm'],
      ]
      seq.forEach((type, i) => pattern(2.8 + i * 1.74, type))
      for (let j = 0; j < 2; j++) {
        const a = packs[j].slice()
        if (stage === 2) a.reverse()
        if (stage === 3) a.push(...a.splice(0, 3))
        if (Math.random() < 0.5) [a[1], a[2]] = [a[2], a[1]]
        if (Math.random() < 0.5) [a[5], a[6]] = [a[6], a[5]]
        a.forEach((type, i) => pattern(17.3 + j * 15.6 + i * (j ? 1.48 : 1.54), type))
      }
      total = items.filter((o) => o.kind === 'star').length
      items.sort((a, b) => a.time - b.time)
    }
    function distance(t) {
      return (342 + 12 * (stage - 1)) * t + 1.62 * t * t
    }
    function pos(o) {
      return X + distance(o.time) - distance(clock)
    }
    function altitude(o) {
      return o.ht + (o.kind === 'puff' ? sin((clock - o.time) * 5) * 14 : 0)
    }
    function announce(str) {
      label = str
      until = clock + 0.68
    }
    function burst(x, y, col) {
      if (still) return
      for (let i = 0; i < 7; i++) particles.push({ x, y, t: clock, a: (i * PI * 2) / 7, col })
    }
    function drop() {
      if (combo >= 3) {
        lost = combo
        lostUntil = clock + 0.85
      }
      combo = 0
    }
    function update() {
      clock = tick / 120
      if (air) {
        v -= 1450 / 120
        h += v / 120
        if (h <= 0) {
          h = air = v = 0
        }
      }
      if (duel) return duelTick()
      sweep()
      wallTick()
      if (!lives) return finish()
      for (const o of items) {
        if (o.done) continue
        const dx = pos(o) - X
        if (dx > 59) break
        if (dx < -52) {
          o.done = true
          if (o.kind === 'star') drop()
          continue
        }
        if (o.kind === 'chest') {
          if (Math.hypot(dx, h) < 51) {
            o.done = true
            chestTaken = true
            burst(X, Y, gold)
            announce('＋500 pt！')
          }
          continue
        }
        if (o.kind === 'star') {
          if (Math.hypot(dx, h - o.ht) > 43) continue
          o.done = true
          energy = Math.min(capacity, energy + 1)
          score++
          taken = clock
          combo++
          best = Math.max(combo, best)
          if (combo % 10 === 0) {
            shield = true
            announce('バリア！')
          }
          burst(X + dx, Y - o.ht, gold)
        } else {
          if (Math.abs(dx) > 45 || clock < inv) continue
          if (
            o.kind === 'imp'
              ? Math.abs(h - o.ht) > 36
              : o.kind === 'puff'
                ? Math.abs(h - altitude(o)) > 59
                : h > (o.kind === 'arm' ? 165 : 57)
          )
            continue
          clashes[o.kind] = (clashes[o.kind] || 0) + 1
          o.done = true
          inv = clock + 1
          drop()
          if (shield) {
            shield = false
            announce('まもったよ！')
          } else {
            lives--
            announce('あと ' + lives + ' ♥')
          }
          burst(X, Y - h, '#ff927a')
        }
      }
      if (!lives || tick >= seconds * 120) finish()
    }
    function draw() {
      c.setTransform(2, 0, 0, 2, 0, 0)
      c.lineJoin = c.lineCap = 'round'
      const t = clock,
        u = still ? 0 : t
      phase = still ? 0 : t < 16 ? 0 : t < 31.7 ? 1 : 2
      if (duel && mode !== 'end') return duelDraw()
      bg(t, phase)
      if (mode === 'end') {
        water(0)
        pictureMedal()
        return
      }

      for (const o of items) {
        if (o.done) continue
        const x = pos(o)
        if (x > 1055) break
        if (o.kind === 'chest') {
          put(x, Y, 1, 0, () => {
            box(-30, -24, 60, 46, 9, '#904410')
            box(-27, -21, 54, 40, 7, '#ffc62f')
            box(-26, -8, 52, 6, 2, '#9f5513')
            box(-8, -11, 16, 15, 3, '#fff6ac')
            circle(0, -5, 4, ink)
            star(0, -39, 9)
          })
          continue
        }
        if (o.kind === 'star') {
          star(x, Y - o.ht, 15, 0.13)
          continue
        }
        if (o.kind === 'imp') put(x, Y - o.ht, 0.94, sin(u * 5) * 0.08, () => imp(u))
        if (o.kind === 'crab') put(x, 408, 1.05, 0, () => crab(u))
        if (o.kind === 'puff') put(x, Y - altitude(o), 1, 0, () => puff(u))
        if (o.kind === 'arm') put(x, 384, 1, 0, () => arm(u))
      }
      wallArt(t, u)
      water(t)
      drawWave()
      if (!still) {
        for (let i = 0; i < 10; i++) {
          const d = (t * 2.4 + i / 10) % 1
          circle(X - 25 - d * 110, Y + 32 - d * (20 + i * 4), 2 + 5 * (1 - d), '#c4fbffbb')
        }
      }
      if (shield) {
        circle(X, Y - h, 63, '#8afafc55', 63, '#befffb', 4)
        circle(X - 34, Y - h - 40, 7, 'white')
      }
      put(X, Y - h, 1, still ? 0 : air ? -v * 0.00036 : sin(t * 6) * 0.035, () => cat(u))
      particles = particles.filter((p) => t - p.t < 0.32)
      for (const p of particles) {
        const d = (t - p.t) / 0.32
        circle(p.x + cos(p.a) * d * 57, p.y + sin(p.a) * d * 53, 4 * (1 - d), p.col)
      }
      box(16, 15, 928, 57, 25, '#091e41db')
      text('♥'.repeat(lives) + '♡'.repeat(3 - lives), 37, 45, 33, '#ff7876', 'left')
      star(171, 43, 15)
      text(score + ' / ' + total, 199, 46, 24, milk, 'left')
      box(346, 38, 312, 11, 5, '#3b5876')
      box(346, 38, Math.max(5, (t / seconds) * 312), 11, 5, '#64e6ce')
      text(format(points(stats())) + ' pt', 805, 45, 28, gold)
      box(23, 84, 191, 39, 17, '#0b2544db')
      text(avatars[player] + '  ' + broken + ' / 4', 118, 104, 21, milk)
      if (combo >= 3) {
        const pop = still ? 1 : 1 + 0.13 * Math.max(0, 1 - (t - taken) * 6)
        put(492, 108, pop, -0.045, () =>
          text(combo + ' COMBO', 0, 0, 39, combo >= 10 ? gold : '#fffde4', 'center', 8),
        )
      }
      if (t < until) text(label, 763, 107, 25, milk, 'center', 5)
      if (t < lostUntil && combo < 3)
        text(lost + ' コンボ できた！', 480, 109, 28, milk, 'center', 6)
      waveBar()
    }

    function advance(now) {
      // 画面の更新頻度に関係なく、入力の時刻まで毎秒120回の刻みで進める。
      const target = Math.floor((now - origin + offset) * 0.12)
      while (mode === 'run' && tick < target) {
        tick++
        update()
      }
    }
    function loop(now) {
      if (mode !== 'run') return
      advance(now)
      if (mode === 'run') {
        draw()
        frame = requestAnimationFrame(loop)
      }
    }
    function leap() {
      if (mode !== 'run') return
      advance(performance.now())
      if (mode !== 'run' || air === 2) return
      if (air === 1 && h < 24) return
      air++
      v = 605
      if (air === 2) burst(X, Y - h + 25, '#86fdfa')
    }
    function overlay(flag, title, note, btn) {
      $('#flag').textContent = flag
      $('h1').innerHTML = title
      $('#note').innerHTML = note
      go.textContent = btn
      $('#overlay').hidden = false
    }

    function begin(boss = false) {
      if (mode !== 'paused') {
        duel = boss
        clock = tick = offset = air = h = v = inv = until = 0
        lives = 3
        particles = []
        if (duel) setupDuel()
        else {
          build()
          resetWave()
        }
      }
      mode = 'run'
      $('#overlay').hidden = true
      jump.hidden = false
      alt.hidden = true
      waveButton.hidden = duel
      $('.gameGuide').textContent = duel
        ? 'ほしを ６かい はねかえそう。スミを よけてね！'
        : 'タップ・クリック・スペースで ジャンプ。ウェーブは ボタン・Ｘ・みぎクリック。'
      origin = performance.now()
      container.tabIndex = -1
      container.focus({ preventScroll: true })
      draw()
      frame = requestAnimationFrame(loop)
    }
    function rest() {
      if (mode !== 'run') return
      mode = 'paused'
      offset = (tick * 1000) / 120
      cancelAnimationFrame(frame)
      waveButton.hidden = jump.hidden = alt.hidden = true
      overlay(
        'ひとやすみ',
        'ちょっと きゅうけい',
        duel
          ? 'あと ' + hp + 'かい はねかえそう！'
          : '★ ' + score + '　／　さいこう ' + best + ' コンボ',
        'つづける',
      )
      go.onclick = () => {
        if (mode === 'paused') begin()
      }
      go.focus({ preventScroll: true })
    }
    function end() {
      if (finished) return
      finished = true
      events.abort()
      cancelAnimationFrame(frame)
      pause = stop = () => {}
      onEnd({
        stage,
        score: report.points,
        cleared: report.cleared,
        bossWon: duel && hp === 0,
        round: report,
      })
    }
    function finish(aborted = false) {
      if (!['run', 'paused'].includes(mode)) return
      mode = 'end'
      cancelAnimationFrame(frame)
      waveButton.hidden = jump.hidden = alt.hidden = true
      draw()
      $('.gameGuide').textContent = ''
      const cleared = !aborted && clock >= seconds && lives > 0
      if (duel) {
        const won = hp === 0
        const perfect = won && tries === 6 && lives === 3
        const stars =
          '★ ' +
          report.stars +
          ' / ' +
          report.total +
          '　・　' +
          report.combo +
          ' コンボ　・　' +
          format(report.points) +
          ' pt'
        const title = aborted
          ? 'ここまで あそんだよ！'
          : perfect
            ? '<em>パーフェクト！</em><br>おめでとう！'
            : won
              ? '<em>タコせんちょうに</em><br>かったよ！'
              : hp === 6
                ? 'ほしを <em>ねらおう！</em>'
                : '<em>' + (6 - hp) + 'かい</em> あてたよ！'
        const advice =
          hp === 6
            ? 'ほしが わっかに はいる すこしまえに<br>ジャンプ！ たかい ほしは ２だんだよ。'
            : perfect
              ? 'スミを ぜんぶ よけて、６れんぞく ヒット！<br>タコせんちょうも びっくりだね。'
              : won
                ? inkHits
                  ? 'あきらめずに ６かい はねかえせたね。<br>つぎは スミを よけて ハート３つ！'
                  : 'スミを ぜんぶ よけたね！<br>つぎは ６かい れんぞくで あてよう。'
                : lastError === 'low' && rank >= 2
                  ? 'つづけてくる スミは、ひきつけてから<br>１かいの ジャンプで とびこえよう！'
                  : lastError === 'gate'
                    ? 'かべの すきまに ほしが あるよ。<br>ひくければ １かい、たかければ ２だん！'
                    : lastError === 'arm'
                      ? 'あしは ２だんジャンプ！<br>１かいめの てっぺんで もう１かい。'
                      : inkHits
                        ? 'ひくい スミは とんで、<br>たかい スミは そのまま くぐろう。'
                        : missed
                          ? 'たかい ほしは、１かい とんでから<br>てっぺんで もう１かい おそう。'
                          : 'きいろい わっかを めがけて とぼう！'
        overlay(
          stars,
          title,
          '<b>はねかえし　' + (6 - hp) + ' / 6　　♥ ' + lives + '</b>' + advice,
          'ホームへ',
        )

        end()
      } else {
        report = { ...stats(), total, cleared, aborted, points: points(stats()) }
        const record = onCourseEnd?.(report)
        const improved = record?.improved
        const full = cleared && score === total
        const perfect = full && best === total && !leaks
        const playerPoints = report.points
        const trouble = Object.keys(clashes).sort((a, b) => clashes[b] - clashes[a])[0]
        const hints = {
          imp: 'みどりの こぶんは ウェーブで とばそう！',
          crab: 'カニの すこし まえで とんでみよう。',
          arm: 'タコの あしは、てっぺんで もう１かい！',
          puff: 'フグの したは とばずに スイスイ！',
        }
        const title = aborted
          ? 'ここまで ' + score + 'こ あつめたよ！'
          : perfect
            ? '<em>パーフェクト！</em><br>おめでとう！'
            : full
              ? '<em>ほしを ぜんぶ</em><br>あつめたよ！'
              : cleared
                ? '<em>ゴール！</em> やったね！'
                : 'ここまで <em>' + score + 'こ！</em>'
        const praise =
          leaks && !cleared
            ? 'おおむれ ' + broken + ' / 4　★16こで にじ！<br>「いま！」で ウェーブを おそう。'
            : perfect
              ? 'ほしを ひとつも のがさず、<br>' + total + 'こ ぜんぶ つないだね！'
              : full
                ? 'ぜんぶ とれたね！ つぎは コンボに ちょうせん。'
                : cleared
                  ? 'さいごまで こぎきったね！ あと ' + (total - score) + 'こで ぜんぶだよ。'
                  : best >= 3
                    ? best + 'こ つづけて とれたね！'
                    : 'ほしの ならびを みてみよう。'
        const tip = leaks
          ? 'おおむれまで にじを のこしてみよう！'
          : !knocked
            ? 'Ｘで ウェーブ！ まとめて とばそう。'
            : perfect
              ? 'つぎは タコせんちょうと しょうぶ！'
              : hints[trouble] ||
                (full
                  ? 'つぎは ' + total + ' コンボ！'
                  : 'つぎは ' +
                    Math.min(total, 10 * (Math.floor(best / 10) + 1)) +
                    ' コンボを ねらおう！')
        overlay(
          (improved ? 'じこベスト！　' : aborted || record?.saved === false ? 'ほぞんなし　' : '') +
            avatars[player] +
            '　' +
            format(playerPoints) +
            ' pt' +
            (record?.top != null && !improved ? '　ベスト ' + format(record.top) : ''),
          title,
          '<b>★ ' +
            score +
            ' / ' +
            total +
            '　・　' +
            best +
            ' COMBO<br>ふきとばし ' +
            knocked +
            'ひき　・　' +
            chain +
            ' HIT' +
            (chestTaken ? '　＋500 pt' : '') +
            '</b>' +
            praise +
            '<small>' +
            tip +
            '</small>',
          cleared ? 'ボスに いどむ' : 'ホームへ',
        )

        if (cleared) {
          alt.hidden = false
          alt.onclick = () => {
            end()
            go.click()
          }
          go.onclick = () => {
            if (mode === 'end' && !finished && !duel) begin(true)
          }
        } else end()
      }
      go.focus({ preventScroll: true })
    }
    pause = rest
    stop = () => {
      if (mode === 'end') alt.click()
      else finish(true)
    }
    waveButton.onpointerdown = (e) => {
      if (e.button === 0) {
        e.preventDefault()
        wave()
      }
    }
    waveButton.oncontextmenu = (e) => e.preventDefault()
    waveButton.onclick = (e) => {
      if (e.detail === 0) wave()
    }
    jump.onclick = (e) => {
      if (!e.detail) leap()
    }
    for (const el of [ocean, jump]) {
      el.onpointerdown = (e) => {
        if (mode === 'run' && [0, 2].includes(e.button)) {
          e.preventDefault()
          if (e.button === 2) wave()
          else leap()
        }
      }
      el.oncontextmenu = (e) => e.preventDefault()
    }

    on(window, 'keydown', (e) => {
      if (e.code === 'Escape') {
        rest()
        return
      }
      if (mode !== 'run' || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.code === 'KeyX' || (e.code === 'Space' && !e.target.closest?.('button'))) {
        e.preventDefault()
        if (!e.repeat) (e.code === 'KeyX' ? wave : leap)()
      }
    })
    on(window, 'blur', rest)
    on(document, 'visibilitychange', () => {
      if (document.hidden) rest()
    })
    begin()
  }
  return {
    id: 'runner',
    name: 'ほしわたりの 小舟《こぶね》',
    stages: [1, 2, 3],
    avatars,
    points,
    titles,
    preview,
    start,
    pause: () => pause(),
    stop: () => stop(),
  }
})()
