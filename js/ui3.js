/* ui3.js: organised screens - profile tabs, grammar tabs, step-by-step quiz, collapsible sections, lexicon promo */
var profTab = 'overview', gramTab = 'tenses', qi = 0;
function fold(icon, title, body, open){ return '<details class="fold"'+(open ? ' open' : '')+'><summary><span class="fi">'+icon+'</span>'+title+'<i class="fc"></i></summary><div class="foldb">'+body+'</div></details>'; }
function seg(items, cur, attr){ return '<div class="seg" role="tablist">'+items.map(function(t){ return '<button role="tab" aria-selected="'+(cur === t[0])+'" class="'+(cur === t[0] ? 'on' : '')+'" data-'+attr+'="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</div>'; }
function fa(n){ try{ return Number(n).toLocaleString('fa-IR'); }catch(e){ return String(n); } }
function lexPromo(){
  var n = LEX ? LEX.length : 5400;
  return '<div class="promo"><div><b>📚 فرهنگ لغات: '+fa(n)+' لغت</b><small>سطح B1 تا C2 · تلفظ، تعریف، مثال و مرور هوشمند</small></div><button class="daily-btn" data-view="vocab" data-lx="mode" data-v="dict">باز کن</button></div>';
}
function splitSec(html){
  var parts = html.split('<div class="section-title"'), out = [{t: '', h: parts[0]}], i;
  for(i = 1; i < parts.length; i++){ var p = '<div class="section-title"' + parts[i], m = p.match(/^<div class="section-title"[^>]*>([^<]*)</); out.push({t: m ? m[1] : '', h: p}); }
  return out;
}
function splitCards(h){
  var parts = h.split('<div class="daily-card"'), pre = parts.shift(), cards = parts.map(function(p){ return '<div class="daily-card"' + p; });
  return {pre: pre, cards: cards};
}
/* ---- profile: 4 tabs ---- */
var _ra = renderAccount;
renderAccount = function(){
  var secs = splitSec(_ra()), B = {overview: '', analysis: '', goals: '', account: ''}, hero = '';
  secs.forEach(function(s, i){
    if(i === 0){ B.overview += s.h; return; }
    if(s.t.indexOf('داشبورد') >= 0){
      var c = splitCards(s.h); B.overview += c.pre;
      c.cards.forEach(function(card){
        var tab = /مراحل یادگیری|پیشنهاد بعدی/.test(card) ? 'overview' : /سقف لغت جدید/.test(card) ? 'goals' : /پشتیبان/.test(card) ? 'account' : 'analysis';
        B[tab] += card;
      });
    } else if(/هدف/.test(s.t)) B.goals += s.h;
    else if(/حساب/.test(s.t)) B.account += s.h;
    else B.analysis += s.h;
  });
  var g = G(), l = lvlOf(g.xp), nb = BADGES.filter(function(b){ return g.badges[b[0]]; }).length;
  hero = '<div class="phero"><div class="pstat"><b>Lv '+l+'</b><small>'+lvlTitle(l)+'</small></div><div class="pstat"><b>'+g.xp+'</b><small>XP</small></div><div class="pstat"><b>'+streak+'🔥</b><small>روز پیاپی</small></div><div class="pstat"><b>'+nb+'/'+BADGES.length+'</b><small>نشان</small></div></div>';
  return hero + seg([['overview', '🏠 خلاصه'], ['analysis', '📊 تحلیل'], ['goals', '🎯 هدف‌ها'], ['account', '👤 حساب']], profTab, 'pt') + '<div class="pane">' + B[profTab] + '</div>';
};
/* ---- grammar: 3 tabs ---- */
var _rg = renderGrammar;
renderGrammar = function(){
  var secs = splitSec(_rg()), B = {tenses: secs[0].h, topics: '', ref: ''};
  secs.slice(1).forEach(function(s){ var k = /^(حال|گذشته|آینده)$/.test(s.t.trim()) ? 'tenses' : /برگهٔ تقلب/.test(s.t) ? 'ref' : 'topics'; B[k] += s.h; });
  return seg([['tenses', '⏱️ زمان‌ها ('+TENSES.length+')'], ['topics', '🧩 مباحث ('+TOPICS.length+')'], ['ref', '📋 برگهٔ تقلب']], gramTab, 'gt') + '<div class="pane">' + B[gramTab] + '</div>';
};
/* ---- quiz: one question at a time ---- */
renderQuiz = function(){
  var n = QUIZ.length, done = Object.keys(quizAns).length;
  if(done === n){
    var sc = 0; QUIZ.forEach(function(q, i){ if(quizAns[i] === q.a) sc++; });
    var p = Math.round(sc / n * 100);
    return '<div class="daily-card qsum"><div class="big">'+(p >= 80 ? '🏆' : p >= 50 ? '👏' : '💪')+'</div><div class="daily-title">'+sc+' از '+n+' ('+p+'%)</div><p class="daily-usage">'+(p >= 80 ? 'عالی بود!' : p >= 50 ? 'خوب است؛ اشتباه‌ها در بانک خطا ثبت شد.' : 'اشتباه‌ها در بانک خطا ثبت شد؛ دوباره تمرین کن.')+'</p><button class="daily-btn" data-qreset>شروع دوباره</button></div>';
  }
  var i = Math.min(qi, n - 1), q = QUIZ[i], a = quizAns[i];
  var h = '<div class="qprog"><i style="width:'+Math.round(done / n * 100)+'%"></i></div><div class="qhead"><span>سؤال '+(i + 1)+' از '+n+'</span><span>'+done+' پاسخ</span></div><div class="daily-card qcard2"><p class="qq">'+esc(q.q)+'</p>';
  q.o.forEach(function(o, j){ var c = ''; if(a !== undefined){ if(j === q.a) c = ' ok'; else if(j === a) c = ' bad'; } h += '<button class="opt'+c+'" data-q="'+i+'" data-qo="'+j+'">'+esc(o)+'</button>'; });
  if(a !== undefined) h += '<div class="expl">'+(a === q.a ? '✅ ' : '❌ ')+q.e+'</div>';
  h += '<div class="qnav">'+(i > 0 ? '<button class="mini" data-qn="prev">‹ قبلی</button>' : '<span></span>')+(a !== undefined ? '<button class="daily-btn" style="width:auto;margin:0;padding:10px 22px" data-qn="next">سؤال بعدی ›</button>' : '<button class="mini" data-qn="skip">رد کردن ›</button>')+'</div></div>';
  return h;
};
document.getElementById('app').addEventListener('click', function(e){
  var t = e.target.closest('[data-pt],[data-gt],[data-qn],[data-qreset]'); if(!t) return;
  if(t.hasAttribute('data-pt')) profTab = t.getAttribute('data-pt');
  else if(t.hasAttribute('data-gt')) gramTab = t.getAttribute('data-gt');
  else if(t.hasAttribute('data-qreset')) qi = 0;
  else { var m = t.getAttribute('data-qn'); qi = Math.max(0, Math.min(QUIZ.length - 1, qi + (m === 'prev' ? -1 : 1))); }
  render(); if(!t.hasAttribute('data-qreset')) window.scrollTo({top: 0, behavior: reduceMotion() ? 'auto' : 'smooth'});
});
