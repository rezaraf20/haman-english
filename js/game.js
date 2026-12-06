/* game.js: XP, levels, badges, daily quests, toasts and confetti (no AI; local, synced through prefs) */
function G(){ return prefs.g || (prefs.g = {xp: 0, badges: {}, log: {}, c: {}, q: {}}); }
function GC(){ var g = G(), k = dkey(); return g.c[k] || (g.c[k] = {exok: 0, ws: 0, goal: 0, qd: {}}); }
function lvlOf(xp){ var l = 1; while(xp >= 50 * l * l) l++; return l; }
function lvlTitle(l){ return l < 3 ? 'مبتدی' : l < 5 ? 'کاوشگر' : l < 8 ? 'یادگیرنده' : l < 12 ? 'حرفه‌ای' : l < 17 ? 'استاد' : 'افسانه'; }
var gPend = 0, gTimer = null, gBusy = false;
function toast(msg, kind){
  var el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.textContent = msg; el.setAttribute('role', 'status'); document.body.appendChild(el);
  setTimeout(function(){ el.classList.add('out'); }, 1800); setTimeout(function(){ el.remove(); }, 2300);
}
function confetti(n){
  if(reduceMotion()) return;
  var box = document.createElement('div'), cols = ['#6C4DFF', '#FFB020', '#FF6B6B', '#2DD4A8', '#38BDF8', '#F472B6']; box.className = 'confetti';
  for(var i = 0; i < (n || 36); i++){ var p = document.createElement('i'); p.style.left = (Math.random() * 100) + '%'; p.style.background = cols[i % 6]; p.style.animationDelay = (Math.random() * 0.4) + 's'; p.style.setProperty('--r', Math.round(Math.random() * 360) + 'deg'); box.appendChild(p); }
  document.body.appendChild(box); setTimeout(function(){ box.remove(); }, 2700);
}
function addXP(n, why){
  var g = G(), before = lvlOf(g.xp); g.xp += n; g.log[dkey()] = (g.log[dkey()] || 0) + n;
  var after = lvlOf(g.xp);
  if(after > before){ toast('🎉 سطح ' + after + ' · ' + lvlTitle(after), 'big'); confetti(48); buzz([20, 30, 20, 30, 40]); }
  gPend += n; clearTimeout(gTimer); gTimer = setTimeout(function(){ toast('+' + gPend + ' XP' + (why ? ' · ' + why : '')); gPend = 0; }, 450);
  save('haman_prefs', prefs); checkGame();
}
var QS = [{id: 'rv', t: 'مرور ۱۰ کارت لغت', n: 10, xp: 30, v: function(){ return dayRec().rv || 0; }}, {id: 'ex', t: '۸ پاسخ درست در تمرین گرامر', n: 8, xp: 30, v: function(){ return GC().exok; }}, {id: 'ws', t: 'یک تمرین Writing یا Speaking', n: 1, xp: 40, v: function(){ return GC().ws; }}];
var BADGES = [
  ['first', '🌱', 'اولین مرور', function(){ return Object.keys(srs).length >= 1; }], ['c100', '🃏', '۱۰۰ بار مرور', function(){ return Object.keys(days).reduce(function(a, k){ return a + (days[k].rv || 0); }, 0) >= 100; }],
  ['s3', '🔥', '۳ روز پیاپی', function(){ return streak >= 3; }], ['s7', '⚡', '۷ روز پیاپی', function(){ return streak >= 7; }], ['s30', '👑', '۳۰ روز پیاپی', function(){ return streak >= 30; }],
  ['m10', '🏆', '۱۰ لغت مسلط', function(){ return VOCAB.filter(function(v){ return srs[v.w] && srs[v.w].b >= 5; }).length >= 10; }],
  ['ex50', '🧠', '۵۰ پاسخ درست گرامر', function(){ return Object.keys(EXS).reduce(function(a, k){ return a + EXS[k].c; }, 0) >= 50; }],
  ['w1', '✍️', 'اولین Writing', function(){ return W.length >= 1; }], ['sp1', '🎙️', 'اولین ضبط', function(){ return SH.length >= 1; }],
  ['g7', '🎯', '۷ بار هدف روزانه', function(){ var c = G().c; return Object.keys(c).filter(function(k){ return c[k].goal; }).length >= 7; }],
  ['l5', '⭐', 'سطح ۵', function(){ return lvlOf(G().xp) >= 5; }], ['er20', '🛠️', '۲۰ اشتباه حل‌شده', function(){ return errs.filter(function(e){ return e.res; }).length >= 20; }]];
function checkGame(){
  if(gBusy) return; gBusy = true;
  try{
    var g = G(), c = GC(), goal = (prefs.mins || 40) * 60, k = dkey();
    if(!c.goal && (dayRec().s || 0) >= goal){ c.goal = 1; g.xp += 50; g.log[k] = (g.log[k] || 0) + 50; toast('🎯 هدف امروز کامل شد · +۵۰ XP', 'big'); confetti(60); }
    QS.forEach(function(q){ if(!c.qd[q.id] && q.v() >= q.n){ c.qd[q.id] = 1; g.xp += q.xp; g.log[k] = (g.log[k] || 0) + q.xp; toast('✅ مأموریت: ' + q.t + ' · +' + q.xp + ' XP'); confetti(24); } });
    BADGES.forEach(function(b){ if(!g.badges[b[0]] && b[3]()){ g.badges[b[0]] = Date.now(); g.xp += 25; g.log[k] = (g.log[k] || 0) + 25; toast(b[1] + ' نشان جدید: ' + b[2] + ' · +۲۵ XP', 'big'); confetti(40); } });
    save('haman_prefs', prefs);
  }catch(e){}
  gBusy = false;
}
function xpBlock(){
  var xp = G().xp, l = lvlOf(xp), lo = 50 * (l - 1) * (l - 1), hi = 50 * l * l;
  return '<div class="lvl">Lv '+l+' · '+lvlTitle(l)+'</div><div class="xpbar"><i style="width:'+Math.round((xp - lo) / (hi - lo) * 100)+'%"></i></div><div class="xps">'+xp+' XP · '+(hi - xp)+' تا سطح بعدی</div>';
}
function questsHtml(){
  var c = GC();
  return '<div class="daily-card" style="margin-top:14px"><div class="daily-eyebrow">مأموریت‌های امروز</div>'+QS.map(function(q){ var v = Math.min(q.v(), q.n), d = !!c.qd[q.id]; return '<div class="quest'+(d ? ' done' : '')+'"><div class="qt">'+(d ? '✅ ' : '')+q.t+'<span class="qx">+'+q.xp+' XP</span></div><div class="qbar"><i style="width:'+Math.round(v / q.n * 100)+'%"></i></div><div class="qn">'+v+' / '+q.n+'</div></div>'; }).join('')+'</div>';
}
function badgesHtml(){
  var g = G(), n = BADGES.filter(function(b){ return g.badges[b[0]]; }).length;
  return '<div class="daily-card" style="margin-top:12px"><div class="daily-eyebrow">نشان‌ها · '+n+' از '+BADGES.length+'</div><div class="badges">'+BADGES.map(function(b){ var e = !!g.badges[b[0]]; return '<div class="bdgx'+(e ? ' on' : '')+'" title="'+b[2]+'"><span>'+(e ? b[1] : '🔒')+'</span><small>'+b[2]+'</small></div>'; }).join('')+'</div></div>';
}
var _rate = rate; rate = function(w, g){ _rate(w, g); addXP(g >= 3 ? 8 : g >= 2 ? 6 : 2); };
var _ct2 = checkTyped; checkTyped = function(){ _ct2(); if(rv && rv.res && rv.res.ok) addXP(rv.err ? 6 : 8); };
var _ea2 = exAnswer; exAnswer = function(j){ var had = ex.pick; _ea2(j); if(had === null){ var it = ex.q[ex.i]; if(it.ord[j] === it.x.a){ GC().exok++; addXP(8); } } };
var _rq = recordQuiz; recordQuiz = function(s){ addXP(10 + s * 2, 'آزمون'); return _rq(s); };
var _we = writingErrors; writingErrors = function(s, p){ _we(s, p); GC().ws++; addXP(40, 'Writing'); };
var _ss = spSave; spSave = async function(){ var n = SH.length; await _ss(); if(SH.length > n){ GC().ws++; addXP(30, 'Speaking'); } };
setInterval(function(){ if(document.visibilityState === 'visible') checkGame(); }, 5000);
setTimeout(checkGame, 800);
