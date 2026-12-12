/* 英語學習&閱讀&雅思 — me: stats, check-in, badges, settings, about */
(function(){
'use strict';
const {$, $$, esc, S} = App;
const fmt = s => s>=3600 ? (s/3600).toFixed(1)+' 小時' : Math.round(s/60)+' 分鐘';

App.route('me', async (a, v) => {
  App.setTitle('我的', false);
  const lv = App.level(S.xp);
  v.innerHTML = `<div class="card"><div class="row nw">${App.icon('star','var(--p)','big')}<div class="grow"><h2 style="margin:0">Lv ${lv.lv}</h2><div class="bar" style="margin:6px 0"><i style="width:${Math.round(lv.cur/lv.need*100)}%"></i></div><span class="small muted">${lv.cur} / ${lv.need} XP 升級｜總 XP ${S.xp}</span></div></div>
   <div class="grid3" style="margin-top:12px"><div class="stat"><b>${App.streak()}</b><span>連續天數</span></div><div class="stat"><b>${S.gems}</b><span>寶石</span></div><div class="stat"><b>${App.learnedCount()}</b><span>學過的詞條</span></div></div></div>
   <div class="grid">
    ${App.tile('#/stats','chart','學習時長','今天／7 天／總計','#2F80FF')}
    ${App.tile('#/checkin','cal','打卡月曆','每天學過就打勾','#12C25A')}
    ${App.tile('#/badges','medal','徽章',Object.keys(S.badges).length+' / '+App.BADGES.length,'#FF8A00')}
    ${App.tile('#/library','book','詞庫瀏覽','搜尋、篩選、分頁','#8E3CFF')}
    ${App.tile('#/settings','gear','設定與提醒','目標、發音、每日提醒','#00BFA6')}
    ${App.tile('#/about','read','關於內容','數量、來源、音檔授權','#FF5FB0')}
   </div>`;
});

App.route('stats', async (a, v) => {
  App.setTitle('學習時長', true);
  const day = k => S.time[k] || {};
  const sum = o => Object.values(o).reduce((x,y)=>x+y,0);
  const t = App.today(); const td = day(t);
  const last7 = []; for(let i=6;i>=0;i--){ const k=App.dayKey(Date.now()-i*864e5); last7.push([k, day(k)]); }
  const w = {}; last7.forEach(([k,d])=>Object.entries(d).forEach(([c,s])=>w[c]=(w[c]||0)+s));
  const tot = {}; Object.values(S.time).forEach(d=>Object.entries(d).forEach(([c,s])=>tot[c]=(tot[c]||0)+s));
  const max = Math.max(60, ...last7.map(([k,d])=>sum(d)));
  const colors = {nw:'#12C25A', rv:'#8E3CFF', sh:'#FF5FB0', play:'#2F80FF', rnd:'#FF8A00', pr:'#FF4D6D', spk:'#6A1FD6', lis:'#00BFA6', read:'#FFD43B'};
  const H=150, BW=30, gap=14, W=7*(BW+gap);
  let bars = '';
  last7.forEach(([k,d],i)=>{ let y=H; Object.keys(App.CATS).forEach(c=>{ const s=d[c]||0; if(!s) return; const h=s/max*(H-10); y-=h; bars+=`<rect x="${i*(BW+gap)+gap/2}" y="${y}" width="${BW}" height="${h}" rx="5" fill="${colors[c]}"/>`; });
    bars += `<text x="${i*(BW+gap)+gap/2+BW/2}" y="${H+16}" font-size="11" text-anchor="middle" fill="#5B6B62">${k.slice(5).replace('-','/')}</text><text x="${i*(BW+gap)+gap/2+BW/2}" y="${y-4}" font-size="10.5" text-anchor="middle" fill="#10241A">${sum(d)?Math.round(sum(d)/60):''}</text>`; });
  const table = obj => Object.keys(App.CATS).filter(c=>obj[c]).map(c=>`<li><span class="pill" style="background:${colors[c]};color:#fff">${App.CATS[c]}</span> ${fmt(obj[c])}</li>`).join('') || '<li class="muted">還沒有紀錄</li>';
  v.innerHTML = `<div class="grid3"><div class="stat"><b>${Math.round(sum(td)/60)}</b><span>今天（分）</span></div><div class="stat"><b>${Math.round(sum(w)/60)}</b><span>近 7 天（分）</span></div><div class="stat"><b>${(App.totalSecs()/3600).toFixed(1)}</b><span>總計（時）</span></div></div>
   <div class="card"><b>近 7 天（分鐘）</b><svg viewBox="0 0 ${W} ${H+22}" style="width:100%;height:auto;margin-top:8px" role="img" aria-label="近 7 天學習時長">${bars}</svg>
   <div class="row small">${Object.keys(App.CATS).map(c=>`<span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${colors[c]}"></i> ${App.CATS[c]}</span>`).join('')}</div></div>
   <div class="card"><b>今天</b><ul class="list feedback" style="margin:6px 0">${table(td)}</ul><b>近 7 天</b><ul class="feedback">${table(w)}</ul><b>總計</b><ul class="feedback">${table(tot)}</ul></div>
   <p class="note">只計算有操作的時間：45 秒沒有點擊或輸入就自動暫停；播放模式、隨機聽和聽力在播放時照算。只打開 App 不算。</p>`;
});

App.route('checkin', async (a, v) => {
  App.setTitle('打卡月曆', true);
  const now = new Date(); let y = +(a[0]||now.getFullYear()), m = +(a[1]||now.getMonth()+1);
  const first = new Date(y, m-1, 1), days = new Date(y, m, 0).getDate();
  let h = ['日','一','二','三','四','五','六'].map(d=>`<b class="small muted">${d}</b>`).join('');
  for(let i=0;i<first.getDay();i++) h += '<i></i>';
  for(let d=1; d<=days; d++){ const k=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`; const r=S.days[k]; h += `<span class="${r&&r.goal?'on':r&&r.xp?'part':''} ${k===App.today()?'today':''}">${d}</span>`; }
  const pm = m===1?[y-1,12]:[y,m-1], nm = m===12?[y+1,1]:[y,m+1];
  const n = Object.keys(S.days).filter(k=>k.startsWith(`${y}-${String(m).padStart(2,'0')}`) && S.days[k].xp).length;
  v.innerHTML = `<div class="spread"><a class="btn w sm" href="#/checkin/${pm[0]}/${pm[1]}">‹</a><h2 style="margin:0">${y} 年 ${m} 月</h2><a class="btn w sm" href="#/checkin/${nm[0]}/${nm[1]}">›</a></div>
   <div class="card"><div class="cal">${h}</div><p class="small muted" style="margin-top:10px">深綠＝完成每日目標，淺綠＝有學習。本月學了 ${n} 天。</p></div>
   <p class="note">中斷了也沒關係，不會扣分或清空紀錄。回來時從幾個詞開始就好。</p>`;
});

App.route('badges', async (a, v) => {
  App.setTitle('徽章', true); App.badgeCheck();
  v.innerHTML = `<div class="grid3">${App.BADGES.map(b=>`<div class="badge ${S.badges[b.id]?'on':''}">${App.icon(b.ic, S.badges[b.id]?'var(--p)':'#cfd8d2','big')}<span>${b.name}</span><span class="small muted" style="font-weight:400">${b.d}</span></div>`).join('')}</div>`;
});

App.route('settings', async (a, v) => {
  App.setTitle('設定與提醒', true);
  const s = S.set;
  v.innerHTML = `<div class="card"><b>每日目標</b>
   <div class="sw"><span>每輪新詞</span><select class="input" style="width:110px" id="gn">${[5,10,15,20,30].map(n=>`<option ${s.goalNew===n?'selected':''}>${n}</option>`).join('')}</select></div>
   <div class="sw"><span>每輪最多複習</span><select class="input" style="width:110px" id="gr">${[10,20,30,50,80].map(n=>`<option ${s.goalRev===n?'selected':''}>${n}</option>`).join('')}</select></div>
   <div class="sw"><span>每日 XP 目標</span><select class="input" style="width:110px" id="gx">${[60,120,200,300].map(n=>`<option ${s.goalXp===n?'selected':''}>${n}</option>`).join('')}</select></div></div>
   <div class="card"><b>發音</b>
   <div class="sw"><span>詞條出現時自動讀詞</span><input type="checkbox" class="tg" id="ap" ${s.autoplay?'checked':''}></div>
   <div class="sw"><span>展開解釋時自動讀例句</span><input type="checkbox" class="tg" id="ae" ${s.autoEx?'checked':''}></div>
   <div class="sw"><span>單字優先用真人錄音<br><span class="small muted">來自 Wiktionary／Wikimedia Commons（CC BY-SA），需連網；沒有錄音的詞自動改用 App 內建 MP3</span></span><input type="checkbox" class="tg" id="hu" ${s.human?'checked':''}></div>
   <div class="sw"><span>播放模式每段間隔</span><select class="input" style="width:110px" id="pg">${[0.6,1.2,2,3].map(n=>`<option value="${n}" ${s.playGap===n?'selected':''}>${n} 秒</option>`).join('')}</select></div></div>
   <div class="card"><b>每日提醒</b>
   <div class="sw"><span>沒完成每日目標時提醒我</span><input type="checkbox" class="tg" id="ro" ${s.remindOn?'checked':''}></div>
   <div class="sw"><span>提醒時間</span><input type="time" class="input" style="width:130px" id="rt" value="${esc(s.remind)}"></div>
   <p class="small muted">網頁 App 在關閉時無法自己跳通知。到了提醒時間，打開 App 會看到提醒橫幅；如果允許通知，App 開著時也會跳系統通知。想要每天準時響，可以把提醒加到手機行事曆：</p>
   <div class="row"><button class="btn w sm" id="nt">${App.svg('bell')} 允許通知</button><button class="btn w sm" id="ics">${App.svg('cal')} 加到行事曆（每天）</button></div></div>
   <div class="card"><b>資料</b><p class="small muted">學習紀錄存在這支手機的瀏覽器裡。換手機或清除瀏覽資料前，先匯出備份。</p>
   <div class="row"><button class="btn w sm" id="ex">匯出備份</button><label class="btn w sm">匯入備份<input type="file" id="im" accept=".json" hidden></label></div></div>`;
  const upd = (k, val) => { s[k]=val; App.save(); App.toast('已儲存'); App.checkReminder(); };
  $('#gn').onchange=e=>upd('goalNew',+e.target.value); $('#gr').onchange=e=>upd('goalRev',+e.target.value); $('#gx').onchange=e=>upd('goalXp',+e.target.value);
  $('#ap').onchange=e=>upd('autoplay',e.target.checked); $('#ae').onchange=e=>upd('autoEx',e.target.checked); $('#hu').onchange=e=>upd('human',e.target.checked);
  $('#pg').onchange=e=>upd('playGap',+e.target.value);
  $('#ro').onchange=e=>upd('remindOn',e.target.checked); $('#rt').onchange=e=>upd('remind',e.target.value);
  $('#nt').onclick=async()=>{ if(!('Notification' in window)){ App.toast('這個瀏覽器不支援通知；iPhone 需先「加入主畫面」再開啟'); return; } const p=await Notification.requestPermission(); App.toast(p==='granted'?'已允許通知':'沒有取得通知權限'); };
  $('#ics').onclick=()=>{
    const [h,m]=(s.remind||'21:00').split(':'); const d=App.today().replace(/-/g,'');
    const url = location.href.split('#')[0];
    const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ELA//TW','BEGIN:VEVENT','UID:ela-daily-'+Date.now()+'@app','DTSTAMP:'+d+'T000000Z',`DTSTART:${d}T${h}${m}00`,'DURATION:PT15M','RRULE:FREQ=DAILY','SUMMARY:英語學習：今天學一輪','DESCRIPTION:打開 App 學一輪新詞＋複習 '+url,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:英語學習','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'})); a.download='english-daily.ics'; a.click();
  };
  $('#ex').onclick=()=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})); a.download='english-app-backup-'+App.today()+'.json'; a.click(); };
  $('#im').onchange=async e=>{ const f=e.target.files[0]; if(!f) return; try{ const d=JSON.parse(await f.text()); if(!d.srs) throw 0; if(!confirm('匯入會覆蓋目前這支手機上的紀錄，確定嗎？')) return; localStorage.setItem('ela-v1', JSON.stringify(d)); location.reload(); }catch(err){ App.toast('檔案格式不對'); } };
});

App.route('about', async (a, v) => {
  App.setTitle('關於內容', true);
  v.innerHTML = `<div class="card"><b>第一版內容數量（全部標為精選）</b><ul class="feedback">
   <li>雅思單字本：精選 1,200 字（核心高頻 477、常用 422、進階 301），每字有音標、詞性、中英釋義、多義分項例句、搭配、詞根、同根詞、易混詞、影視情境例句；615 字附發音提示</li>
   <li>影視表達：Gone Girl 200、Modern Family 200、Shameless 200、通用地道表達 250</li>
   <li>口說：50 個話題、140 題（Part 1/2/3），其中 36 題附 5 篇 Band 9 範文；口說高頻詞彙 500</li>
   <li>聽力：24 篇、72 題；聽寫用同一批錄音；專項 drills 9 類 × 200 題；聽力高頻詞彙 500</li></ul>
   <p class="small muted">目標是單字 5,000–6,000、每部劇數千條、140 題全範文、50 篇聽力，之後分批補上。</p></div>
   <div class="card"><b>原創聲明</b><p class="small">所有詞表選字、釋義、例句、講解、口說題目與範文、聽力腳本與題目都是為這個 App 原創撰寫。沒有複製其他 App 的詞庫、例句或音檔，沒有使用真題。影視表達只收短語和搭配；「影視例句」是模仿劇情氛圍的原創情境句，<b>不是劇中原台詞</b>。</p></div>
   <div class="card"><b>音檔</b><p class="small">App 內建的 MP3 全部由開源語音模型 Kokoro-82M（Apache-2.0 授權）產生，英式與美式聲音。開啟「單字優先用真人錄音」時，單字會先嘗試播放 Wiktionary／Wikimedia Commons 上的真人錄音（CC BY-SA 授權，經 dictionaryapi.dev 取得），沒有就改播內建 MP3。每日一文的朗讀用裝置內建語音。</p></div>
   <div class="card"><b>生詞自動查詢</b><p class="small">先查 App 內建詞庫；查不到時用 dictionaryapi.dev（Wiktionary 資料）查音標和英文釋義，再用 MyMemory 免費翻譯服務翻成中文（每天有使用量上限）。</p></div>
   <p class="small muted center">英語學習&amp;閱讀&amp;雅思・v1・<a href="../ielts.html">回雅思備考網站</a></p>`;
});

/* tab highlight mapping */
const TAB = {session:'learn', play:'learn', mine:'home', wrong:'home', read:'ielts', speak:'ielts', estimate:'ielts', listen:'ielts', dict:'ielts', drills:'ielts', drill:'ielts', stats:'me', checkin:'me', badges:'me', settings:'me', about:'me'};
Object.keys(TAB).forEach(k=>{ /* handled in core render via App.TAB */ });
App.TAB = TAB;
})();
