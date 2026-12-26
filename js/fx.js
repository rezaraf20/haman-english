/* fx.js: redesigned header, button ripple, combo, floating XP, celebrations, sound, daily chest and weekly challenge (no AI) */
var combo = 0, lastPt = {x: 180, y: 300}, actx = null;
var LOGO = '<svg class="brandlogo" width="34" height="34" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#FFB020"/><path d="M9 9v14M23 9v14M9 16h14" stroke="#2B1500" stroke-width="3" stroke-linecap="round"/></svg>';
document.addEventListener('pointerdown', function(e){
  lastPt = {x: e.clientX, y: e.clientY};
  var b = e.target.closest && e.target.closest('.daily-btn,.chip,.mini,.rd,.opt,.opt2,.rate button,.seg button,.lextabs button,.bnav button,.hubc,.hacct');
  if(b && !reduceMotion()) ripple(b, e);
}, {passive: true});
function ripple(b, e){
  var r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height) * 1.5;
  s.className = 'rip'; s.style.width = s.style.height = d + 'px'; s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';
  if(getComputedStyle(b).position === 'static') b.style.position = 'relative';
  b.appendChild(s); setTimeout(function(){ s.remove(); }, 600);
}
function beep(kind){
  if(!prefs.snd) return;
  try{
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    var seq = {ok: [[660, 0], [880, .09]], bad: [[200, 0]], up: [[523, 0], [659, .1], [784, .2], [1047, .3]]}[kind] || [], t0 = actx.currentTime;
    seq.forEach(function(n){ var o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = n[0]; o.type = 'sine'; g.gain.setValueAtTime(.12, t0 + n[1]); g.gain.exponentialRampToValueAtTime(.001, t0 + n[1] + .22); o.connect(g); g.connect(actx.destination); o.start(t0 + n[1]); o.stop(t0 + n[1] + .25); });
  }catch(e){}
}
function floatXP(txt){
  if(reduceMotion()) return;
  var el = document.createElement('div'); el.className = 'fxp'; el.textContent = txt; el.style.left = lastPt.x + 'px'; el.style.top = (lastPt.y - 20) + 'px';
  document.body.appendChild(el); setTimeout(function(){ el.remove(); }, 1000);
}
function celebrate(msg){
  document.querySelectorAll('.cele').forEach(function(x){ x.remove(); });
  var chars = Array.from(msg), emoji = chars[0], el = document.createElement('div');
  el.className = 'cele'; el.setAttribute('role', 'dialog'); el.innerHTML = '<div class="celec"><div class="ce">'+emoji+'</div><div class="ct">'+esc(chars.slice(1).join('').trim())+'</div><small>برای ادامه بزن</small></div>';
  el.addEventListener('click', function(){ el.remove(); }); document.body.appendChild(el); setTimeout(function(){ el.remove(); }, 3200);
  confetti(70); beep('up'); buzz([20, 30, 20, 30, 50]);
}
var _toast = toast;
toast = function(m, k){ if(/^🎉 سطح|نشان جدید|^🎯 هدف|^🎁|^🏅/.test(m)) celebrate(m); else _toast(m, k); };
var _addXP = addXP;
addXP = function(n, why){ _addXP(n, why); floatXP('+' + n); };
function comboHit(ok){
  if(ok){ combo++; if(combo >= 3) showCombo(); if(combo >= 5 && combo % 5 === 0) _addXP(combo >= 10 ? 10 : 5, 'کومبو ×' + (1 + Math.floor(combo / 5))); beep('ok'); }
  else { if(combo >= 3) _toast('کومبو ×' + combo + ' تمام شد'); combo = 0; hideCombo(); beep('bad'); }
}
function showCombo(){
  var el = document.getElementById('combo'); if(!el){ el = document.createElement('div'); el.id = 'combo'; document.body.appendChild(el); }
  el.textContent = '🔥 کومبو ×' + combo; el.className = 'show'; void el.offsetWidth; el.className = 'show pop';
}
function hideCombo(){ var el = document.getElementById('combo'); if(el) el.className = ''; }
var _ag = applyGrade; applyGrade = function(g){ _ag(g); comboHit(g >= 2); };
var _ct3 = checkTyped; checkTyped = function(){ _ct3(); if(rv && rv.res && !rv.res.ok) comboHit(false); };
var _ea3 = exAnswer; exAnswer = function(j){ var had = ex.pick; _ea3(j); if(had === null){ var it = ex.q[ex.i]; comboHit(it.ord[j] === it.x.a); } };
/* ---- daily chest + weekly challenge ---- */
function weekKey(){ var d = new Date(); return dkey(new Date(d.getTime() - ((d.getDay() + 1) % 7) * DAY_MS)); }
function weekXP(){ var g = G(), s = 0, i, k0 = weekKey(); for(i = 0; i < 7; i++){ var k = dkey(new Date(new Date(k0 + 'T00:00:00').getTime() + i * DAY_MS)); s += g.log[k] || 0; } return s; }
var WEEK_GOAL = 300;
var _qh = questsHtml;
questsHtml = function(){
  var h = _qh(), c = GC(), all = QS.every(function(q){ return c.qd[q.id]; }), g = G(), wk = g.q[weekKey()] || {}, wx = weekXP();
  if(all) h += '<div class="chest">'+(c.chest ? '<div class="chi">🎉</div><div><b>صندوق امروز باز شد</b><small>+'+c.chest+' XP جایزه گرفتی</small></div>' : '<div class="chi shake">🎁</div><div><b>صندوق جایزه آماده است!</b><small>هر ۳ مأموریت انجام شد</small></div><button class="daily-btn" data-fx="chest">باز کن</button>')+'</div>';
  h += '<div class="daily-card weekc"><div class="daily-eyebrow">چالش هفتگی · '+Math.min(wx, WEEK_GOAL)+' از '+WEEK_GOAL+' XP'+(wk.claimed ? ' ✅' : '')+'</div><div class="qbar"><i style="width:'+Math.min(100, Math.round(wx / WEEK_GOAL * 100))+'%"></i></div><small class="qn">'+(wk.claimed ? 'جایزهٔ هفته گرفته شد (+۱۰۰ XP)' : 'با رسیدن به '+WEEK_GOAL+' XP در این هفته، ۱۰۰ XP جایزه می‌گیری')+'</small></div>';
  return h;
};
var _cg = checkGame;
checkGame = function(){
  _cg();
  try{ var g = G(), k = weekKey(); g.q[k] = g.q[k] || {}; if(!g.q[k].claimed && weekXP() >= WEEK_GOAL){ g.q[k].claimed = 1; g.xp += 100; g.log[dkey()] = (g.log[dkey()] || 0) + 100; toast('🏅 چالش هفتگی کامل شد · +۱۰۰ XP'); save('haman_prefs', prefs); } }catch(e){}
};
document.getElementById('app').addEventListener('click', function(e){
  var t = e.target.closest('[data-fx],[data-ui=snd],.hacct'); if(!t) return;
  if(t.classList.contains('hacct')){ view = 'acct'; render(); window.scrollTo(0, 0); return; }
  if(t.getAttribute('data-ui') === 'snd'){ prefs.snd = !prefs.snd; save('haman_prefs', prefs); render(); beep('ok'); return; }
  if(t.getAttribute('data-fx') === 'chest'){ var c = GC(); if(!c.chest){ c.chest = 20 + Math.floor(Math.random() * 41); toast('🎁 صندوق جایزه: +' + c.chest + ' XP'); addXP(c.chest); } render(); }
});
/* ---- header rebuilt as a compact, mobile-friendly bar ---- */
function buildHeader(){
  var h = document.querySelector('header.top'); if(!h) return;
  var g = G(), l = lvlOf(g.xp), lo = 50 * (l - 1) * (l - 1), hi = 50 * l * l, goal = (prefs.mins || 40) * 60, p = Math.min(100, Math.round((dayRec().s || 0) / goal * 100));
  var nm = prefs.name || (session ? session.user.email.split('@')[0] : '');
  h.innerHTML = '<div class="hbar"><div class="hbrand">'+LOGO+'<div><b>Haman English</b><small>مسیر ۸ آیلتس</small></div></div><button class="hacct" aria-label="پروفایل"><span class="av2">'+(nm ? esc(nm.charAt(0).toUpperCase()) : '👤')+'</span><span class="hn">'+(nm ? esc(nm) : 'ورود')+'</span></button></div>'
    + '<div class="hstats"><div class="hchip"><b><span class="'+(streak >= 3 ? 'flm' : '')+'">🔥</span> '+streak+'</b><small>روز پیاپی</small></div><div class="hchip xp"><b>Lv '+l+' · '+lvlTitle(l)+'</b><span class="xbar"><i style="width:'+Math.round((g.xp - lo) / (hi - lo) * 100)+'%"></i></span><small>'+g.xp+' XP</small></div><div class="hchip"><b>🎯 '+p+'%</b><small>هدف امروز</small></div></div>';
}
var _r4 = render;
render = function(){ _r4(); buildHeader(); if(combo < 3) hideCombo(); };
