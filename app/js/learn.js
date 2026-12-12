/* 英語學習&閱讀&雅思 — home, learning flow, word book, 生詞本, 錯詞本, play mode, shadowing */
(function(){
'use strict';
const {$, $$, esc, S} = App;
const LV = {1:'核心高頻',2:'常用',3:'進階'};
const KIND = {word:'單字', phrase:'片語', collocation:'搭配', pattern:'句型'};
const FILM_NOTE = '原創情境例句，非劇中原台詞';

/* ---------- card rendering ---------- */
function filmBox(it){
  if(!it.film) return '';
  const f = it.film, src = App.filmSrc(it);
  return `<div class="film"><div class="spread"><span class="lab">🎬 ${esc(f.show||App.DECKS[it._deck].short)}｜${esc(f.scene||'')}</span>${src?App.spk(src,'p sm'):''}</div>
  <div class="ex">${esc(f.en)}</div><div class="exz">${esc(f.zh)}</div><div class="small muted">${FILM_NOTE}</div></div>`;
}
function exLine(text, zh, src){
  return `<div class="row nw" style="align-items:flex-start">${src?App.spk(src,'sm'):''}<div><div class="ex">${esc(text)}</div><div class="exz">${esc(zh||'')}</div></div></div>`;
}
App.cardFront = (it, srcHint) => {
  const head = App.head(it);
  const lvl = it.lv ? `<span class="pill">${LV[it.lv]}</span>` : it.k ? `<span class="pill p">${KIND[it.k]||it.k}</span>` : it.gZh ? `<span class="pill p">${esc(it.gZh)}</span>` : it._mine ? '<span class="pill y">我的生詞</span>' : '';
  return `<div class="row">${lvl}<span class="pill b">${esc(App.DECKS[it._deck].short)}</span></div>
  <div class="word ${head.length>18?'mid':''}" data-sayword>${esc(head)}</div>
  ${it.ipa?`<div class="ipa">${esc(it.ipa)} ${it.pos?`<span class="pill">${esc(it.pos)}</span>`:''}</div>`:''}
  ${it.tip?`<div class="tip">🔊 發音提示：${esc(it.tip)}</div>`:''}`;
};
App.cardBack = it => {
  const ex = App.exSrcs(it);
  let h = `<div class="def">${esc(it.zh||'')}</div>${it.en?`<div class="muted">${esc(it.en)}</div>`:''}`;
  if(it.senses && it.senses.length){
    h += it.senses.map((s,i)=>`<div class="sense">${it.senses.length>1?`<b>${i+1}. ${esc(s.pos||'')} ${esc(s.zh||'')}</b> <span class="small muted">${esc(s.en||'')}</span>`:''}${exLine(s.ex, s.exZh, ex[i])}</div>`).join('');
  } else if(it.ex){
    if(it.use) h += `<div class="note" style="margin:8px 0">💡 ${esc(it.use)}</div>`;
    h += `<div class="sense">${exLine(it.ex, it.exZh, ex[0])}</div>`;
  }
  const kv = [];
  if(it.col && it.col.length) kv.push(['搭配', it.col.map(esc).join('；')]);
  if(it.root) kv.push(['詞根詞綴', esc(it.root)]);
  if(it.fam && it.fam.length) kv.push(['同根詞', it.fam.map(esc).join('、')]);
  if(it.conf && it.conf.length) kv.push(['易混詞', it.conf.map(c=>`<b>${esc(c.w)}</b> ${esc(c.zh)}`).join('；')]);
  if(it.g) kv.push(['主題', esc(it.g+'　'+(it.gZh||''))]);
  if(kv.length) h += `<dl class="kv">${kv.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  h += filmBox(it);
  h += `<div class="row" style="margin-top:6px"><button class="btn w sm" data-shadow>${App.svg('rec')} 跟讀</button></div>`;
  return h;
};
function bindCard(root, it){
  const w = root.querySelector('[data-sayword]');
  if(w) w.onclick = async () => { App.stop(); App.playOne(await App.wordSrc(it)); };
  root.querySelectorAll('[data-shadow]').forEach(b=>b.onclick = ()=>App.shadowSheet(it));
}
App.openItem = it => {
  App.sheet(`<div class="study" style="box-shadow:none;border:0;padding:0">${App.cardFront(it)}<hr style="border:0;border-top:2px dashed var(--line)">${App.cardBack(it)}${statusLine(it)}</div>`);
  bindCard($('#sheetBody'), it);
  App.wordSrc(it).then(s=>App.playOne(s));
};
function statusLine(it){
  const c = S.srs[it.id]; if(!c) return '<p class="small muted">狀態：未學</p>';
  const lab = {2:'認識',1:'模糊',0:'不認識'}[c.last];
  return `<p class="small muted">狀態：${{learn:'學習中',master:'已掌握',wrong:'錯詞'}[App.status(it.id)]||''}｜上次：${lab}｜下次複習：${new Date(c.due).toLocaleDateString('zh-TW')}${c.wrong?`｜錯 ${c.wrong} 次`:''}</p>`;
}

/* ---------- home ---------- */
App.route('home', async (a, v) => {
  App.setTitle('英語學習&閱讀&雅思', false);
  const dr = App.dayRec(); const lv = App.level(S.xp); const st = App.streak();
  const pct = Math.min(100, Math.round(dr.xp/S.set.goalXp*100));
  const items = await App.deckItems('vocab');
  const due = items.filter(i=>App.isDue(i.id)).length;
  const lastDay = Object.keys(S.days).filter(k=>S.days[k].xp).sort().pop();
  const gap = lastDay ? Math.round((new Date(App.today()) - new Date(lastDay))/864e5) : 0;
  const welcome = gap>=2 ? `<div class="card" style="background:var(--pl);border-color:#E0CCFF"><b>歡迎回來 👋</b><p>隔了 ${gap} 天沒關係，今天從 5 個詞開始就好，慢慢接上就行。</p></div>` : '';
  v.innerHTML = `${welcome}
  <div class="card">
    <div class="spread"><b>今日目標</b><span class="small muted">${dr.xp} / ${S.set.goalXp} XP</span></div>
    <div class="bar" style="margin:8px 0"><i style="width:${pct}%"></i></div>
    <div class="grid3" style="margin-top:10px">
      <div class="stat"><b>${dr.nw}</b><span>新詞</span></div>
      <div class="stat"><b>${dr.rv}</b><span>複習</span></div>
      <div class="stat"><b>${Math.round(((S.time[App.today()]?Object.values(S.time[App.today()]).reduce((x,y)=>x+y,0):0))/60)}</b><span>分鐘</span></div>
    </div>
    <p class="small muted" style="margin-top:8px">🔥 連續 ${st} 天　💎 ${S.gems}　⚡ Lv${lv.lv}（${lv.cur}/${lv.need}）</p>
  </div>
  <a class="btn block" href="#/session/vocab" style="min-height:64px;font-size:20px">${App.svg('spark')} 開始今天這一輪${due?`（${due} 個到期）`:''}</a>
  <p class="small muted center">新詞和到期複習混在同一輪，沒記住的會在本輪最後再出現一次</p>
  <div class="grid" style="margin-top:12px">
    ${tile('#/learn','spark','學習','單字、影視表達一起學','var(--g)')}
    ${tile('#/play','walk','播放模式','走路時自動連播','#2F80FF')}
    ${tile('#/play/rnd','dice','隨機聽','隨機抽已學過的詞','#FF5FB0')}
    ${tile('#/mine','plus','生詞本',S.mine.length+' 個','#00BFA6')}
    ${tile('#/wrong','x','錯詞本',wrongCount()+' 個未解決','#FF4D6D')}
    ${tile('#/ielts','mic','雅思口說聽力','範文、估分、聽寫、專項','#8E3CFF')}
    ${tile('#/read','read','每日一文','來自你的雅思網站','#FF8A00')}
    ${tile('#/stats','chart','學習時長','今天／7 天／總計','#2F80FF')}
  </div>
  <p class="small muted center" style="margin-top:18px">內容全部原創；數量未覆蓋完整的地方都標成「精選」。<a href="#/about">關於內容與音檔</a></p>`;
});
function tile(href, ic, t, s, c){ return `<a class="tile" href="${href}">${App.icon(ic,c)}<b>${t}</b><small>${s}</small></a>`; }
App.tile = tile;
function wrongCount(){ return Object.values(S.srs).filter(c=>c.wrong && !c.fixed).length; }

/* ---------- learn hub ---------- */
App.route('learn', async (a, v) => {
  App.setTitle('學習', false);
  let h = '<h2>選一個詞庫開始一輪</h2><p class="muted small">每個詞庫的進度各自獨立。一輪 = 新詞 + 到期複習，混在一起學。</p><div class="grid">';
  for(const [k,d] of Object.entries(App.DECKS)){
    const learned = Object.values(S.srs).filter(c=>c.d===k).length;
    const due = Object.values(S.srs).filter(c=>c.d===k && c.due<=Date.now()).length;
    h += `<a class="tile" href="#/session/${k}">${App.icon(d.icon,d.color)}<b>${d.short}</b><small>${d.tag}<br>已學 ${learned}${due?`｜到期 ${due}`:''}</small></a>`;
  }
  h += `</div><h3>其他練法</h3><div class="grid">
   ${tile('#/session/wrong','x','錯詞專項練','只練還沒解決的錯詞','#FF4D6D')}
   ${tile('#/play','walk','播放模式','詞 → 例句 → 影視例句','#2F80FF')}
   ${tile('#/play/rnd','dice','隨機聽','打亂順序隨機播','#FF5FB0')}</div>`;
  v.innerHTML = h;
});

/* ---------- learning session ---------- */
let SES = null;
App.route('session', async (a, v) => {
  const deck = a[0] || 'vocab';
  const isWrong = deck==='wrong';
  App.setTitle(isWrong ? '錯詞專項練' : App.DECKS[deck].name, true);
  let pool;
  if(isWrong){ pool = (await allItems()).filter(it=>{ const c=S.srs[it.id]; return c && c.wrong && !c.fixed; }); }
  else pool = await App.deckItems(deck);
  const now = Date.now();
  let rev = pool.filter(it=>S.srs[it.id] && (isWrong || S.srs[it.id].due<=now)).sort((x,y)=>S.srs[x.id].due-S.srs[y.id].due);
  let nw = isWrong ? [] : pool.filter(it=>!S.srs[it.id]);
  if(deck==='vocab') nw.sort((x,y)=>(y._mine?1:0)-(x._mine?1:0) || (x.lv||0)-(y.lv||0));
  rev = rev.slice(0, isWrong ? 40 : S.set.goalRev);
  nw = nw.slice(0, S.set.goalNew);
  const q = [];
  while(nw.length || rev.length){
    if(nw.length) q.push({it:nw.shift(), isNew:true});
    if(rev.length) q.push({it:rev.shift(), isNew:false});
    if(rev.length > nw.length*2 && rev.length) q.push({it:rev.shift(), isNew:false});
  }
  if(!q.length){
    v.innerHTML = `<div class="card center">${App.icon('trophy','var(--yellow)','big')}<h2>這個詞庫今天都學完了</h2><p class="muted">沒有到期複習，新詞也學完了。可以換個詞庫，或用播放模式聽一聽。</p><div class="row" style="justify-content:center"><a class="btn" href="#/learn">換詞庫</a><a class="btn w" href="#/play">播放模式</a></div></div>`;
    return;
  }
  SES = {deck, q, i:0, again:[], phase:'main', done:{nw:0, rv:0, ok:0}, v};
  showCard();
});
async function allItems(){
  const out=[]; for(const k of Object.keys(App.DECKS)){ (await App.deckItems(k)).forEach(i=>out.push(i)); } return out;
}
App.allItems = allItems;
async function showCard(){
  const s = SES, v = s.v;
  if(!document.body.contains(v) || location.hash.indexOf('#/session')!==0) return;
  const list = s.phase==='main' ? s.q : s.again;
  if(s.i >= list.length){
    if(s.phase==='main' && s.again.length){ s.phase='again'; s.i=0; App.toast('本輪最後：再看一次沒記住的詞'); return showCard(); }
    return endSession();
  }
  const {it, isNew} = list[s.i];
  App.setCat(s.phase==='again' ? 'rv' : isNew ? 'nw' : 'rv');
  const total = s.q.length + s.again.length, pos = (s.phase==='main'? s.i : s.q.length + s.i) + 1;
  v.innerHTML = `<div class="spread small muted"><span>${s.phase==='again'?'本輪最後複習':isNew?'🆕 新詞':'🔁 複習'}</span><span>${pos} / ${total}</span></div>
  <div class="bar" style="margin:6px 0 12px"><i style="width:${Math.round(pos/total*100)}%"></i></div>
  <div class="study" id="st">${App.cardFront(it)}<div id="back" class="hidden"><hr style="border:0;border-top:2px dashed var(--line)">${App.cardBack(it)}</div>
  <button class="btn w block" id="reveal" style="margin-top:14px">看解釋</button></div>
  <div class="rate" id="rate">
    <button class="btn" data-r="2">${App.svg('check')}認識</button>
    <button class="btn y" data-r="1">${App.svg('maybe')}模糊</button>
    <button class="btn r" data-r="0">${App.svg('x')}不認識</button>
  </div>
  <div class="row" style="justify-content:center;margin-top:12px"><button class="btn w sm" id="wsay">${App.svg('sound')} 再聽一次</button><button class="btn w sm" id="quit">結束這一輪</button></div>`;
  bindCard(v, it);
  const wsrc = await App.wordSrc(it);
  $('#wsay').onclick = ()=>{ App.stop(); App.playOne(wsrc); };
  $('#quit').onclick = endSession;
  const reveal = () => { if(!$('#back').classList.contains('hidden')) return; $('#back').classList.remove('hidden'); $('#reveal').classList.add('hidden'); if(S.set.autoEx) autoEx(it); };
  $('#reveal').onclick = reveal;
  $$('#rate [data-r]').forEach(b=>b.onclick = ()=>{
    const r = +b.dataset.r;
    if(s.phase==='main'){
      App.rate(it.id, r, it._deck); if(isNew) s.done.nw++; else s.done.rv++; if(r===2) s.done.ok++;
      if(r===0 || (r===1 && isNew)) s.again.push({it, isNew:false});
    } else { App.addXp(2,false); }
    App.badgeCheck();
    if(r===2 && $('#back').classList.contains('hidden')){ s.i++; App.stop(); return showCard(); }
    /* show the answer, then a next button */
    reveal();
    $('#rate').innerHTML = `<button class="btn p" style="grid-column:1/-1" id="nx">下一個 →</button>`;
    $('#nx').onclick = ()=>{ s.i++; App.stop(); showCard(); };
  });
  if(S.set.autoplay) App.playOne(wsrc);
  prefetch(list.slice(s.i+1, s.i+4).map(x=>x.it));
}
function prefetch(items){ if(!S.set.human) return; items.forEach(it=>{ if(it._deck==='vocab'||it._deck==='spkvocab'||it._deck==='lisvocab') App.humanAudio(App.head(it)); }); }
async function autoEx(it){
  const tok = SES; const ex = App.exSrcs(it);
  await App.sleep(400);
  for(const src of ex.slice(0,2)){ if(tok!==SES || !document.body.contains($('#back'))) return; const ok = await App.playOne(src); if(!ok) return; await App.sleep(500); }
}
function endSession(){
  const s = SES; App.stop(); App.setCat(null);
  const dr = App.dayRec();
  s.v.innerHTML = `<div class="card center">${App.icon('trophy','var(--yellow)','big')}<h2>這一輪完成！</h2>
  <div class="grid3"><div class="stat"><b>${s.done.nw}</b><span>新詞</span></div><div class="stat"><b>${s.done.rv}</b><span>複習</span></div><div class="stat"><b>${s.again.length}</b><span>本輪再看</span></div></div>
  <p class="muted" style="margin-top:10px">今天 ${dr.xp} / ${S.set.goalXp} XP${dr.goal?'，目標已達成 🎉':''}</p>
  <div class="row" style="justify-content:center"><a class="btn" href="#/session/${s.deck}" onclick="setTimeout(()=>dispatchEvent(new HashChangeEvent('hashchange')),0)">再來一輪</a><a class="btn w" href="#/play">用播放模式複習</a><a class="btn w" href="#/home">回首頁</a></div></div>`;
  App.badgeCheck();
}

/* ---------- library / word book ---------- */
App.route('library', async (a, v) => {
  const deck = a[0] || 'vocab'; const d = App.DECKS[deck];
  App.setTitle('詞庫', false);
  const items = await App.deckItems(deck);
  const st = {q:'', f:'all', lv:0, page:0};
  v.innerHTML = `<div class="seg" id="decks">${Object.entries(App.DECKS).map(([k,x])=>`<button data-k="${k}" class="${k===deck?'on':''}">${x.short}</button>`).join('')}</div>
   <div class="spread"><h2 style="margin:0">${d.name}</h2><span class="pill p">${d.tag}</span></div>
   <p class="small muted">${deck==='vocab'?'雅思／托福常見詞的精選版，不是完整的 5,000–6,000 字；之後會分批補齊。':'原創講解與例句，影視例句都是原創情境，非劇中原台詞。'}</p>
   <input class="input" id="q" type="search" placeholder="搜尋英文或中文" autocomplete="off">
   <div class="seg" id="fs" style="margin-top:8px">${[['all','全部'],['new','未學'],['learn','學習中'],['master','已掌握'],['wrong','錯詞'],['due','到期']].map(([k,t])=>`<button data-f="${k}" class="${k==='all'?'on':''}">${t}</button>`).join('')}</div>
   ${deck==='vocab'?`<div class="seg" id="ls">${[[0,'全部級別'],[1,'核心高頻'],[2,'常用'],[3,'進階']].map(([k,t])=>`<button data-l="${k}" class="${k===0?'on':''}">${t}</button>`).join('')}</div>`:''}
   <div id="cnt" class="small muted"></div><ul class="list" id="ul"></ul><div class="pager" id="pg"></div>`;
  $$('#decks button').forEach(b=>b.onclick=()=>App.go('#/library/'+b.dataset.k));
  const draw = () => {
    const q = st.q.trim().toLowerCase();
    let f = items.filter(it=>{
      if(q && !(App.head(it).toLowerCase().includes(q) || (it.zh||'').includes(q))) return false;
      if(st.lv && it.lv!==st.lv) return false;
      if(st.f==='all') return true;
      if(st.f==='due') return App.isDue(it.id);
      return App.status(it.id)===st.f;
    });
    const per=30, pages=Math.max(1,Math.ceil(f.length/per)); st.page=Math.min(st.page,pages-1);
    $('#cnt').textContent = `共 ${f.length} 條`;
    $('#ul').innerHTML = f.slice(st.page*per, st.page*per+per).map((it,i)=>`<li data-i="${items.indexOf(it)}">${App.spk({src:'',tts:App.head(it)},'sm')}<div class="grow"><b>${esc(App.head(it))}</b> ${it.ipa?`<span class="small muted">${esc(it.ipa)}</span>`:''}<div class="z">${esc(it.zh||'')}</div></div>${badge(it)}</li>`).join('') || '<p class="muted center">沒有符合的詞</p>';
    $$('#ul li').forEach(li=>{
      const it = items[+li.dataset.i];
      li.onclick = ()=>App.openItem(it);
      const sp = li.querySelector('.spk'); sp.removeAttribute('data-say');
      sp.onclick = async e=>{ e.stopPropagation(); App.stop(); App.playOne(await App.wordSrc(it)); };
    });
    $('#pg').innerHTML = `<button class="btn w sm" ${st.page?'':'disabled'} id="pv">‹ 上一頁</button><span class="small">${st.page+1} / ${pages}</span><button class="btn w sm" ${st.page<pages-1?'':'disabled'} id="nx">下一頁 ›</button>`;
    $('#pv').onclick=()=>{st.page--;draw();window.scrollTo(0,0);}; $('#nx').onclick=()=>{st.page++;draw();window.scrollTo(0,0);};
  };
  $('#q').oninput = e=>{ st.q=e.target.value; st.page=0; draw(); };
  $$('#fs button').forEach(b=>b.onclick=()=>{ $$('#fs button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); st.f=b.dataset.f; st.page=0; draw(); });
  $$('#ls button').forEach(b=>b.onclick=()=>{ $$('#ls button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); st.lv=+b.dataset.l; st.page=0; draw(); });
  draw();
});
function badge(it){
  const s = App.status(it.id);
  return {new:'<span class="pill" style="background:#eee;color:#666">未學</span>', learn:'<span class="pill">學習中</span>', master:'<span class="pill p">已掌握</span>', wrong:'<span class="pill r">錯詞</span>'}[s];
}

/* ---------- 生詞本 ---------- */
App.route('mine', async (a, v) => {
  App.setTitle('生詞本', true); App.setCat('nw');
  v.innerHTML = `<div class="card"><b>加一個生詞</b><p class="small muted">自動查音標、釋義、例句和中文翻譯；查不到可以自己填。加入的詞會優先排進下一輪新詞。</p>
   <div class="row nw"><input class="input" id="nw" placeholder="輸入英文單字或片語" autocapitalize="off" autocomplete="off"><button class="btn" id="look">查詢</button></div><div id="form"></div></div>
   <h3>我的生詞（${S.mine.length}）</h3><ul class="list" id="ul"></ul>`;
  const drawList = () => {
    $('#ul').innerHTML = S.mine.map((m,i)=>`<li data-i="${i}"><div class="grow"><b>${esc(m.w)}</b> <span class="small muted">${esc(m.ipa||'')}</span><div class="z">${esc(m.zh||'')}</div></div>${badge(m)}<button class="btn w sm" data-del="${i}" aria-label="刪除">刪除</button></li>`).join('') || '<p class="muted">還沒有生詞，從上面加第一個吧。</p>';
    $$('#ul li').forEach(li=>li.onclick=e=>{ if(e.target.closest('[data-del]')) return; const m=S.mine[+li.dataset.i]; m._deck='vocab'; m._mine=true; App.openItem(m); });
    $$('[data-del]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const m=S.mine[+b.dataset.del]; if(confirm(`刪除「${m.w}」？`)){ S.mine.splice(+b.dataset.del,1); App.save(); drawList(); } });
  };
  drawList();
  const doLook = async () => {
    const w = $('#nw').value.trim(); if(!w) return;
    if(S.mine.some(m=>m.w.toLowerCase()===w.toLowerCase())){ App.toast('生詞本裡已經有這個詞'); return; }
    $('#form').innerHTML = '<p class="muted">查詢中…</p>';
    const r = await lookup(w);
    $('#form').innerHTML = `<p class="small ${r.found?'ok':'muted'}">${r.found?'已找到：'+esc(r.from):'查不到完整資料，可自己填寫。'}</p>
     ${field('w','單字',r.w)}${field('ipa','音標',r.ipa)}${field('pos','詞性',r.pos)}${field('zh','中文釋義',r.zh)}${field('en','英文釋義',r.en)}${field('ex','例句',r.ex)}${field('exZh','例句翻譯',r.exZh)}
     <button class="btn block" id="add">加入生詞本</button>`;
    $('#add').onclick = () => {
      const g = k => $('#f-'+k).value.trim();
      const m = {id:'m:'+g('w').toLowerCase(), w:g('w'), ipa:g('ipa'), pos:g('pos'), zh:g('zh'), en:g('en'), senses:[{pos:g('pos'), zh:g('zh'), en:g('en'), ex:g('ex'), exZh:g('exZh')}], ex:g('ex'), audio:r.audio||'', added:Date.now()};
      if(!m.w){ App.toast('請輸入單字'); return; }
      S.mine.unshift(m); App.save(); App.badgeCheck(); App.toast('已加入，會排進下一輪新詞');
      $('#nw').value=''; $('#form').innerHTML=''; drawList();
    };
  };
  $('#look').onclick = doLook; $('#nw').onkeydown = e=>{ if(e.key==='Enter') doLook(); };
});
const field = (k, lab, val) => `<label class="small muted" for="f-${k}">${lab}</label><input class="input" id="f-${k}" value="${esc(val||'')}" style="margin-bottom:8px">`;
async function translate(text){
  if(!text) return '';
  try{
    const r = await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(text.slice(0,450))+'&langpair=en|zh-TW');
    const j = await r.json(); const t = j && j.responseData && j.responseData.translatedText;
    return (t && !/MYMEMORY WARNING|INVALID/i.test(t)) ? t : '';
  }catch(e){ return ''; }
}
async function lookup(w){
  const key = w.toLowerCase();
  for(const k of ['vocab','spkvocab','lisvocab','general','modernfamily','shameless','gonegirl']){
    const it = (await App.load(App.DECKS[k].file)).find(x=>App.head(x).toLowerCase()===key);
    if(it){ const s0 = it.senses ? it.senses[0] : {ex:it.ex, exZh:it.exZh}; return {found:true, from:'App 內建詞庫（'+App.DECKS[k].short+'）', w:App.head(it), ipa:it.ipa||'', pos:it.pos||'', zh:it.zh, en:it.en||'', ex:s0.ex, exZh:s0.exZh}; }
  }
  const r = {found:false, w, ipa:'', pos:'', zh:'', en:'', ex:'', exZh:'', audio:''};
  try{
    const res = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(key));
    if(res.ok){
      const j = await res.json(); const e = j[0]||{};
      r.ipa = e.phonetic || ((e.phonetics||[]).find(p=>p.text)||{}).text || '';
      const au = (j.flatMap(x=>x.phonetics||[])).find(p=>p.audio); r.audio = au ? au.audio : '';
      const m = (e.meanings||[])[0];
      if(m){ r.pos = ({noun:'n.',verb:'v.',adjective:'adj.',adverb:'adv.'})[m.partOfSpeech]||m.partOfSpeech; const d = (m.definitions||[])[0]||{}; r.en = d.definition||''; r.ex = (m.definitions||[]).map(x=>x.example).find(Boolean)||''; }
      r.found = true; r.from = '線上字典（Wiktionary 資料）＋自動翻譯';
    }
  }catch(e){}
  const [zh, exZh] = await Promise.all([translate(w), translate(r.ex)]);
  r.zh = zh; r.exZh = exZh; if(zh) r.found = true;
  if(!r.ex) r.ex = '';
  return r;
}

/* ---------- 錯詞本 ---------- */
App.route('wrong', async (a, v) => {
  App.setTitle('錯詞本', true);
  const items = (await allItems()).filter(it=>S.srs[it.id] && S.srs[it.id].wrong);
  let show = 'open';
  const draw = () => {
    const f = items.filter(it=> show==='all' || !S.srs[it.id].fixed).sort((x,y)=>S.srs[y.id].wrong-S.srs[x.id].wrong);
    const open = items.filter(it=>!S.srs[it.id].fixed).length;
    v.innerHTML = `<div class="card"><div class="spread"><div><b>${open}</b> 個未解決　<span class="muted small">共 ${items.length} 個標過「不認識」</span></div></div>
    <p class="small muted">錯詞在之後連續答「認識」2 次就算解決。</p>
    <a class="btn r block" href="#/session/wrong" ${open?'':'style="pointer-events:none;opacity:.5"'}>${App.svg('target')} 錯詞專項練</a></div>
    <div class="seg"><button data-s="open" class="${show==='open'?'on':''}">未解決</button><button data-s="all" class="${show==='all'?'on':''}">全部</button></div>
    <ul class="list">${f.map(it=>{ const c=S.srs[it.id]; return `<li data-id="${esc(it.id)}"><div class="grow"><b>${esc(App.head(it))}</b> <span class="pill b">${App.DECKS[it._deck].short}</span><div class="z">${esc(it.zh||'')}</div><div class="small muted">錯 ${c.wrong} 次｜上次：${{2:'認識',1:'模糊',0:'不認識'}[c.last]}｜${c.due<=Date.now()?'已到期':'未到期'}</div></div>${c.fixed?'<span class="pill">已解決</span>':'<span class="pill r">未解決</span>'}</li>`; }).join('') || '<p class="muted center">目前沒有錯詞 🎉</p>'}</ul>`;
    $$('[data-s]').forEach(b=>b.onclick=()=>{ show=b.dataset.s; draw(); });
    $$('li[data-id]').forEach(li=>li.onclick=()=>App.openItem(items.find(x=>x.id===li.dataset.id)));
  };
  draw();
});

/* ---------- play mode / random ---------- */
const Play = App.Play = {on:false, list:[], i:0, paused:false, tok:0};
App.route('play', async (a, v) => {
  const rnd = a[0]==='rnd';
  App.setTitle(rnd?'隨機聽':'播放模式', true);
  const learned = Object.keys(S.srs).length;
  v.innerHTML = `<div class="card"><p class="muted small">${rnd?'從選的範圍隨機抽詞播放。':'自動連播：單字 → 例句 → 影視例句，適合走路、通勤時聽。'}螢幕可以保持開著，用下方播放器暫停或換上下條。</p>
   <label class="small muted">詞庫</label><select class="input" id="dk">${Object.entries(App.DECKS).map(([k,d])=>`<option value="${k}">${d.name}</option>`).join('')}<option value="all">全部詞庫</option></select>
   <label class="small muted" style="display:block;margin-top:8px">範圍</label><select class="input" id="rg"><option value="today">今天學過的</option><option value="learned" selected>所有學過的（${learned}）</option><option value="wrong">錯詞</option><option value="due">到期複習</option><option value="any">整個詞庫（含未學）</option></select>
   <div class="sw"><span>播放例句</span><input type="checkbox" class="tg" id="pe" checked></div>
   <div class="sw"><span>播放影視例句</span><input type="checkbox" class="tg" id="pf" checked></div>
   <button class="btn block" id="go" style="margin-top:10px">${App.svg('play')} 開始播放</button></div><div id="now"></div>`;
  $('#go').onclick = async () => {
    const dk = $('#dk').value, rg = $('#rg').value;
    let items = dk==='all' ? await allItems() : await App.deckItems(dk);
    const td = App.today();
    items = items.filter(it=>{ const c=S.srs[it.id];
      if(rg==='any') return true; if(!c) return false;
      if(rg==='today') return App.dayKey(c.lastAt||0)===td;
      if(rg==='wrong') return c.wrong && !c.fixed;
      if(rg==='due') return c.due<=Date.now();
      return true; });
    if(!items.length){ App.toast('這個範圍目前沒有詞，換一個範圍試試'); return; }
    if(rnd) items = items.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
    Play.list = items.slice(0, 400); Play.i = 0; Play.ex = $('#pe').checked; Play.film = $('#pf').checked; Play.cat = rnd?'rnd':'play';
    startPlay();
  };
});
function playerUI(){
  const p = $('#player'); p.hidden = !Play.on;
  if(!Play.on) return;
  const it = Play.list[Play.i];
  p.innerHTML = `<button id="pp" aria-label="上一條">${App.svg('prev')}</button><button id="ptg" aria-label="播放或暫停">${App.svg(Play.paused?'play':'pause')}</button><button id="pn" aria-label="下一條">${App.svg('next')}</button><div class="t"><b>${esc(App.head(it))}</b> ${esc(it.zh||'')}<br><span style="opacity:.75">${Play.i+1} / ${Play.list.length}</span></div><button id="px" aria-label="停止">${App.svg('x')}</button>`;
  $('#pp').onclick = ()=>{ Play.i = Math.max(0, Play.i-1); run(); };
  $('#pn').onclick = ()=>{ Play.i = Math.min(Play.list.length-1, Play.i+1); run(); };
  $('#ptg').onclick = ()=>{ Play.paused = !Play.paused; if(Play.paused){ Play.tok++; App.stop(); playerUI(); } else run(); };
  $('#px').onclick = stopPlay;
  const now = $('#now'); if(now && location.hash.indexOf('#/play')===0) { now.innerHTML = `<div class="study">${App.cardFront(it)}<hr style="border:0;border-top:2px dashed var(--line)">${App.cardBack(it)}</div>`; bindCard(now, it); }
}
function startPlay(){ Play.on = true; Play.paused = false; run(); }
function stopPlay(){ Play.on = false; Play.tok++; App.stop(); App.setCat(null); playerUI(); }
App.stopPlay = stopPlay;
async function run(){
  const tok = ++Play.tok; Play.paused = false; App.stop(); App.setCat(Play.cat);
  playerUI();
  while(Play.on && tok===Play.tok && Play.i < Play.list.length){
    const it = Play.list[Play.i];
    playerUI();
    const seq = [await App.wordSrc(it)];
    if(Play.ex) seq.push(...App.exSrcs(it).slice(0,2));
    if(Play.film && App.filmSrc(it)) seq.push(App.filmSrc(it));
    for(const src of seq){ if(tok!==Play.tok) return; await App.playOne(src); if(tok!==Play.tok) return; await App.sleep(S.set.playGap*1000); }
    if(tok!==Play.tok) return;
    Play.i++;
  }
  if(tok===Play.tok){ Play.on=false; playerUI(); App.toast('播放完畢'); App.setCat(null); }
}

/* ---------- shadowing (跟讀) ---------- */
let db;
function idb(){ return db || (db = new Promise((res,rej)=>{ const r = indexedDB.open('ela-rec',1); r.onupgradeneeded=()=>r.result.createObjectStore('rec'); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); })); }
App.recPut = async (k, blob) => { const d = await idb(); return new Promise(res=>{ const t=d.transaction('rec','readwrite'); t.objectStore('rec').put(blob,k); t.oncomplete=()=>res(true); }); };
App.recGet = async k => { const d = await idb(); return new Promise(res=>{ const r=d.transaction('rec').objectStore('rec').get(k); r.onsuccess=()=>res(r.result||null); r.onerror=()=>res(null); }); };
App.shadowSheet = async (it, custom) => {
  /* sentences to shadow: word + examples + film */
  const lines = custom || [];
  if(!custom){
    lines.push({text:App.head(it), src:await App.wordSrc(it)});
    App.exSrcs(it).forEach(s=>lines.push({text:s.tts, src:s}));
    const f = App.filmSrc(it); if(f) lines.push({text:it.film.en, src:f});
  }
  let k = 0;
  const draw = async () => {
    const L = lines[k]; const key = (L.src.src||L.src.tts);
    const mine = await App.recGet(key); const score = (S.rec[key]||{}).score||0;
    App.sheet(`<h2>跟讀</h2><p class="small muted">錄音只存在這台裝置，不會上傳。</p>
     <div class="seg">${lines.map((l,i)=>`<button data-k="${i}" class="${i===k?'on':''}">${i===0&&!custom?'單字':'句子 '+(custom?i+1:i)}</button>`).join('')}</div>
     <div class="card"><div class="ex" style="font-size:19px;font-weight:700">${esc(L.text)}</div></div>
     <div class="grid3">
      <button class="btn" id="o1">${App.svg('play')}原聲</button>
      <button class="btn w" id="o2">🐢 慢速</button>
      <button class="btn r" id="rc">${App.svg('rec')}錄音</button>
      <button class="btn p" id="me" ${mine?'':'disabled'}>聽自己</button>
      <button class="btn y" id="cmp" ${mine?'':'disabled'}>原聲→我</button>
      <button class="btn w" id="nx">下一句</button></div>
     <p class="center" style="margin-top:12px"><b>自我評分</b></p><div class="stars center" id="stars">${[1,2,3,4,5].map(n=>`<button data-n="${n}" class="${n<=score?'on':''}" aria-label="${n} 星">★</button>`).join('')}</div>
     <p class="small muted center" id="rs"></p>`);
    App.setCat('sh');
    $$('#sheetBody [data-k]').forEach(b=>b.onclick=()=>{ k=+b.dataset.k; draw(); });
    $('#o1').onclick = ()=>{ App.stop(); App.playOne(L.src); };
    $('#o2').onclick = ()=>{ App.stop(); App.playOne(L.src, {rate:0.7}); };
    $('#nx').onclick = ()=>{ k=(k+1)%lines.length; draw(); };
    const playMine = async () => { const b = await App.recGet(key); if(!b) return false; const u = URL.createObjectURL(b); const ok = await App.playOne({src:u}); URL.revokeObjectURL(u); return ok; };
    $('#me').onclick = ()=>{ App.stop(); playMine(); };
    $('#cmp').onclick = async ()=>{ App.stop(); await App.playOne(L.src); await App.sleep(400); await playMine(); };
    $$('#stars button').forEach(b=>b.onclick=()=>{ S.rec[key] = Object.assign(S.rec[key]||{}, {score:+b.dataset.n, at:Date.now()}); App.save(); $$('#stars button').forEach(x=>x.classList.toggle('on', +x.dataset.n<=+b.dataset.n)); App.badgeCheck(); });
    let rec=null, chunks=[];
    $('#rc').onclick = async ()=>{
      if(rec && rec.state==='recording'){ rec.stop(); return; }
      if(!navigator.mediaDevices || !window.MediaRecorder){ $('#rs').textContent='這個瀏覽器不支援錄音，請用 Safari 或 Chrome 開啟（部分 App 內嵌瀏覽器會擋麥克風）。'; return; }
      try{
        const stream = await navigator.mediaDevices.getUserMedia({audio:true});
        chunks=[]; rec = new MediaRecorder(stream);
        rec.ondataavailable = e=>chunks.push(e.data);
        rec.onstop = async ()=>{ stream.getTracks().forEach(t=>t.stop()); const blob = new Blob(chunks,{type:rec.mimeType||'audio/mp4'}); await App.recPut(key, blob); S.rec[key] = Object.assign(S.rec[key]||{}, {at:Date.now()}); App.save(); App.addXp(5); App.badgeCheck(); draw(); };
        rec.start(); $('#rc').innerHTML = '■ 停止'; $('#rs').textContent = '錄音中…唸完按「停止」';
      }catch(e){ $('#rs').textContent = '無法使用麥克風：請允許麥克風權限，或改用 Safari／Chrome 開啟。'; }
    };
  };
  draw();
};
})();
