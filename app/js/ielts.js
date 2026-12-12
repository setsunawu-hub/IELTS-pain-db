/* 英語學習&閱讀&雅思 — IELTS speaking, estimate, listening, dictation, drills, daily reading */
(function(){
'use strict';
const {$, $$, esc, S} = App;

App.route('ielts', async (a, v) => {
  App.setTitle('雅思口說・聽力', false);
  const sp = await App.load('speaking');
  const nq = sp.reduce((x,t)=>x+t.qs.length,0), na = sp.reduce((x,t)=>x+t.qs.filter(q=>q.ans.length).length,0);
  v.innerHTML = `<h2>口說</h2><div class="grid">
   ${App.tile('#/speak','chat','口說題庫',`${sp.length} 話題・${nq} 題（${na} 題有 5 篇範文）`,'#8E3CFF')}
   ${App.tile('#/estimate','pen','我來作答估分','文字估分＋逐句提醒','#FF5FB0')}
   ${App.tile('#/session/spkvocab','mic','口說高頻詞彙','500 條，分組帶例句','#2F80FF')}</div>
   <h2>聽力</h2><div class="grid">
   ${App.tile('#/listen','head','聽力練習','24 篇・72 題，含對答案總結','#00BFA6')}
   ${App.tile('#/dict','pen','聽寫練習','一句一句聽、一句一句寫','#FF8A00')}
   ${App.tile('#/drills','target','專項 drills','電話、人名、日期等 9 類','#FF4D6D')}
   ${App.tile('#/session/lisvocab','ear','聽力高頻詞彙','500 條，易拼錯易聽錯','#12C25A')}</div>
   <h2>閱讀</h2><div class="grid">${App.tile('#/read','read','每日一文','同步你雅思網站的每日文章','#FF8A00')}${App.tile('../ielts.html','book','回雅思備考網站','每日任務、痛點資料庫','#0A9E47')}</div>
   <p class="note">口說和聽力題目全部是原創仿真題，不是真題。目前口說範文有 ${na} 題、聽力 24 篇，屬於「精選」第一批，之後分批補到 140 題全範文、50 篇聽力。</p>`;
});

/* ---------- speaking bank ---------- */
App.route('speak', async (a, v) => {
  const sp = await App.load('speaking');
  if(a[0]) return speakQ(a[0], v, sp);
  App.setTitle('口說題庫', true); App.setCat('spk');
  let part = 0, onlyAns = false;
  const draw = () => {
    v.innerHTML = `<div class="seg">${[[0,'全部'],[1,'Part 1'],[2,'Part 2'],[3,'Part 3']].map(([k,t])=>`<button data-p="${k}" class="${part===k?'on':''}">${t}</button>`).join('')}<button data-a class="${onlyAns?'on':''}">只看有範文</button></div>
    ${sp.map(t=>{ const qs=t.qs.filter(q=>(!part||q.part===part)&&(!onlyAns||q.ans.length)); if(!qs.length) return '';
      return `<h3>${t.id}. ${esc(t.name)} <span class="muted small">${esc(t.zh)}</span></h3><ul class="list">${qs.map(q=>`<li data-q="${esc(q.id)}"><span class="pill ${q.part===2?'p':q.part===3?'b':''}">P${q.part}</span><div class="grow">${esc(q.q)}<div class="z">${esc(q.qZh||'')}</div></div>${q.ans.length?'<span class="pill y">5 篇範文</span>':'<span class="small muted">題目</span>'}</li>`).join('')}</ul>`; }).join('')}`;
    $$('[data-p]').forEach(b=>b.onclick=()=>{ part=+b.dataset.p; draw(); });
    $('[data-a]').onclick=()=>{ onlyAns=!onlyAns; draw(); };
    $$('li[data-q]').forEach(li=>li.onclick=()=>App.go('#/speak/'+li.dataset.q));
  };
  draw();
});
function findQ(sp, id){ for(const t of sp) for(const q of t.qs) if(q.id===id) return {t,q}; return {}; }
function speakQ(id, v, sp){
  const {t, q} = findQ(sp, id); if(!q){ v.innerHTML='<p>找不到題目</p>'; return; }
  App.setTitle('Part '+q.part+'・'+t.name, true); App.setCat('spk');
  let k = 0;
  const draw = () => {
    const A = q.ans[k];
    v.innerHTML = `<div class="card"><span class="pill ${q.part===2?'p':''}">Part ${q.part}</span> <span class="pill b">${esc(t.zh)}</span><h2 style="margin-top:8px">${esc(q.q)}</h2><p class="muted">${esc(q.qZh||'')}</p>
     ${q.cue?`<ul>${q.cue.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:''}</div>
     ${q.ans.length?`<div class="seg">${q.ans.map((x,i)=>`<button data-k="${i}" class="${i===k?'on':''}">${esc(x.angle)}</button>`).join('')}</div>
     <div class="card"><div class="spread"><b>Band 9 範文：${esc(A.angle)}</b>${App.spk({src:`audio/s/${q.id}-${k}.mp3`, tts:A.en},'p')}</div>
      <p style="font-size:17px;line-height:1.75;margin-top:10px">${esc(A.en)}</p>
      <p class="small muted">${A.en.split(/\s+/).length} 字</p>
      <dl class="kv"><dt>答題思路</dt><dd>${esc(A.idea)}</dd><dt>結構</dt><dd>${esc(A.struct)}</dd><dt>語法點</dt><dd>${(A.gram||[]).map(esc).join('<br>')}</dd><dt>為何 Band 9</dt><dd>${esc(A.why)}</dd></dl>
      <div class="row"><button class="btn w sm" id="sh">${App.svg('rec')} 跟讀這篇</button><a class="btn p sm" href="#/estimate/${esc(q.id)}">${App.svg('pen')} 我來作答估分</a></div></div>`
     : `<div class="note">這題的 5 篇範文還在製作中（第一批先做了 36 題）。可以先自己作答估分，練完再回來看。</div><a class="btn p block" href="#/estimate/${esc(q.id)}">${App.svg('pen')} 我來作答估分</a>`}`;
    $$('[data-k]').forEach(b=>b.onclick=()=>{ k=+b.dataset.k; App.stop(); draw(); });
    const sh = $('#sh'); if(sh) sh.onclick = ()=>{
      const sents = A.en.split(/(?<=[.!?])\s+/);
      App.shadowSheet(null, [{text:A.en, src:{src:`audio/s/${q.id}-${k}.mp3`, tts:A.en}}].concat(sents.map(s=>({text:s, src:{tts:s}}))));
    };
  };
  draw();
}

/* ---------- estimate (text-only band estimate) ---------- */
const LINKERS = ['however','although','though','whereas','while','moreover','furthermore','in addition','on the other hand','for instance','for example','such as','as a result','therefore','that said','having said that','to be honest','i reckon','i guess','actually','basically','in fact','what i mean is','the thing is','mind you','by contrast','overall','all in all','because','since','so that','unless','even though','not only','as long as','first of all','to begin with','eventually','in the end','looking back','these days','nowadays','in the long run'];
const COMPLEX = [/\b(which|who|whom|whose|where)\b/i, /\bif\b.*\b(would|could|might)\b/i, /\bhad\b\s+\w+ed\b/i, /\b(was|were|is|are|been|being)\s+\w+ed\b/i, /\bwish\b/i, /\bused to\b/i, /\bhave (been|had|got|seen|done|\w+ed)\b/i, /\bwhat (i|you|we|they|people)\b/i, /\b(not only|no sooner|rarely|seldom|only when)\b/i, /\bit's (worth|no wonder|likely)\b/i, /\bthe more\b.*\bthe more\b/i];
const ERR = [
  [/\bi very (like|love|enjoy|want)\b/i, '“very” 不能直接修飾動詞：改成 I really like… 或 I like … very much'],
  [/\bdiscuss about\b/i, 'discuss 是及物動詞，不加 about：discuss the issue'],
  [/\bmore (better|easier|cheaper|faster|bigger|worse)\b/i, '比較級不要重複：用 better／much better'],
  [/\b(he|she|it) (have|do|go|like|want|think|make|say)\b/i, '第三人稱單數動詞要加 s：he has／she likes'],
  [/\bpeople is\b/i, 'people 是複數：people are'],
  [/\b(a|an) (information|advice|furniture|equipment|homework|news)\b/i, '不可數名詞前不用 a/an：some information／a piece of advice'],
  [/\b(informations|advices|furnitures|equipments|homeworks)\b/i, '不可數名詞不加 s'],
  [/\bi am agree\b/i, 'agree 是動詞：I agree'],
  [/\bdepends of\b/i, 'depend on，不是 depend of'],
  [/\bmarried with\b/i, 'married to someone'],
  [/\bexplain me\b/i, 'explain sth to me'],
  [/\bsuggest (me|him|her|them) to\b/i, 'suggest 不接 sb to do：suggest that I…／suggest doing'],
  [/\bon the other side\b/i, '對比觀點用 on the other hand'],
  [/\bin my opinion,? i think\b/i, '語意重複：選 In my opinion 或 I think 其一'],
  [/\bvery (fantastic|amazing|excellent|perfect|unique|delicious)\b/i, '極端形容詞不用 very：absolutely amazing'],
  [/\b(although|though)\b[^.]*\bbut\b/i, 'although 和 but 不同時用'],
  [/\bbecause\b[^.]*\bso\b/i, 'because 和 so 通常不同句連用'],
  [/\b(every day|everyday) (life|routine)\b/i, null],
  [/\bin the (internet)\b/i, 'on the internet'],
  [/\bmake (a )?(sport|exercise)\b/i, 'do exercise／do sport'],
  [/\b(lend|borrow) me\b/i, 'lend me 正確；borrow from someone（向別人借）'],
  [/\bspend\b.*\bto (do|learn|study|play|watch|read)\b/i, 'spend time doing，不是 spend time to do'],
  [/\bthe nature\b/i, '指大自然時通常不加 the：in nature'],
  [/\b(childrens|peoples|womens|mens)\b/i, '這些已經是複數，不再加 s'],
  [/\bfeel (boring|exciting|interesting|tiring)\b/i, '描述感受用 -ed：feel bored／excited'],
  [/\bso much (people|friends|books|things)\b/i, '可數名詞用 so many'],
  [/\bi'm (interesting|boring) in\b/i, '用 interested in'],
  [/\bopen the (light|tv|computer)\b/i, 'turn on the light／TV'],
  [/\b(can|could|should|must|will|would) (to )?\w+ed\b/i, '情態動詞後接原形動詞']
].filter(x=>x[1]);
let RICH = null;
async function richSet(){
  if(RICH) return RICH;
  const [v, sv] = await Promise.all([App.load('vocab'), App.load('speaking-vocab')]);
  RICH = new Set(); v.filter(x=>x.lv>=2).forEach(x=>RICH.add(x.w.toLowerCase())); sv.forEach(x=>RICH.add(x.w.toLowerCase()));
  return RICH;
}
function band(x){ return Math.max(4, Math.min(9, Math.round(x*2)/2)); }
App.route('estimate', async (a, v) => {
  const sp = await App.load('speaking');
  const pre = a[0] ? findQ(sp, a[0]) : {};
  App.setTitle('我來作答估分', true); App.setCat('spk');
  const opts = sp.flatMap(t=>t.qs.map(q=>`<option value="${esc(q.id)}" ${pre.q&&pre.q.id===q.id?'selected':''}>P${q.part}｜${esc(q.q.slice(0,70))}</option>`)).join('');
  v.innerHTML = `<div class="note">這是<b>文字估分</b>：只根據你打的字看流暢連貫、詞彙、文法三項。<b>發音無法從文字判斷</b>，所以發音分不估。分數是練習參考，不是官方評分。</div>
  <label class="small muted">題目</label><select class="input" id="qs">${opts}</select>
  <label class="small muted" style="display:block;margin-top:8px">你的回答（英文，可用手機語音輸入）</label>
  <textarea class="input" id="ta" placeholder="Type or dictate your answer here…"></textarea>
  <button class="btn p block" id="go" style="margin-top:10px">${App.svg('target')} 估分</button><div id="out"></div>`;
  $('#go').onclick = async () => {
    const txt = $('#ta').value.trim(); const qid = $('#qs').value; const {q} = findQ(sp, qid);
    if(txt.split(/\s+/).length < 8){ App.toast('多寫幾句再估分（至少 8 個字）'); return; }
    const rich = await richSet();
    const words = txt.toLowerCase().match(/[a-z']+/g)||[]; const n = words.length;
    const sents = txt.split(/(?<=[.!?])\s+/).filter(s=>s.trim());
    const target = q.part===1?[40,90]:q.part===2?[180,300]:[90,170];
    const uniq = new Set(words).size / Math.max(1,n);
    const lowerTxt = ' '+txt.toLowerCase()+' ';
    const linkers = LINKERS.filter(l=>lowerTxt.includes(' '+l+' ')||lowerTxt.includes(' '+l+','));
    const richHits = [...new Set(words.filter(w=>rich.has(w)))];
    const complexHits = COMPLEX.filter(r=>r.test(txt)).length;
    const errs = []; sents.forEach((s,i)=>ERR.forEach(([re,msg])=>{ if(re.test(s)) errs.push({i, s, msg}); }));
    const avgLen = n/Math.max(1,sents.length);
    const lenScore = n<target[0]*0.5?4.5:n<target[0]?5.5:n<=target[1]*1.3?7:6.5;
    const FC = band(lenScore + Math.min(1.5, linkers.length*0.3) + (avgLen>8&&avgLen<28?0.5:0) - (sents.length<2?1:0));
    const LR = band(5 + Math.min(2.5, richHits.length*0.35) + (uniq>0.6?1:uniq>0.5?0.5:0) - (n<target[0]*0.5?1:0));
    const GRA = band(5 + Math.min(2.5, complexHits*0.6) + (avgLen>12?0.5:0) - Math.min(2.5, errs.length*0.6));
    const overall = band((FC+LR+GRA)/3);
    const best = q.ans[0];
    const prompt = `You are an IELTS speaking examiner. Question (Part ${q.part}): "${q.q}". My answer: "${txt}". 1) Give band estimates for Fluency & Coherence, Lexical Resource and Grammatical Range & Accuracy (note you cannot judge pronunciation from text). 2) Correct my answer sentence by sentence and explain each fix in Traditional Chinese. 3) Rewrite my answer as a Band 9 version that keeps my ideas.`;
    S.spk.push({q:qid, at:Date.now(), n, FC, LR, GRA}); App.save(); App.addXp(15); App.badgeCheck();
    $('#out').innerHTML = `<div class="card"><div class="spread"><b>估計總分（不含發音）</b><span style="font-size:32px;font-weight:900;color:var(--p2)">${overall}</span></div>
     <div class="grid3" style="grid-template-columns:repeat(2,1fr)">
      <div class="stat"><b>${FC}</b><span>流暢與連貫 FC</span></div><div class="stat"><b>${LR}</b><span>詞彙資源 LR</span></div>
      <div class="stat"><b>${GRA}</b><span>文法範圍與準確 GRA</span></div><div class="stat"><b>—</b><span>發音 P（文字無法判斷）</span></div></div>
     <ul class="feedback small">
      <li>長度 ${n} 字（Part ${q.part} 建議約 ${target[0]}–${target[1]} 字）${n<target[0]?'，再多展開一個原因或例子會更好':''}</li>
      <li>連接與口語標記 ${linkers.length} 個${linkers.length?'：'+linkers.slice(0,6).join('、'):'，可加 actually、the thing is、for instance 等'}</li>
      <li>進階詞彙 ${richHits.length} 個${richHits.length?'：'+richHits.slice(0,8).join('、'):''}</li>
      <li>複雜句型 ${complexHits} 種（關係子句、假設語氣、完成式、被動等）</li></ul></div>
     <div class="card"><b>逐句檢查</b>${sents.map((s,i)=>{ const e=errs.filter(x=>x.i===i); return `<p>${e.length?'<span class="mark">'+esc(s)+'</span>':esc(s)}${e.map(x=>`<br><span class="small bad">✎ ${esc(x.msg)}</span>`).join('')}</p>`; }).join('')}
     <p class="small muted">這裡只抓常見錯誤類型，沒標到不代表一定正確。</p></div>
     <div class="card"><b>Band 9 參考版</b>${best?`<p class="small muted">這題的原創範文（${esc(best.angle)}），可以對照你的想法怎麼升級：</p><p>${esc(best.en)}</p>${App.spk({src:`audio/s/${q.id}-0.mp3`,tts:best.en},'p')}`:'<p class="small muted">這題範文還在製作中。</p>'}
     <p class="small muted" style="margin-top:10px">想要「照你的內容」逐句改寫成 Band 9，可以複製下面的提示，貼到 Claude 對話：</p>
     <button class="btn w sm" id="cp">複製提示詞</button></div>`;
    $('#cp').onclick = async ()=>{ try{ await navigator.clipboard.writeText(prompt); App.toast('已複製'); }catch(e){ App.sheet(`<textarea class="input">${esc(prompt)}</textarea>`); } };
  };
});

/* ---------- listening ---------- */
const TRAP = {correction:'改口沒聽出來', paraphrase:'同義替換沒認出來', spelling:'數字・拼寫細節', locate:'沒定位到'};
const TIPS = {
  correction:'說話者常先說一個答案再改口（actually / sorry, I mean / no, wait）。聽到這類訊號詞時，把前一個答案劃掉、等下一個。',
  paraphrase:'題目用的詞和錄音幾乎不會一樣。作答前先把題目關鍵詞換成 2–3 個同義說法，邊聽邊對。',
  spelling:'寫完回頭檢查：單複數、大小寫、數字位數、拼字。逐字母拼名字時，一邊聽一邊寫字母，不要等聽完再寫。',
  locate:'答案常緊跟在干擾資訊後面，或一句話很快帶過。提前看下一題，聽到下一題的關鍵詞就代表這題已經過了。'
};
App.route('listen', async (a, v) => {
  const L = await App.load('listening');
  if(a[0]) return lisPractice(L.find(p=>p.id===a[0]), v);
  App.setTitle('聽力練習', true); App.setCat('lis');
  const secName = {1:'Section 1 日常對話',2:'Section 2 日常獨白',3:'Section 3 學術討論',4:'Section 4 學術講座'};
  v.innerHTML = `<p class="small muted">原創仿真題（非真題），精選 24 篇・72 題，英式與美式口音。每題都標了它在考的陷阱，答完會依陷阱類型歸類錯題。</p>
   ${[1,2,3,4].map(s=>`<h3>${secName[s]}</h3><ul class="list">${L.filter(p=>p.sec===s).map(p=>{ const r=S.lis[p.id]; return `<li data-id="${p.id}"><div class="grow"><b>${esc(p.title)}</b><div class="z">${esc(p.zh)}</div></div>${r?`<span class="pill ${r.ok===r.n?'':'y'}">${r.ok}/${r.n}</span>`:'<span class="small muted">未做</span>'}</li>`; }).join('')}</ul>`).join('')}
   <div class="card"><b>錯題類型總計</b>${trapSummary()}</div>`;
  $$('li[data-id]').forEach(li=>li.onclick=()=>App.go('#/listen/'+li.dataset.id));
});
function trapSummary(){
  const c = {}; Object.values(S.lis).forEach(r=>(r.miss||[]).forEach(t=>c[t]=(c[t]||0)+1));
  const keys = Object.keys(c).sort((x,y)=>c[y]-c[x]);
  if(!keys.length) return '<p class="small muted">還沒有錯題紀錄。</p>';
  return `<ul class="feedback">${keys.map(k=>`<li><b>${TRAP[k]}</b>：${c[k]} 題<br><span class="small muted">${TIPS[k]}</span></li>`).join('')}</ul>`;
}
const VOX = {female_uk:'英國女聲', male_uk:'英國男聲', female_us:'美國女聲', male_us:'美國男聲'};
function sentSrc(p, s){ return {src:`audio/l/${p.id}-${s[0]}-${s[1]}.mp3`, tts:s[2]}; }
async function playAll(p, from=0, tok){
  for(let i=from;i<p.sents.length;i++){ if(tok.stop) return; const ok = await App.playOne(sentSrc(p,p.sents[i])); if(!ok||tok.stop) return; await App.sleep(250); }
}
function norm(s){ return String(s||'').toLowerCase().replace(/[£$€,]/g,'').replace(/\s+/g,' ').replace(/[.]$/,'').trim(); }
function lev(a,b){ const m=[...Array(b.length+1).keys()]; for(let i=1;i<=a.length;i++){ let p=m[0]; m[0]=i; for(let j=1;j<=b.length;j++){ const t=m[j]; m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1)); p=t; } } return m[b.length]; }
function lisPractice(p, v){
  App.setTitle('Section '+p.sec, true); App.setCat('lis');
  const tok = {stop:false};
  v.innerHTML = `<div class="card"><span class="pill b">Section ${p.sec}</span><h2 style="margin-top:6px">${esc(p.title)}</h2><p class="muted small">${esc(p.zh)}｜${Object.entries(p.speakers).map(([k,x])=>k+'：'+VOX[x]).join('、')}</p>
   <div class="row"><button class="btn" id="pl">${App.svg('play')} 播放錄音</button><button class="btn w" id="ps">暫停</button></div>
   <p class="small muted">先看題目再播放；真實考試只播一次。</p></div>
   <form id="fm">${p.qs.map((q,i)=>`<div class="card"><b>${i+1}. ${esc(q.q)}</b> ${q.limit?`<span class="pill y">${esc(q.limit)}</span>`:''}
     ${q.type==='mcq' ? q.opts.map(o=>`<label style="display:block;margin:6px 0"><input type="radio" name="q${i}" value="${esc(o.trim()[0])}"> ${esc(o)}</label>`).join('') : `<input class="input" name="q${i}" autocomplete="off" autocapitalize="off" style="margin-top:6px">`}
     <div class="ans" id="a${i}"></div></div>`).join('')}
   <button class="btn p block" type="submit">對答案</button></form><div id="sum"></div>`;
  $('#pl').onclick = ()=>{ tok.stop=true; App.stop(); const t={stop:false}; Object.assign(tok,t); tok.stop=false; playAll(p,0,tok); };
  $('#ps').onclick = ()=>{ tok.stop=true; App.stop(); };
  $('#fm').onsubmit = e => {
    e.preventDefault(); tok.stop=true; App.stop();
    const fd = new FormData(e.target); let ok=0; const miss=[];
    const rows = p.qs.map((q,i)=>{
      const ans = String(fd.get('q'+i)||'').trim();
      const right = [q.a].concat(q.alt||[]).some(x=>norm(x)===norm(ans));
      let why = q.trap;
      if(!right && ans && q.type==='fill' && lev(norm(ans), norm(q.a))<=2) why='spelling';
      if(right) ok++; else miss.push(why);
      $('#a'+i).innerHTML = right ? `<p class="ok">✓ 正確：${esc(q.a)}</p>` : `<p class="bad">✗ 你的答案：${esc(ans||'（空白）')}｜正確：${esc(q.a)}</p><p class="small"><span class="pill r">${TRAP[why]}</span> ${esc(q.exp)}</p><button type="button" class="btn w sm" data-line="${q.line}">${App.svg('repeat')} 重聽答案那句</button>`;
      return {right, why};
    });
    const r = S.lis[p.id] = {ok, n:p.qs.length, miss, at:Date.now()}; App.save();
    App.addXp(ok*5+5); App.badgeCheck();
    const groups = {}; miss.forEach(m=>groups[m]=(groups[m]||0)+1);
    $('#sum').innerHTML = `<div class="card"><h3>對答案總結：${ok} / ${p.qs.length}</h3>${miss.length?`<ul class="feedback">${Object.keys(groups).map(k=>`<li><b>${TRAP[k]}</b>（${groups[k]} 題）<br><span class="small">${TIPS[k]}</span></li>`).join('')}</ul>`:'<p class="ok">全對！可以試試聽寫這篇，練細節。</p>'}
     <details><summary><b>看逐字稿</b></summary><div class="script">${p.script.map((t,i)=>`<p data-t="${i}" class="${p.qs.some(q=>q.line===i)?'hl':''}"><span class="who">${esc(t[0])}</span>${esc(t[1])}</p>`).join('')}</div></details>
     <div class="row" style="margin-top:8px"><a class="btn w sm" href="#/dict/${p.id}">聽寫這篇</a><a class="btn w sm" href="#/listen">回列表</a></div></div>`;
    $$('[data-line]').forEach(b=>b.onclick=async ()=>{ App.stop(); const ln=+b.dataset.line; const ss=p.sents.filter(s=>s[0]===ln); for(const s of ss){ if(!(await App.playOne(sentSrc(p,s)))) break; } });
    $$('.script p').forEach(el=>el.onclick=async ()=>{ App.stop(); const ln=+el.dataset.t; for(const s of p.sents.filter(s=>s[0]===ln)){ if(!(await App.playOne(sentSrc(p,s)))) break; } });
    $('#sum').scrollIntoView({behavior:'smooth'});
  };
}

/* ---------- dictation ---------- */
function wdiff(ref, got){
  const R = ref.split(/\s+/), G = got.split(/\s+/); const clean = w=>w.toLowerCase().replace(/[^a-z0-9']/g,'');
  const n=R.length, m=G.length, dp=Array.from({length:n+1},()=>Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--) for(let j=m-1;j>=0;j--) dp[i][j] = clean(R[i])===clean(G[j]) ? dp[i+1][j+1]+1 : Math.max(dp[i+1][j], dp[i][j+1]);
  let i=0,j=0,out=[],hit=0;
  while(i<n&&j<m){ if(clean(R[i])===clean(G[j])){ out.push(esc(R[i])); i++; j++; hit++; } else if(dp[i+1][j]>=dp[i][j+1]){ out.push(`<ins>${esc(R[i])}</ins>`); i++; } else { out.push(`<del>${esc(G[j])}</del>`); j++; } }
  while(i<n){ out.push(`<ins>${esc(R[i++])}</ins>`); } while(j<m){ out.push(`<del>${esc(G[j++])}</del>`); }
  return {html:out.join(' '), acc: Math.round(hit/Math.max(1,n)*100)};
}
App.route('dict', async (a, v) => {
  const L = await App.load('listening');
  App.setTitle('聽寫練習', true); App.setCat('pr');
  if(!a[0]){
    v.innerHTML = `<p class="small muted">選一篇，一句一句聽寫。綠色底是漏掉的字，紅色底是多寫或寫錯的字。</p><ul class="list">${L.map(p=>`<li data-id="${p.id}"><span class="pill b">S${p.sec}</span><div class="grow"><b>${esc(p.title)}</b><div class="z">${p.sents.length} 句</div></div></li>`).join('')}</ul>`;
    $$('li[data-id]').forEach(li=>li.onclick=()=>App.go('#/dict/'+li.dataset.id)); return;
  }
  const p = L.find(x=>x.id===a[0]); let k = 0;
  const draw = () => {
    const s = p.sents[k], src = sentSrc(p, s);
    v.innerHTML = `<div class="spread small muted"><span>${esc(p.title)}</span><span>${k+1} / ${p.sents.length}</span></div><div class="bar" style="margin:6px 0 12px"><i style="width:${Math.round((k+1)/p.sents.length*100)}%"></i></div>
     <div class="card center"><div class="row" style="justify-content:center"><button class="btn" id="p1">${App.svg('play')} 播放</button><button class="btn w" id="p2">🐢 慢速</button></div></div>
     <textarea class="input" id="ta" style="min-height:110px" placeholder="聽到什麼就寫什麼" autocapitalize="off"></textarea>
     <div class="row" style="margin-top:10px"><button class="btn p" id="ck">檢查</button><button class="btn w" id="sk">跳過</button></div><div id="res"></div>`;
    $('#p1').onclick = ()=>{ App.stop(); App.playOne(src); };
    $('#p2').onclick = ()=>{ App.stop(); App.playOne(src,{rate:0.7}); };
    $('#sk').onclick = ()=>{ k=(k+1)%p.sents.length; draw(); };
    $('#ck').onclick = ()=>{ const d = wdiff(s[2], $('#ta').value.trim()); if(d.acc>=90) App.addXp(3,false);
      $('#res').innerHTML = `<div class="card"><p class="${d.acc>=90?'ok':'bad'}">正確率 ${d.acc}%</p><p class="diff">${d.html}</p><button class="btn block" id="nx">下一句 →</button></div>`;
      $('#nx').onclick = ()=>{ k=(k+1)%p.sents.length; draw(); }; };
    App.playOne(src);
  };
  draw();
});

/* ---------- drills ---------- */
const DT = {phone:['電話號碼','#2F80FF'], name:['人名拼寫','#8E3CFF'], date:['日期','#FF8A00'], price:['價格','#12C25A'], time:['時間','#FF5FB0'], address:['地址','#00BFA6'], postcode:['郵遞區號','#FF4D6D'], email:['電子郵件','#2F80FF'], number:['數字','#8E3CFF']};
App.route('drills', async (a, v) => {
  App.setTitle('專項 drills', true); App.setCat('pr');
  v.innerHTML = `<p class="small muted">每類 200 題（程式生成的原創題），每次隨機 10 題，英式＋美式口音。</p><div class="grid">${Object.entries(DT).map(([k,[n,c]])=>{ const r=S.drill[k]||{}; return `<a class="tile" href="#/drill/${k}">${App.icon('target',c)}<b>${n}</b><small>200 題｜答對 ${r.ok||0}／${r.n||0}</small></a>`; }).join('')}</div>`;
});
function dnorm(s){ return String(s||'').toLowerCase().replace(/[£\s,]/g,'').replace(/(st|nd|rd|th)(?=[a-z])/g,'').replace(/\.$/,''); }
App.route('drill', async (a, v) => {
  const type = a[0]; const all = (await App.load('drills')).filter(d=>d.type===type);
  App.setTitle(DT[type][0]+' drill', true); App.setCat('pr');
  const set = all.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).slice(0,10).map(x=>x[1]);
  let k=0, ok=0;
  const draw = () => {
    if(k>=set.length){ v.innerHTML = `<div class="card center">${App.icon('trophy','var(--yellow)','big')}<h2>${ok} / ${set.length}</h2><p class="muted">${ok===set.length?'全對，細節很穩！':'錯的地方多半是位數、拼字或單複數，下一輪再試。'}</p><div class="row" style="justify-content:center"><button class="btn" id="again">再來 10 題</button><a class="btn w" href="#/drills">換類型</a></div></div>`; $('#again').onclick=()=>dispatchEvent(new HashChangeEvent('hashchange')); return; }
    const d = set[k], src = {src:`audio/d/${d.id}.mp3`, tts:d.say};
    v.innerHTML = `<div class="spread small muted"><span>${DT[type][0]}</span><span>${k+1} / ${set.length}</span></div><div class="bar" style="margin:6px 0 12px"><i style="width:${(k+1)*10}%"></i></div>
     <div class="card center"><p><b>${esc(d.q)}</b></p><div class="row" style="justify-content:center"><button class="btn" id="p1">${App.svg('play')} 播放</button><button class="btn w" id="p2">🐢 慢速</button></div></div>
     <input class="input" id="in" autocomplete="off" autocapitalize="off" placeholder="答案">
     <button class="btn p block" id="ck" style="margin-top:10px">確認</button><div id="res"></div>`;
    $('#p1').onclick=()=>{ App.stop(); App.playOne(src); }; $('#p2').onclick=()=>{ App.stop(); App.playOne(src,{rate:0.7}); };
    const check = () => {
      const ans = $('#in').value.trim(); const right = [d.a].concat(d.alt||[]).some(x=>dnorm(x)===dnorm(ans));
      const r = S.drill[type] = S.drill[type]||{ok:0,n:0}; r.n++; if(right){ r.ok++; ok++; App.addXp(3,false); } App.save(); App.badgeCheck();
      $('#res').innerHTML = `<div class="card"><p class="${right?'ok':'bad'}">${right?'✓ 正確':'✗ 正確答案：'+esc(d.a)}</p><p class="small muted">錄音內容：${esc(d.say)}</p><button class="btn block" id="nx">下一題 →</button></div>`;
      $('#nx').onclick=()=>{ k++; draw(); }; $('#ck').disabled = true;
    };
    $('#ck').onclick = check; $('#in').onkeydown = e=>{ if(e.key==='Enter') check(); };
    App.playOne(src);
  };
  draw();
});

/* ---------- daily reading from the main site ---------- */
App.route('read', async (a, v) => {
  App.setTitle('每日一文', true); App.setCat('read');
  let D;
  try{ D = await fetch('../daily.json',{cache:'no-cache'}).then(r=>r.json()); }catch(e){ v.innerHTML='<div class="card">讀不到每日一文，請確認網路後再試。</div>'; return; }
  const i = Math.max(0, D.findIndex(x=>x.date===a[0]));
  const d = D[a[0]?i:0];
  let zh = false;
  const draw = () => {
    v.innerHTML = `<div class="seg">${D.map(x=>`<button data-d="${x.date}" class="${x.date===d.date?'on':''}">${x.date.slice(5)}</button>`).join('')}</div>
    <div class="card"><span class="pill b">${esc(d.topic)}</span><h2 style="margin-top:6px">${esc(d.title)}</h2><div class="row"><button class="btn w sm" id="tz">${zh?'只看英文':'顯示中文'}</button><button class="btn w sm" id="rd">${App.svg('sound')} 朗讀（裝置語音）</button></div>
    ${d.en.map((p,j)=>`<p style="font-size:17px;line-height:1.8">${esc(p)}</p>${zh?`<p class="exz">${esc(d.zh[j]||'')}</p>`:''}`).join('')}</div>
    <div class="card"><b>本文單字</b><ul class="list">${(d.vocab||[]).map(w=>`<li><div class="grow"><b>${esc(w[0])}</b> <span class="small muted">${esc(w[1])}</span><div class="z">${esc(w[2])}</div><div class="small">${esc(w[3]||'')}</div></div><button class="btn w sm" data-add="${esc(w[0])}" data-zh="${esc(w[2])}" data-ex="${esc(w[3]||'')}">＋生詞</button></li>`).join('')}</ul>
    <b>本文片語</b><ul class="list">${(d.chunks||[]).map(c=>`<li><div class="grow"><b>${esc(c[0])}</b><div class="z">${esc(c[1])}</div><div class="small">${esc(c[2]||'')}</div></div></li>`).join('')}</ul></div>
    <p class="small muted">文章來自你的雅思網站每日一文，每天早上更新。朗讀用的是裝置內建語音（這部分沒有預錄 MP3）。</p>`;
    $$('[data-d]').forEach(b=>b.onclick=()=>App.go('#/read/'+b.dataset.d));
    $('#tz').onclick=()=>{ zh=!zh; draw(); };
    $('#rd').onclick=async ()=>{ App.stop(); for(const p of d.en){ const ok = await App.playOne({tts:p}); if(!ok) break; } };
    $$('[data-add]').forEach(b=>b.onclick=()=>{ const w=b.dataset.add; if(S.mine.some(m=>m.w.toLowerCase()===w.toLowerCase())){ App.toast('已在生詞本'); return; }
      S.mine.unshift({id:'m:'+w.toLowerCase(), w, ipa:'', pos:'', zh:b.dataset.zh, en:'', senses:[{pos:'',zh:b.dataset.zh,en:'',ex:b.dataset.ex,exZh:''}], ex:b.dataset.ex, added:Date.now()}); App.save(); App.toast('已加入生詞本'); });
  };
  draw();
});
})();
