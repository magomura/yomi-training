'use strict'
window.YomiGames ||= {}
window.YomiGames.runner = (() => {
  const titles = ['', 'しおかぜの みなと', 'ゆうなぎの 灯台《とうだい》', '北風《きたかぜ》と 太陽《たいよう》の 道《みち》']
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
  const rock = `<path fill="#334b60" d="M-31 4L-18 -32L2 -44L19 -31L30 4Z"/>
    <path fill="#687f8e" d="M-31 4L-18 -32L2 -44L-5 -11Z"/>
    <path fill="#99b2ba" d="M2 -44L19 -31L9 -24L-1 -30L-14 -24L-18 -32Z"/>
    <path d="M-35 4H34" stroke="#fffbde" stroke-width="4" stroke-linecap="round"/>`
  const chest = `<rect x="-29" y="-25" width="58" height="46" rx="9" fill="#ffbf27" stroke="#9d541f" stroke-width="4"/>
    <path stroke="#fff3a0" stroke-width="6" d="M-18 -22V18M18 -22V18"/>
    <path stroke="#9d541f" stroke-width="5" d="M-29 -5H29"/>
    <circle r="9" fill="#fff1a0"/><circle r="4" fill="#7d4628"/>`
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
    const detail = field ? at(414, 244, tree, .65) + at(605, 242, tree, 1.2) +
      '<path fill="none" stroke="white" stroke-width="4" stroke-linecap="round" d="M380 111h94q28 0 19 -16q-9 -12 -19 0M437 124h84q32 0 49 13M12 160h71q39 0 28 -23q-11 -14 -24 0"/>'
      : sunset ? at(538, 238, lighthouse) :
        at(560, 238, lighthouse, .68) + at(475, 242, boat, .53) + at(316, 249, boat, .37)
    const land = field ? `<path fill="#8ebf61" d="M0 230Q150 177 341 227T720 206V410H0Z"/>
      <path fill="#ffdf99" d="M322 219Q558 236 361 263Q261 282 720 274V350H0V283Q56 261 311 256Q509 234 322 219Z"/>
      <path fill="#efb970" d="M0 322H720V346H0Z"/>` :
      `<path fill="${sea}" d="M0 229H720V410H0Z"/>
      <path fill="${sunset ? '#a198b0' : '#50b6c7'}" d="M0 247q90 -13 180 0t180 0t180 0t180 0V313H0Z"/>
      <path fill="none" stroke="#fff" opacity=".6" stroke-width="4" d="M23 265h76m52 -17h80m117 12h82m80 4h150"/>`
    const stripe = field ? '<path fill="#538e50" d="M16 389l-7 -19 15 10 8 -18 -1 27ZM101 365l-7 -16 14 8 7 -15 -1 23Z"/><circle cx="63" cy="369" r="5" fill="#fff3b5"/>' :
      '<path fill="none" stroke="#b4e7ed" stroke-width="5" stroke-linecap="round" opacity=".68" d="M9 370h42m27 -19h21m5 39h29"/>'
    return `<rect width="720" height="410" fill="${sky}"/>
      <circle cx="${sunset ? 225 : 570}" cy="${sunset ? 153 : 82}" r="${sunset ? 66 : 48}" fill="#ffdc78"/>
      <g class="clouds">${[34, 298, 754, 1018].map((x,i) => at(x, i%2 ? 60 : 101, cloud, i%2 ? .73 : 1)).join('')}</g>
      <path d="M0 206Q83 153 191 207Q317 142 447 218Q592 135 720 199V302H0Z" fill="${sunset ? '#ac7790' : '#71b5ad'}"/>
      ${land}${detail}
      <path d="M0 320H720" stroke="#fff7de" stroke-width="5"/>
      <g class="ripples">${Array.from({length: 6}, (_, i) => at(144*i, 0, stripe)).join('')}</g>`
  }
  const svg = (body) => `<svg viewBox="0 0 720 410" aria-hidden="true">${body}</svg>`
  function preview(stage) {
    return svg(scene(stage) + at(144, 320, boat, 1.6) + at(305, 160, star, 1.3))
  }


  // 船の位置を通る時刻（秒）で配置。表示幅やフレーム数でコースを変えない。
  function course(stage, duration, bonus) {
    const items = []
    function add(time, kind, height) {
      items.push({ time, kind, height })
    }
    if (bonus) add(4, 'chest', 35)
    for (let i = 0, t = 7; t < duration - 1; i++) {
      add(t, 'rock', 0)
      add(t, 'star', i % 3 === 1 ? 182 : 120)
      t += 7 - stage + [0, 1.2, .4, 2, 0, .7][i % 6]
    }
    for (let t = 2; t < duration - 1; t += 2) {
      if (items.every((item) => Math.abs(item.time - t) > 1.25))
        add(t, 'star', t % 6 ? 37 : 151)
    }
    return items.sort((a, b) => a.time - b.time)
  }

  let stop = () => {}
  function start(container, { stage, bonus, reducedMotion }, onEnd) {
    const duration = [0, 120, 135, 150][stage]
    const speed = [0, 200, 232, 260][stage]
    const items = course(stage, duration, bonus)
    const art = { rock, star, chest }
    container.innerHTML = `<div class="hud"><b class="hearts"></b><progress max="${duration}" value="0" aria-label="すすみぐあい"></progress><b class="score"></b></div>
      <button type="button" class="jump" aria-label="ジャンプ">${svg(scene(stage) +
        '<g class="objects"></g><g class="boat">' + boat + '</g>')}
        <span>ジャンプ</span></button>`
    const find = (selector) => container.querySelector(selector)
    const button = find('.jump'), ship = find('.boat'), objects = find('.objects')
    const clouds = find('.clouds'), ripples = find('.ripples')
    const hearts = find('.hearts'), stars = find('.score'), progress = find('progress')
    const startTime = performance.now()
    let score = 0, lives = 3, height = 0, velocity = 0, tick = 0
    let frame, ended = false, pressed = null, jumpTime = 0, first = 0
    const events = new AbortController()
    function end(cleared) {
      if (ended) return
      ended = true
      cancelAnimationFrame(frame)
      events.abort()
      updateHud()
      onEnd({ stage, score, cleared })
    }
    stop = () => end(false)

    // 経過時間を一定幅に分けて判定し、描画が飛んだときも岩をすり抜けないようにする。
    function advance(now) {
      const target = Math.min(duration * 120, Math.floor((now - startTime) * .12))
      while (!ended && tick < target) {
        const time = ++tick / 120
        if (height || velocity) {
          if (pressed === null && time - jumpTime >= .11) velocity = Math.min(velocity, 305)
          velocity -= 1200 / 120
          height = Math.max(0, height + velocity / 120)
          if (!height) velocity = 0
        }
        while (first < items.length && items[first].time < time - 1) first++
        for (let i = first; i < items.length && items[i].time <= time + .3; i++) {
          const item = items[i]
          if (item.hit || Math.abs(item.time - time) * speed > 45) continue
          if (item.kind === 'rock') {
            if (height > 42) continue
            lives--
          } else {
            if (Math.abs(height + 32 - item.height) > 48) continue
            score += item.kind === 'chest' ? 5 : 1
          }
          item.hit = true
          item.node?.remove()
          if (!lives) return end(false)
        }
        if (tick === duration * 120) return end(true)
      }
    }
    function updateHud() {
      const lifeText = '♥'.repeat(lives) + '♡'.repeat(3 - lives)
      if (hearts.textContent !== lifeText) hearts.textContent = lifeText
      if (stars.textContent !== '★ ' + score) stars.textContent = '★ ' + score
      progress.value = tick / 120
    }
    function draw(now) {
      advance(now)
      if (ended) return
      const time = tick / 120
      ship.setAttribute('transform', `translate(124 ${320 - height})`)
      if (!reducedMotion) {
        clouds.setAttribute('transform', `translate(${-(time * 9 % 720)} 0)`)
        ripples.setAttribute('transform', `translate(${-(time * speed * .6 % 144)} 0)`)
      }
      for (let i = first; i < items.length; i++) {
        const item = items[i]
        const x = 124 + (item.time - time) * speed
        if (x > 770) break
        if (item.hit) continue
        if (x < -40) {
          item.node?.remove()
          continue
        }
        if (!item.node) {
          item.node = document.createElementNS('http://www.w3.org/2000/svg', 'g')
          item.node.setAttribute('class', item.kind)
          item.node.innerHTML = art[item.kind]
          objects.append(item.node)
        }
        item.node.setAttribute('transform', `translate(${x} ${320 - item.height})`)
      }
      updateHud()
      frame = requestAnimationFrame(draw)
    }
    function push(key) {
      advance(performance.now())
      if (ended || pressed !== null) return
      pressed = key
      if (height === 0 && velocity === 0) {
        jumpTime = tick / 120
        velocity = 630
      }
    }
    function release(key) {
      if (pressed !== key) return
      advance(performance.now())
      pressed = null
    }
    const on = (el, type, handler) => el.addEventListener(type, handler, { signal: events.signal })
    on(button, 'pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0) return
      button.setPointerCapture(e.pointerId)
      push(e.pointerId)
    })
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      on(button, event, (e) => release(e.pointerId))
    on(button, 'contextmenu', (e) => e.preventDefault())
    on(window, 'keydown', (e) => {
      if (e.code !== 'Space' || (e.target.closest('button') && e.target !== button)) return
      e.preventDefault()
      if (!e.repeat) push('space')
    })
    on(window, 'keyup', (e) => { if (e.code === 'Space') release('space') })
    on(window, 'blur', () => release(pressed))
    button.focus({ preventScroll: true })
    draw(startTime)
  }
  return { id: 'runner', name: 'ほしわたりの 小舟《こぶね》', stages: [1, 2, 3],
    titles, preview, start, stop: () => stop() }
})()
