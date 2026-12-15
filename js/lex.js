/* lex.js: 5,400-word lexicon (WordNet definitions, CMUdict IPA, frequency levels), searchable dictionary, quick swipe reader and personal review deck */
var LEX = null, lexBusy = false, lexErr = false, LVL = ['B1', 'B2', 'C1', 'C2'], POSL = {n: 'اسم', v: 'فعل', adj: 'صفت', adv: 'قید'};
var lexMode = load('hm_lexmode2', 'dict'), lexQ = '', lexLv = 'all', lexPos = 'all', lexPage = 0, lexFocus = false, lexFlip = false;
var LK = load('hm_lexk', {}), DECK = load('hm_deck', []);
function lexMk(x){
  var re = new RegExp('\\b(' + x.w.slice(0, Math.max(3, x.w.length - 2)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w*)', 'i');
  var ex = x.ex ? x.ex.replace(re, '<b>$1</b>') : '';
  if(ex.indexOf('<b>') < 0) ex = '<b>' + x.w + '</b> — ' + x.def;
  return {w: x.w, ipa: '/' + x.ipa + '/', pos: x.pos, fa: x.def, cat: 'lex', ex: ex, lexn: true, l: LVL[x.lv], def: x.def, exr: x.ex, syn: x.syn, lv: x.lv};
}
DECK.forEach(function(x){ var v = lexMk(x); VOCAB.push(v); VMAP[v.w] = v; });
function lexBuild(j){ LEX = j.d.map(function(r, i){ return {w: r[0], pos: r[1], ipa: r[2], def: r[3], ex: r[4], syn: r[5], lv: r[6], n: i}; }); lexBusy = false; }
function lexLoad(){
  if(LEX || lexBusy) return; lexBusy = true;
  var el = document.getElementById('lexjson');
  if(el){ try{ lexBuild(JSON.parse(el.textContent)); }catch(e){ lexBusy = false; lexErr = true; } return; }
  fetch('data/lex.json?v=18').then(function(r){ return r.json(); }).then(function(j){ lexBuild(j); render(); }).catch(function(){ lexBusy = false; lexErr = true; render(); });
}
function inDeck(w){ return !!(VMAP[w] && VMAP[w].lexn); }
function addDeck(x){
  if(VMAP[x.w]) return false;
  var raw = {w: x.w, pos: x.pos, ipa: x.ipa, def: x.def, ex: x.ex, syn: x.syn, lv: x.lv}, v = lexMk(raw);
  DECK.push(raw); VOCAB.push(v); VMAP[v.w] = v; save('hm_deck', DECK); if(typeof addXP === 'function') addXP(2); return true;
}
function lexMark(w){ LK[w] = 1; save('hm_lexk', LK); if(typeof addXP === 'function') addXP(1); }
function hl(x){ if(!x.ex) return ''; var re = new RegExp('\\b(' + x.w.slice(0, Math.max(3, x.w.length - 2)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w*)', 'i'); return esc(x.ex).replace(re, '<b>$1</b>'); }
function links(x){ return '<a class="lexl" target="_blank" rel="noopener" href="https://vajehyab.com/?q='+encodeURIComponent(x.w)+'">معنی فارسی (واژه‌یاب)</a><a class="lexl" target="_blank" rel="noopener" href="https://translate.google.com/?sl=en&tl=fa&text='+encodeURIComponent(x.w)+'&op=translate">Google</a>'; }
function lexBody(x){
  var syn = x.syn ? x.syn.split(', ').map(function(s){ return '<span class="lexs">'+esc(s)+'</span>'; }).join('') : '';
  return '<p class="lexd">'+esc(x.def)+'</p>'+(x.ex ? '<p class="lexe">“'+hl(x)+'”</p>' : '')+(syn ? '<div class="lexr">مترادف: '+syn+'</div>' : '')+'<div class="lexa"><button class="mini" data-say="'+esc(x.w)+'" data-lang="en-US">🔊 US</button><button class="mini" data-say="'+esc(x.w)+'" data-lang="en-GB">🔊 UK</button>'+(VMAP[x.w] ? '<span class="lexb ok">'+(VMAP[x.w].lexn ? '✔ در مرور' : '★ منتخب')+'</span>' : '<button class="mini lexadd" data-lx="add" data-w="'+esc(x.w)+'">＋ افزودن به مرور</button>')+'</div><div class="lexa">'+links(x)+'</div>';
}
function lexCard(x){
  return '<div class="card lexc"><div class="card-head" data-toggle="lx'+x.n+'"><div class="title-wrap"><span class="lexw">'+esc(x.w)+'</span><span class="lexi">/'+esc(x.ipa)+'/</span></div><span class="lexb pos">'+POSL[x.pos]+'</span><span class="lexb lv'+x.lv+'">'+LVL[x.lv]+'</span></div><div class="card-body"><div class="card-body-inner">'+lexBody(x)+'</div></div></div>';
}
function lexTabs(){
  return '<div class="lexstat"><span>📚 '+fa(LEX ? LEX.length : 5400)+' لغت در فرهنگ</span><span>⭐ '+VOCAB.filter(function(v){ return !v.lexn; }).length+' با معنی فارسی</span><span>🔁 '+DECK.length+' افزوده به مرور</span></div><div class="lextabs">'+[['core', '⭐ منتخب فارسی'], ['dict', '📚 فرهنگ '+fa(LEX ? LEX.length : 5400)+' لغت'], ['read', '⚡ مطالعهٔ سریع']].map(function(t){ return '<button class="'+(lexMode === t[0] ? 'on' : '')+'" data-lx="mode" data-v="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</div>';
}
function lexWait(){ return lexErr ? '<p class="daily-usage" style="margin:20px 4px">بارگذاری فرهنگ ممکن نشد؛ اتصال را بررسی کن.</p>' : '<div class="skel"></div><div class="skel"></div><div class="skel"></div><p class="daily-usage" style="text-align:center">در حال آماده‌سازی فرهنگ...</p>'; }
function renderDict(){
  if(!LEX){ lexLoad(); if(!LEX) return lexWait(); }
  var q = lexQ.trim().toLowerCase();
  var L = LEX.filter(function(x){ return (lexLv === 'all' || x.lv === lexLv) && (lexPos === 'all' || x.pos === lexPos) && (!q || x.w.indexOf(q) >= 0 || x.def.toLowerCase().indexOf(q) >= 0); });
  var pages = Math.max(1, Math.ceil(L.length / 30)); if(lexPage >= pages) lexPage = pages - 1;
  var h = '<input class="inp lexq" id="lexq" type="search" placeholder="جست‌وجو: لغت یا بخشی از تعریف (English)" value="'+esc(lexQ)+'" autocomplete="off" autocapitalize="off">';
  h += '<div class="chips"><button class="chip '+(lexLv === 'all' ? 'active' : '')+'" data-lx="lv" data-v="all">همه</button>'+LVL.map(function(l, i){ return '<button class="chip '+(lexLv === i ? 'active' : '')+'" data-lx="lv" data-v="'+i+'">'+l+'</button>'; }).join('')+'</div>';
  h += '<div class="chips" style="padding-top:0"><button class="chip '+(lexPos === 'all' ? 'active' : '')+'" data-lx="pos" data-v="all">همه</button>'+Object.keys(POSL).map(function(p){ return '<button class="chip '+(lexPos === p ? 'active' : '')+'" data-lx="pos" data-v="'+p+'">'+POSL[p]+'</button>'; }).join('')+'</div>';
  h += '<div class="vcount">'+L.length+' لغت · صفحهٔ '+(lexPage + 1)+' از '+pages+'</div><div class="group">'+L.slice(lexPage * 30, lexPage * 30 + 30).map(lexCard).join('')+'</div>';
  h += '<div class="lexpg"><button class="mini" data-lx="pg" data-v="-1" '+(lexPage ? '' : 'disabled')+'>‹ قبلی</button><button class="mini" data-lx="pg" data-v="1" '+(lexPage < pages - 1 ? '' : 'disabled')+'>بعدی ›</button></div>';
  return h + '<p class="lexcr">منبع: تعریف‌ها از WordNet 3.0 (دانشگاه پرینستون)، تلفظ آمریکایی از CMU Pronouncing Dictionary، رتبهٔ بسامد از wordfreq. سطح‌ها (B1 تا C2) بر اساس بسامد و تقریبی‌اند؛ تعریف، رایج‌ترین معنی لغت است و ممکن است معنی مدنظر تو نباشد.</p>';
}
function lexNext(){ for(var i = 0; i < LEX.length; i++){ var x = LEX[i]; if(!LK[x.w] && !VMAP[x.w]) return x; } return null; }
function renderRead(){
  if(!LEX){ lexLoad(); if(!LEX) return lexWait(); }
  var x = lexNext(), done = LEX.filter(function(y){ return LK[y.w] || VMAP[y.w]; }).length;
  var h = '<div class="vcount">پردازش‌شده: '+done+' از '+LEX.length+'</div><div class="lexbar"><i style="width:'+Math.round(done / LEX.length * 100)+'%"></i></div>';
  if(!x) return h + '<div class="daily-card"><div class="big">🎉</div><p class="daily-usage">همهٔ لغت‌های فرهنگ را بررسی کردی!</p></div>';
  h += '<div class="daily-card swipe rdr" id="rdc" style="margin-top:12px"><div class="lexbadges"><span class="lexb pos">'+POSL[x.pos]+'</span><span class="lexb lv'+x.lv+'">'+LVL[x.lv]+'</span><span class="lexb">#'+(x.n + 1)+'</span></div><div class="rdw">'+esc(x.w)+'</div><div class="lexi" style="text-align:center">/'+esc(x.ipa)+'/</div><p class="lexd" style="text-align:center;margin-top:12px">'+esc(x.def)+'</p>';
  h += lexFlip ? (x.ex ? '<p class="lexe">“'+hl(x)+'”</p>' : '')+(x.syn ? '<div class="lexr" style="justify-content:center">'+x.syn.split(', ').map(function(s){ return '<span class="lexs">'+esc(s)+'</span>'; }).join('')+'</div>' : '')+'<div class="lexa" style="justify-content:center">'+links(x)+'</div>' : '<p class="swhint">روی کارت بزن: مثال و معنی فارسی</p>';
  h += '<div class="lexa" style="justify-content:center"><button class="mini" data-say="'+esc(x.w)+'" data-lang="en-US">🔊 US</button><button class="mini" data-say="'+esc(x.w)+'" data-lang="en-GB">🔊 UK</button></div></div>';
  return h + '<div class="rdbtn"><button class="rd no" data-lx="learn">📚 یادش بگیرم<small>← بکش چپ</small></button><button class="rd yes" data-lx="known">✓ بلدم<small>بکش راست →</small></button></div>';
}
var _rv2 = renderVocab;
renderVocab = function(){
  var h = lexTabs();
  if(lexMode === 'dict') return h + renderDict();
  if(lexMode === 'read') return h + renderRead();
  var all = VOCAB; VOCAB = all.filter(function(v){ return !v.lexn; });
  try{ h += _rv2(); }finally{ VOCAB = all; }
  return h;
};
function lexAct(a, t){
  if(a === 'mode'){ lexMode = t.getAttribute('data-v'); save('hm_lexmode2', lexMode); lexFlip = false; }
  else if(a === 'lv'){ var v = t.getAttribute('data-v'); lexLv = v === 'all' ? 'all' : +v; lexPage = 0; }
  else if(a === 'pos'){ lexPos = t.getAttribute('data-v'); lexPage = 0; }
  else if(a === 'pg'){ lexPage = Math.max(0, lexPage + +t.getAttribute('data-v')); window.scrollTo(0, 0); }
  else if(a === 'add'){ var w = t.getAttribute('data-w'), x = LEX.filter(function(y){ return y.w === w; })[0]; if(x){ addDeck(x); buzz([15]); } }
  else if(a === 'known'){ var k = lexNext(); if(k){ lexMark(k.w); lexFlip = false; buzz([15]); } }
  else if(a === 'learn'){ var k2 = lexNext(); if(k2){ addDeck(k2); lexFlip = false; buzz([15, 30, 15]); } }
}
document.getElementById('app').addEventListener('click', function(e){
  var t = e.target.closest('[data-lx]'); if(!t || t.disabled) return;
  lexAct(t.getAttribute('data-lx'), t); render();
});
var lexT = null;
document.getElementById('app').addEventListener('input', function(e){
  if(e.target.id !== 'lexq') return; lexQ = e.target.value; lexPage = 0; clearTimeout(lexT);
  lexT = setTimeout(function(){ lexFocus = true; render(); }, 250);
});
function lexBindSwipe(){
  var el = document.getElementById('rdc'); if(!el || lexMode !== 'read' || !LEX) return;
  var sx = 0, dx = 0, on = false;
  el.addEventListener('pointerdown', function(e){ if(e.target.closest('button,a')) return; on = true; sx = e.clientX; dx = 0; el.style.transition = 'none'; });
  el.addEventListener('pointermove', function(e){ if(!on) return; dx = e.clientX - sx; if(!reduceMotion()) el.style.transform = 'translateX('+dx+'px) rotate('+(dx / 30)+'deg)'; el.style.boxShadow = '0 0 0 3px ' + (dx > 20 ? 'rgba(20,184,166,.8)' : dx < -20 ? 'rgba(255,107,107,.8)' : 'transparent'); });
  el.addEventListener('pointerup', function(){
    if(!on) return; on = false;
    if(Math.abs(dx) < 8){ lexFlip = !lexFlip; render(); return; }
    var act = dx > 90 ? 'known' : dx < -90 ? 'learn' : null;
    if(!act){ el.style.transition = 'transform .2s'; el.style.transform = ''; el.style.boxShadow = ''; return; }
    var go = function(){ lexAct(act, el); render(); };
    if(reduceMotion()) go(); else { el.style.transition = 'transform .2s,opacity .2s'; el.style.transform = 'translateX('+(dx > 0 ? 1 : -1) * window.innerWidth+'px)'; el.style.opacity = '0'; setTimeout(go, 190); }
  });
  el.addEventListener('pointercancel', function(){ on = false; el.style.transform = ''; });
}
var _render3 = render;
render = function(){ _render3(); lexBindSwipe(); if(lexFocus){ lexFocus = false; var q = document.getElementById('lexq'); if(q){ q.focus(); var n = q.value.length; try{ q.setSelectionRange(n, n); }catch(e){} } } };
