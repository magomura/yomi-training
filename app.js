'use strict'
const $=s=>document.querySelector(s)
const {state,save}=recordStore(()=>window.localStorage,msg=>{
  $('aside').hidden=false
  $('aside').textContent=msg
})
const levels=['','音の かたまり','ことばの かたまり','ものがたりを 読もう']
const available=0
function show(html){
  $('main').innerHTML=html
  const title=$('main h1,main h2')
  if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
  window.scrollTo(0,0)
}
function bar(n){
  return '<div class="track"><div style="width:'+Math.min(n*10,100)+'%"></div></div>'
}
function home(){
  const l=state.recommended,n=Math.min(10,state.days[today()]||0)
  const tags=[[],['きっぷ','きゅうり','ケーキ'],['大きな','船が','出ました。'],['北風','太陽','旅人']]
  show(`<div class="hero">
  <svg viewBox="0 0 180 144" aria-hidden="true">
    <defs><clipPath id="sea"><circle cx="100" cy="72" r="70"/></clipPath></defs>
    <g clip-path="url(#sea)">
      <path fill="#d9ecf4" d="M24 0h152v144H24z"/>
      <circle cx="130" cy="41" r="19" fill="#f7c664"/>
      <path fill="white" d="M97 54q5-12 16-7q11-19 24 0q11-4 16 7z"/>
      <path fill="#85b7b6" d="M28 88Q62 42 101 85Q141 74 173 62v50H28z"/>
      <path fill="#559abb" d="M24 92q39-9 75 0t76-2v60H24"/>
      <path fill="#34789e" d="M25 111q30-9 64 0t90-4v45H25"/>
      <path fill="#24608f" d="M53 98h63l-12 12H64z"/>
      <path fill="#fffdf1" d="M86 38V94H49z"/>
      <path fill="#e58f53" d="M90 51v43h25zM86 38V25L69 31z"/>
      <path stroke="#d6f3fa" stroke-width="3" stroke-linecap="round" d="M55 114h26m26 5h16m-42 9h17m34-24h15"/>
    </g>
    <path fill="none" stroke="#24608f" stroke-width="2.6" stroke-linecap="round" d="M23 36q8-2 12 5q2-8 10-9m1 20q5 0 8 4q2-6 7-6"/>
  </svg>
  <p class="eyebrow">すこしずつ、読めるを ふやそう</p>
  <h1>今日は、どんな<br>お話に 出会えるかな。</h1>
  <p class="lead">1回10ステップ。じぶんのペースで。<br>読めない字は、止まって たしかめよう。</p></div>
  <section><span class="level">LEVEL ${l}</span>
  <h2>${levels[l]}</h2>
  <p>${['','手を たたくように、音を かぞえよう。','ことばの まとまりで 読んでみよう。','ことばを たしかめて、お話を 読もう。'][l]}</p>
  ${tags[l].map(t=>'<span class="tag">'+t+'</span>').join('')}
  <button class="primary" data-level="${l}">LEVEL ${l}の 10ステップ はじめる →</button>
  <div class="row">${[1,2,3].filter(i=>i!==l).map(i=>`<button data-level="${i}">LEVEL ${i}<br><span style="font-size:13px">${levels[i]}</span></button>`).join('')}</div></section>
  <section><div class="row"><strong>今日のミッション</strong><b>${n} / 10ステップ</b></div>${bar(n)}</section>
  <details><summary>おうちの方へ</summary><p>学習日数 ${state.studyDays}日 ・ 合計 ${state.total}ステップ<br>記録はこのブラウザに保存されます。</p>
  <label>物語のふりがな <select><option value="tap">おして出す</option><option value="always">いつも出す</option></select></label></details>`)
  $('select').value=state.settings.ruby
  $('select').onchange=e=>{state.settings.ruby=e.target.value;save()}
  for(const b of document.querySelectorAll('[data-level]')){
    const level=Number(b.dataset.level)
    b.disabled=level>available
    b.onclick=()=>start(level)
  }
}
home()
