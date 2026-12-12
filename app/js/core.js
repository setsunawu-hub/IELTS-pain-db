/* 英語學習&閱讀&雅思 — core: state, icons, audio, router, SRS, XP, activity time */
(function(){
'use strict';
const App = window.App = {};
const $ = App.$ = (s, r=document) => r.querySelector(s);
const $$ = App.$$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const esc = App.esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DAY = 864e5;
App.today = () => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
App.dayKey = t => { const d=new Date(t); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };

/* ---------- icons: bold, cute, filled ---------- */
const IC = {
  home:'<path d="M6 21V11l10-7 10 7v10a2 2 0 0 1-2 2h-5v-6h-6v6H8a2 2 0 0 1-2-2z" fill="#fff" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round"/>',
  spark:'<path d="M16 3l3.2 8.6L28 15l-8.8 3.4L16 27l-3.2-8.6L4 15l8.8-3.4z" fill="#FFD43B" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round"/>',
  book:'<path d="M4 7c4-2 8-2 12 1 4-3 8-3 12-1v18c-4-2-8-2-12 1-4-3-8-3-12-1z" fill="#fff" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round"/><path d="M16 8v18" stroke="#063D1B" stroke-width="2.6"/><path d="M21 6v8l2-1.6 2 1.6V6" fill="#8E3CFF" stroke="#4B1199" stroke-width="1.6" stroke-linejoin="round"/>',
  mic:'<rect x="11" y="3" width="10" height="17" rx="5" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><path d="M7 14a9 9 0 0 0 18 0M16 23v5M11 28h10" fill="none" stroke="#063D1B" stroke-width="2.6" stroke-linecap="round"/>',
  star:'<circle cx="16" cy="11" r="6" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><path d="M5 28c1-6 5.5-9 11-9s10 3 11 9z" fill="#fff" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round"/>',
  play:'<path d="M10 6v20l17-10z" fill="#fff" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round"/>',
  pause:'<rect x="8" y="6" width="6" height="20" rx="2" fill="#fff" stroke="#063D1B" stroke-width="2.4"/><rect x="18" y="6" width="6" height="20" rx="2" fill="#fff" stroke="#063D1B" stroke-width="2.4"/>',
  prev:'<path d="M24 6v20L11 16zM8 6v20" fill="#fff" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>',
  next:'<path d="M8 6v20l13-10zM24 6v20" fill="#fff" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>',
  sound:'<path d="M5 12h5l7-6v20l-7-6H5z" fill="#fff" stroke="#063D1B" stroke-width="2.4" stroke-linejoin="round"/><path d="M21 11c2 2.6 2 7.4 0 10M24.5 8c4 4.5 4 11.5 0 16" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>',
  film:'<rect x="4" y="7" width="24" height="18" rx="4" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><path d="M4 12h24M4 20h24M10 7v5M16 7v5M22 7v5M10 20v5M16 20v5M22 20v5" stroke="#063D1B" stroke-width="2.2"/>',
  heart:'<path d="M16 27S4 19.5 4 11.5A6 6 0 0 1 16 9a6 6 0 0 1 12 2.5C28 19.5 16 27 16 27z" fill="#FF5FB0" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round"/>',
  x:'<circle cx="16" cy="16" r="12" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><path d="M11 11l10 10M21 11L11 21" stroke="#FF4D6D" stroke-width="3.4" stroke-linecap="round"/>',
  plus:'<circle cx="16" cy="16" r="12" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><path d="M16 10v12M10 16h12" stroke="#12C25A" stroke-width="3.6" stroke-linecap="round"/>',
  head:'<path d="M5 15a11 11 0 0 1 22 0v7" fill="none" stroke="#063D1B" stroke-width="2.6"/><rect x="3" y="15" width="7" height="11" rx="3" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><rect x="22" y="15" width="7" height="11" rx="3" fill="#fff" stroke="#063D1B" stroke-width="2.6"/>',
  chat:'<path d="M4 7a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H13l-6 5v-5a3 3 0 0 1-3-3z" fill="#fff" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round"/><circle cx="11" cy="13" r="1.8" fill="#063D1B"/><circle cx="16" cy="13" r="1.8" fill="#063D1B"/><circle cx="21" cy="13" r="1.8" fill="#063D1B"/>',
  pen:'<path d="M6 26l2-7L21 6l5 5L13 24z" fill="#fff" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round"/><path d="M18 9l5 5" stroke="#063D1B" stroke-width="2.6"/>',
  target:'<circle cx="16" cy="16" r="12" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><circle cx="16" cy="16" r="7" fill="#FF4D6D" stroke="#063D1B" stroke-width="2.4"/><circle cx="16" cy="16" r="2.6" fill="#fff"/>',
  fire:'<path d="M16 3c1 5 8 8 8 15a8 8 0 0 1-16 0c0-4 2-6 4-8 0 3 1.5 4.5 3 5 0-5-1-8 1-12z" fill="#FF8A00" stroke="#063D1B" stroke-width="2.4" stroke-linejoin="round"/>',
  gem:'<path d="M9 5h14l5 7-12 15L4 12z" fill="#8E3CFF" stroke="#063D1B" stroke-width="2.4" stroke-linejoin="round"/><path d="M4 12h24M12 5l4 22 4-22" fill="none" stroke="#fff" stroke-width="1.6"/>',
  bolt:'<path d="M18 3L7 18h8l-2 11 12-16h-8z" fill="#FFD43B" stroke="#063D1B" stroke-width="2.4" stroke-linejoin="round"/>',
  clock:'<circle cx="16" cy="16" r="12" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><path d="M16 9v7l5 3" fill="none" stroke="#063D1B" stroke-width="2.8" stroke-linecap="round"/>',
  bell:'<path d="M8 22V14a8 8 0 0 1 16 0v8l3 3H5z" fill="#FFD43B" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round"/><path d="M13 27a3 3 0 0 0 6 0" fill="none" stroke="#063D1B" stroke-width="2.6"/>',
  dice:'<rect x="5" y="5" width="22" height="22" rx="6" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><circle cx="11" cy="11" r="2.2" fill="#063D1B"/><circle cx="21" cy="21" r="2.2" fill="#063D1B"/><circle cx="16" cy="16" r="2.2" fill="#063D1B"/><circle cx="21" cy="11" r="2.2" fill="#063D1B"/><circle cx="11" cy="21" r="2.2" fill="#063D1B"/>',
  walk:'<circle cx="17" cy="6" r="3.4" fill="#fff" stroke="#063D1B" stroke-width="2.4"/><path d="M15 11l-4 7 5 3-2 8M15 11l5 4 4-1M16 21l5 2 1 6M11 18l-4 1" fill="none" stroke="#063D1B" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  repeat:'<path d="M7 14a8 8 0 0 1 14-5l3 3M25 18a8 8 0 0 1-14 5l-3-3" fill="none" stroke="#063D1B" stroke-width="2.8" stroke-linecap="round"/><path d="M24 6v6h-6M8 26v-6h6" fill="none" stroke="#063D1B" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  rec:'<circle cx="16" cy="16" r="12" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><circle cx="16" cy="16" r="6.5" fill="#FF4D6D"/>',
  chart:'<rect x="5" y="16" width="5" height="11" rx="1.5" fill="#fff" stroke="#063D1B" stroke-width="2.4"/><rect x="13.5" y="9" width="5" height="18" rx="1.5" fill="#FFD43B" stroke="#063D1B" stroke-width="2.4"/><rect x="22" y="4" width="5" height="23" rx="1.5" fill="#fff" stroke="#063D1B" stroke-width="2.4"/>',
  gear:'<circle cx="16" cy="16" r="5" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8" stroke="#063D1B" stroke-width="3" stroke-linecap="round"/>',
  medal:'<path d="M10 3h4l2 7-4 2zM22 3h-4l-2 7 4 2z" fill="#8E3CFF" stroke="#063D1B" stroke-width="2"/><circle cx="16" cy="20" r="8" fill="#FFD43B" stroke="#063D1B" stroke-width="2.6"/><path d="M16 16l1.3 2.6 2.8.4-2 2 .5 2.8-2.6-1.4-2.6 1.4.5-2.8-2-2 2.8-.4z" fill="#fff"/>',
  cal:'<rect x="4" y="6" width="24" height="21" rx="4" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><path d="M4 12h24M10 3v6M22 3v6" stroke="#063D1B" stroke-width="2.6" stroke-linecap="round"/><path d="M11 19l3 3 6-6" fill="none" stroke="#12C25A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  ear:'<path d="M10 13a7 7 0 1 1 13 4c-2 2.5-4 3-4 6a3.5 3.5 0 0 1-6.5 1.8" fill="#fff" stroke="#063D1B" stroke-width="2.6" stroke-linecap="round"/><path d="M14 13a3 3 0 1 1 5 2" fill="none" stroke="#063D1B" stroke-width="2.4" stroke-linecap="round"/>',
  read:'<rect x="6" y="4" width="20" height="24" rx="4" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><path d="M11 11h10M11 16h10M11 21h6" stroke="#063D1B" stroke-width="2.6" stroke-linecap="round"/>',
  search:'<circle cx="14" cy="14" r="8" fill="#fff" stroke="#063D1B" stroke-width="2.8"/><path d="M20 20l7 7" stroke="#063D1B" stroke-width="3.4" stroke-linecap="round"/>',
  check:'<circle cx="16" cy="16" r="12" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><path d="M10 16l4 4 8-8" fill="none" stroke="#12C25A" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>',
  maybe:'<circle cx="16" cy="16" r="12" fill="#fff" stroke="#063D1B" stroke-width="2.6"/><path d="M12.5 12.5a3.5 3.5 0 1 1 5 3.2c-1 .6-1.5 1.3-1.5 2.6" fill="none" stroke="#FF8A00" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="22.5" r="1.8" fill="#FF8A00"/>',
  trophy:'<path d="M9 4h14v7a7 7 0 0 1-14 0z" fill="#FFD43B" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round"/><path d="M9 7H4c0 4 2 6 5 6M23 7h5c0 4-2 6-5 6M16 18v5M11 27h10l-1-4h-8z" fill="none" stroke="#063D1B" stroke-width="2.6" stroke-linejoin="round"/>'
};
App.icon = (name, color, cls='') => `<span class="ic ${cls}" style="--c:${color||'var(--g)'}"><svg viewBox="0 0 32 32" aria-hidden="true">${IC[name]||IC.star}</svg></span>`;
App.svg = name => `<svg viewBox="0 0 32 32" aria-hidden="true">${IC[name]}</svg>`;

/* ---------- state ---------- */
const KEY='ela-v1';
const DEF = () => ({srs:{}, mine:[], xp:0, gems:0, days:{}, time:{}, badges:{}, rec:{}, lis:{}, drill:{}, spk:[], seen:{}, set:{goalNew:10, goalRev:30, goalXp:120, autoplay:true, autoEx:true, human:true, remind:'21:00', remindOn:false, playGap:1.2, voiceRate:1}, created:Date.now()});
let S;
try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY)||'{}')); S.set = Object.assign(DEF().set, S.set||{}); } catch(e){ S = DEF(); }
App.S = S;
let saveT;
App.save = () => { clearTimeout(saveT); saveT = setTimeout(()=>{ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){ App.toast('儲存空間不足，請到「我的 → 設定」匯出備份'); } }, 120); };
window.addEventListener('pagehide', ()=>{ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} });
App.dayRec = (k=App.today()) => (S.days[k] = S.days[k] || {xp:0, nw:0, rv:0, goal:false});

/* ---------- toast / sheet ---------- */
let toastT;
App.toast = msg => { const t=$('#toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('on'),2200); };
App.sheet = html => { $('#sheetBody').innerHTML = html; $('#sheet').hidden=false; $('#sheet .sheet-in').scrollTop=0; };
App.closeSheet = () => { $('#sheet').hidden=true; $('#sheetBody').innerHTML=''; };
document.addEventListener('click', e => { if(e.target.matches('[data-close]') || e.target.id==='sheet') App.closeSheet(); });

/* ---------- data loading ---------- */
const cache = {};
App.load = name => cache[name] || (cache[name] = fetch('data/'+name+'.json').then(r=>{ if(!r.ok) throw new Error(name); return r.json(); }));
App.DECKS = {
  vocab:{name:'雅思單字本', short:'雅思單字', file:'vocab', icon:'book', color:'var(--g)', kind:'word', tag:'精選 1,200 字'},
  gonegirl:{name:'Gone Girl 表達庫', short:'Gone Girl', file:'film-gonegirl', icon:'film', color:'#2F80FF', kind:'film', tag:'精選 200 條'},
  modernfamily:{name:'Modern Family 表達庫', short:'Modern Family', file:'film-modernfamily', icon:'heart', color:'#FF5FB0', kind:'film', tag:'精選 200 條'},
  shameless:{name:'Shameless（美版）表達庫', short:'Shameless', file:'film-shameless', icon:'fire', color:'#FF8A00', kind:'film', tag:'精選 200 條'},
  general:{name:'通用地道表達', short:'地道表達', file:'film-general', icon:'chat', color:'#00BFA6', kind:'film', tag:'精選 250 條'},
  spkvocab:{name:'口說高頻詞彙', short:'口說詞彙', file:'speaking-vocab', icon:'mic', color:'#8E3CFF', kind:'list', tag:'精選 500 條'},
  lisvocab:{name:'聽力高頻詞彙', short:'聽力詞彙', file:'listening-vocab', icon:'ear', color:'#00BFA6', kind:'list', tag:'精選 500 條'}
};
App.deckItems = async deck => {
  const d = App.DECKS[deck]; const items = await App.load(d.file);
  items.forEach(it => it._deck = deck);
  if(deck==='vocab'){ return S.mine.map(m=>Object.assign(m,{_deck:'vocab', _mine:true})).concat(items); }
  return items;
};
App.audioBase = deck => ({vocab:'audio/v/', gonegirl:'audio/f/', modernfamily:'audio/f/', shameless:'audio/f/', general:'audio/f/', spkvocab:'audio/sv/', lisvocab:'audio/lv/'})[deck];
/* item text helpers */
App.head = it => it.w || it.t;
App.gloss = it => it.zh || '';

/* ---------- audio ---------- */
const A = new Audio(); A.preload='auto'; App.audio = A;
let queue=[], qi=0, onDone=null, curToken=0, playlistMode=false;
App.isPlaying = () => !A.paused && !A.ended;
function speakTTS(text, rate){
  return new Promise(res=>{
    try{
      if(!('speechSynthesis' in window)) return res(false);
      const u=new SpeechSynthesisUtterance(text); u.lang='en-GB'; u.rate=rate||1;
      u.onend=()=>res(true); u.onerror=()=>res(false);
      speechSynthesis.cancel(); speechSynthesis.speak(u);
      setTimeout(()=>res(true), 20000);
    }catch(e){ res(false); }
  });
}
/* play one source: {src} or {tts} ; returns promise resolved when ended */
App.playOne = (src, opts={}) => new Promise(res=>{
  const tok = ++curToken;
  if(src && src.tts && !src.src){ speakTTS(src.tts, opts.rate).then(()=>res(tok===curToken)); return; }
  const url = typeof src==='string'? src : src.src;
  const fallback = typeof src==='object' && src.alt;
  A.onended = () => res(tok===curToken);
  A.onerror = () => {
    if(fallback && A.src.indexOf(fallback)<0){ A.src=fallback; A.play().catch(()=>res(false)); return; }
    if(src.tts) speakTTS(src.tts, opts.rate).then(()=>res(tok===curToken)); else res(false);
  };
  A.src = url; A.playbackRate = opts.rate || 1; try{ A.preservesPitch = true; }catch(e){}
  const p = A.play(); if(p && p.catch) p.catch(()=>{ if(src.tts) speakTTS(src.tts, opts.rate).then(()=>res(tok===curToken)); else res(false); });
});
App.stop = () => { curToken++; try{ A.pause(); }catch(e){} try{ speechSynthesis.cancel(); }catch(e){} };
App.sleep = ms => new Promise(r=>setTimeout(r,ms));
/* human recording lookup (Wiktionary / Wikimedia Commons via dictionaryapi.dev), cached */
const HKEY='ela-human';
let HUM={}; try{ HUM=JSON.parse(localStorage.getItem(HKEY)||'{}'); }catch(e){}
App.humanAudio = async word => {
  const w = String(word||'').trim().toLowerCase();
  if(!w || /\s/.test(w)) return null;
  if(w in HUM) return HUM[w];
  try{
    const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(w));
    if(!r.ok){ HUM[w]=null; } else {
      const j = await r.json(); const ph = (j[0]&&j.flatMap(e=>e.phonetics||[]))||[];
      const pick = ph.find(p=>p.audio && /-uk\.mp3$/.test(p.audio)) || ph.find(p=>p.audio && /-us\.mp3$/.test(p.audio)) || ph.find(p=>p.audio);
      HUM[w] = pick ? pick.audio : null;
    }
    try{ localStorage.setItem(HKEY, JSON.stringify(HUM)); }catch(e){}
    return HUM[w];
  }catch(e){ return null; }
};
/* word sound for an item */
App.wordSrc = async it => {
  const base = App.audioBase(it._deck);
  const local = it._mine ? null : (base + it.id + (it._deck==='vocab'?'-w':it.k?'-t':'-w') + '.mp3');
  if(S.set.human && (it._deck==='vocab' || it._deck==='lisvocab' || it._deck==='spkvocab' || it._mine)){
    const h = await App.humanAudio(App.head(it));
    if(h) return {src:h, alt:local, tts:App.head(it)};
  }
  if(it._mine) return {src:it.audio||'', tts:App.head(it)};
  return {src:local, tts:App.head(it)};
};
App.exSrcs = it => {
  const base = App.audioBase(it._deck); const out=[];
  if(it._mine){ if(it.ex) out.push({tts:it.ex}); return out; }
  if(it._deck==='vocab') (it.senses||[]).forEach((s,i)=>out.push({src:base+it.id+'-s'+i+'.mp3', tts:s.ex}));
  else if(it.k) out.push({src:base+it.id+'-e.mp3', tts:it.ex});
  else out.push({src:base+it.id+'-e.mp3', tts:it.ex});
  return out;
};
App.filmSrc = it => { if(!it.film || it._mine) return null; return {src:App.audioBase(it._deck)+it.id+'-f.mp3', tts:it.film.en.replace(/\b[A-Z][A-Za-z]{0,10}:\s/g,'')}; };
App.say = async (srcPromise, opts) => { const s = await srcPromise; return App.playOne(s, opts); };
/* speaker button delegation: data-say='{"src":..,"tts":..}' */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-say]'); if(!b) return;
  e.stopPropagation();
  try{ const s = JSON.parse(b.dataset.say); App.stop(); await App.playOne(s, {rate: b.dataset.rate? +b.dataset.rate : 1}); }catch(err){}
});
App.spk = (src, cls='', rate) => `<button class="spk ${cls}" data-say='${esc(JSON.stringify(src))}' ${rate?`data-rate="${rate}"`:''} aria-label="播放">${App.svg('sound')}</button>`;

/* ---------- SRS ---------- */
/* rating: 2 = 認識, 1 = 模糊, 0 = 不認識 */
App.card = id => S.srs[id];
App.status = id => { const c=S.srs[id]; if(!c) return 'new'; if(c.wrong && !c.fixed) return 'wrong'; if(c.int>=21) return 'master'; return 'learn'; };
App.isDue = id => { const c=S.srs[id]; return !!c && c.due <= Date.now(); };
App.rate = (id, r, deck) => {
  const now=Date.now(); let c=S.srs[id]; const isNew=!c;
  if(!c) c = S.srs[id] = {int:0, ease:2.4, reps:0, lapses:0, wrong:0, ok:0, d:deck, first:now};
  c.last = r; c.lastAt = now; c.reps++;
  if(r===2){
    c.int = c.int<1 ? (isNew?3:1) : Math.round(c.int*c.ease);
    c.ok = (c.ok||0)+1; if(c.wrong && c.ok>=2) c.fixed = true;
  } else if(r===1){
    c.int = Math.max(1, Math.round((c.int||1)*1.2)); c.ease = Math.max(1.3, c.ease-0.15); c.ok=0;
  } else {
    c.int = 0; c.ease = Math.max(1.3, c.ease-0.2); c.lapses++; c.wrong++; c.fixed=false; c.ok=0;
  }
  c.due = r===0 ? now + 10*60e3 : now + c.int*DAY - 3600e3;
  if(r===0) c.due = now + DAY - 3600e3; /* back tomorrow; the round repeats it at the end */
  const dr = App.dayRec(); if(isNew) dr.nw++; else dr.rv++;
  App.addXp(isNew?10:5, false);
  App.save();
  return isNew;
};

/* ---------- XP / gems / streak / badges ---------- */
App.level = xp => { let lv=1, need=100, acc=0; while(xp >= acc+need){ acc+=need; lv++; need=Math.round(need*1.18); } return {lv, cur:xp-acc, need}; };
App.addXp = (n, show=true) => {
  S.xp += n; const dr=App.dayRec(); const before = dr.xp; dr.xp += n;
  if(Math.floor(S.xp/50) > Math.floor((S.xp-n)/50)) S.gems += 1;
  if(!dr.goal && dr.xp >= S.set.goalXp){ dr.goal = true; S.gems += 5; App.toast('今日目標完成！+5 寶石'); App.badgeCheck(); }
  else if(show) App.toast('+'+n+' XP');
  App.save(); App.hud();
};
App.streak = () => {
  /* consecutive days with any XP, ending today or yesterday */
  let n=0, t=Date.now(); if(!(S.days[App.dayKey(t)]||{}).xp) t-=DAY;
  while((S.days[App.dayKey(t)]||{}).xp){ n++; t-=DAY; }
  return n;
};
App.hud = () => {
  const s=App.streak(); const lv=App.level(S.xp).lv;
  $('#hud').innerHTML = `<span class="chip" title="連續學習天數"><i>${App.svg('fire')}</i>${s}</span><span class="chip" title="寶石"><i>${App.svg('gem')}</i>${S.gems}</span><span class="chip" title="等級"><i>${App.svg('bolt')}</i>Lv${lv}</span>`;
};
App.BADGES = [
  {id:'first', name:'第一步', d:'學會第 1 個新詞', ic:'spark', test:()=>App.learnedCount()>=1},
  {id:'w50', name:'50 詞', d:'累積學 50 個詞', ic:'book', test:()=>App.learnedCount()>=50},
  {id:'w200', name:'200 詞', d:'累積學 200 個詞', ic:'book', test:()=>App.learnedCount()>=200},
  {id:'w500', name:'500 詞', d:'累積學 500 個詞', ic:'trophy', test:()=>App.learnedCount()>=500},
  {id:'w1000', name:'千詞達人', d:'累積學 1,000 個詞', ic:'trophy', test:()=>App.learnedCount()>=1000},
  {id:'goal1', name:'達標', d:'完成 1 次每日目標', ic:'target', test:()=>Object.values(S.days).some(d=>d.goal)},
  {id:'goal7', name:'達標 7 次', d:'完成 7 次每日目標', ic:'target', test:()=>Object.values(S.days).filter(d=>d.goal).length>=7},
  {id:'s3', name:'連續 3 天', d:'連續學習 3 天', ic:'fire', test:()=>App.streak()>=3},
  {id:'s7', name:'連續 7 天', d:'連續學習 7 天', ic:'fire', test:()=>App.streak()>=7},
  {id:'s30', name:'連續 30 天', d:'連續學習 30 天', ic:'fire', test:()=>App.streak()>=30},
  {id:'fix10', name:'錯詞剋星', d:'解決 10 個錯詞', ic:'check', test:()=>Object.values(S.srs).filter(c=>c.wrong&&c.fixed).length>=10},
  {id:'mine10', name:'收藏家', d:'生詞本加 10 個詞', ic:'plus', test:()=>S.mine.length>=10},
  {id:'film50', name:'追劇學英文', d:'影視表達學 50 條', ic:'film', test:()=>Object.values(S.srs).filter(c=>c.d&&c.d!=='vocab'&&c.d!=='spkvocab'&&c.d!=='lisvocab').length>=50},
  {id:'shadow10', name:'跟讀 10 次', d:'錄音跟讀 10 次', ic:'rec', test:()=>Object.keys(S.rec).length>=10},
  {id:'spk1', name:'開口說', d:'完成 1 次口說估分', ic:'mic', test:()=>S.spk.length>=1},
  {id:'lis5', name:'耳朵打開', d:'完成 5 篇聽力', ic:'head', test:()=>Object.keys(S.lis).length>=5},
  {id:'drill100', name:'細節控', d:'專項練習答對 100 題', ic:'ear', test:()=>Object.values(S.drill).reduce((a,b)=>a+(b.ok||0),0)>=100},
  {id:'hour', name:'專注 1 小時', d:'累積有效學習 60 分鐘', ic:'clock', test:()=>App.totalSecs()>=3600}
];
App.learnedCount = () => Object.keys(S.srs).length;
App.badgeCheck = () => { let got=[]; App.BADGES.forEach(b=>{ if(!S.badges[b.id] && b.test()){ S.badges[b.id]=Date.now(); got.push(b.name); } }); if(got.length){ App.toast('獲得徽章：'+got.join('、')); App.save(); } };

/* ---------- active study time ---------- */
App.CATS = {nw:'學新詞', rv:'複習', sh:'跟讀', play:'播放模式', rnd:'隨機聽', pr:'練習', spk:'口語', lis:'聽力', read:'閱讀'};
let cat=null, lastAct=0;
App.setCat = c => { cat = c; lastAct = Date.now(); };
['pointerdown','keydown','touchstart','wheel','input'].forEach(ev=>document.addEventListener(ev, ()=>{ lastAct=Date.now(); }, {passive:true}));
App.totalSecs = () => Object.values(S.time).reduce((a,d)=>a+Object.values(d).reduce((x,y)=>x+y,0),0);
setInterval(()=>{
  if(!cat || document.hidden) return;
  const audioOn = App.isPlaying() || (window.speechSynthesis && speechSynthesis.speaking);
  const active = (Date.now()-lastAct < 45e3) || ((cat==='play'||cat==='rnd'||cat==='lis') && (audioOn || App.Play && App.Play.on));
  if(!active) return;
  const d = S.time[App.today()] = S.time[App.today()] || {};
  d[cat] = (d[cat]||0) + 1;
  if(Date.now()%15000 < 1000) App.save();
}, 1000);

/* ---------- reminder ---------- */
App.checkReminder = () => {
  const b=$('#banner'); const dr=App.dayRec();
  if(!S.set.remindOn || dr.goal){ b.hidden=true; return; }
  const [h,m]=(S.set.remind||'21:00').split(':').map(Number); const now=new Date();
  if(now.getHours()*60+now.getMinutes() >= h*60+m){
    b.hidden=false; b.innerHTML=`今天的目標還差 ${Math.max(0,S.set.goalXp-dr.xp)} XP，花 5 分鐘學幾個詞就好 <a href="#/learn">開始</a>`;
    const k='ela-notified-'+App.today();
    if(!localStorage.getItem(k) && 'Notification' in window && Notification.permission==='granted'){
      localStorage.setItem(k,'1');
      navigator.serviceWorker && navigator.serviceWorker.ready.then(r=>r.showNotification('英語學習',{body:'今天的目標還沒完成，花 5 分鐘複習一下吧。',icon:'icon-192.png',tag:'daily'})).catch(()=>{});
    }
  } else b.hidden=true;
};
setInterval(App.checkReminder, 60e3);

/* ---------- router ---------- */
const routes = {};
App.route = (name, fn) => routes[name] = fn;
let curView='';
App.go = h => { location.hash = h; };
App.setTitle = (t, back) => { $('#title').textContent = t; $('#backBtn').hidden = !back; };
$('#backBtn').addEventListener('click', ()=>{ App.stop(); if(history.length>1) history.back(); else App.go('#/home'); });
async function render(){
  const h = (location.hash||'#/home').slice(2).split('/');
  const name = h[0]||'home';
  if(App.Play && App.Play.on && name!=='play') {/* keep playing in background */}
  else if(curView && curView!==name) App.stop();
  curView = name;
  App.setCat(null);
  $$('#tabs a').forEach(a=>a.classList.toggle('on', a.dataset.t === ((App.TAB||{})[name] || name)));
  const v = $('#view'); v.innerHTML = '<p class="muted center">載入中…</p>';
  try{ await (routes[name]||routes.home)(h.slice(1).map(decodeURIComponent), v); }
  catch(e){ console.error(e); v.innerHTML = `<div class="card"><b>讀取失敗</b><p class="muted">${esc(e.message)}。請確認網路後重新整理。</p></div>`; }
  window.scrollTo(0,0); App.hud(); App.checkReminder();
}
window.addEventListener('hashchange', render);
App.start = () => {
  $$('#tabs i[data-ic]').forEach(i=>i.innerHTML=App.svg(i.dataset.ic));
  App.hud(); render();
  App.badgeCheck();
};
})();
