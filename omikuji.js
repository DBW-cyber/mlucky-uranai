
/* ============================================================
   MLucky 強運占い「今日のおみくじ」
   仕様書: omikuji-spec-2026-12-04.md（第3章データ・第4章プール・
   第5章組み合わせ解釈・第6章フロー/1日1回）の実装。
   星座側データ（★・順位・ラッキーカラー/アイテム）は既存エンジン
   rankingFor(todayStr) の当日データを再利用する（新規計算なし）。
   ============================================================ */
(function () {
'use strict';

var OM_ITEMS = ['願望', '恋愛', '仕事', '金運', '健康'];
var OM_PRIO = [0, 2, 3, 1, 4]; /* 注目/支え判定の優先順位: 願望→仕事→金運→恋愛→健康 */
var OM_TIER = { '◎': 0, '○': 1, '△': 2 };
var OM_SLIPS = [{"n": 1, "rank": "大吉", "poem": "雲晴れて、遠くの山がくっきりと見える", "items": ["◎", "◎", "◎", "◎", "○"]}, {"n": 2, "rank": "吉", "poem": "追い風に、帆が静かにふくらむ", "items": ["○", "◎", "○", "◎", "○"]}, {"n": 3, "rank": "中吉", "poem": "朝の光、まず足元を照らす", "items": ["○", "○", "◎", "○", "○"]}, {"n": 4, "rank": "凶", "poem": "霧の道、急がず足元を確かめる", "items": ["△", "○", "△", "○", "△"]}, {"n": 5, "rank": "小吉", "poem": "小さな芽、土の中で力をためる", "items": ["○", "○", "○", "△", "◎"]}, {"n": 6, "rank": "大吉", "poem": "満ちた月、静かな水面に映る", "items": ["◎", "○", "◎", "◎", "◎"]}, {"n": 7, "rank": "末吉", "poem": "夕立のあと、空気が澄んでいく", "items": ["○", "○", "△", "○", "◎"]}, {"n": 8, "rank": "吉", "poem": "種をまく手に、土の温もり", "items": ["◎", "○", "○", "○", "◎"]}, {"n": 9, "rank": "中吉", "poem": "川の流れ、石をよけて進む", "items": ["○", "◎", "○", "○", "○"]}, {"n": 10, "rank": "大凶", "poem": "嵐の夜は、灯りを守って静かに待つ", "items": ["△", "△", "○", "△", "△"]}, {"n": 11, "rank": "吉", "poem": "誰かの言葉が、背中をそっと押す", "items": ["◎", "◎", "○", "○", "○"]}, {"n": 12, "rank": "小吉", "poem": "一杯のお茶で、心がほどける", "items": ["○", "○", "○", "○", "◎"]}, {"n": 13, "rank": "大吉", "poem": "扉はすでに、半分開いている", "items": ["◎", "◎", "◎", "○", "○"]}, {"n": 14, "rank": "末吉", "poem": "遠回りの道に、思いがけない花", "items": ["○", "○", "○", "◎", "△"]}, {"n": 15, "rank": "中吉", "poem": "編みかけの糸、もう少しで形になる", "items": ["○", "○", "◎", "○", "○"]}, {"n": 16, "rank": "吉", "poem": "朝露の光る野を、軽い足どりで", "items": ["◎", "○", "○", "◎", "○"]}, {"n": 17, "rank": "凶", "poem": "結び目をほどくには、静かな時間", "items": ["△", "○", "○", "△", "○"]}, {"n": 18, "rank": "大吉", "poem": "星の巡りが、あなたの側に寄る", "items": ["◎", "◎", "○", "◎", "◎"]}, {"n": 19, "rank": "小吉", "poem": "読みかけの本の、次の一ページ", "items": ["○", "△", "◎", "○", "○"]}, {"n": 20, "rank": "中吉", "poem": "風向きが、昼から少し変わる", "items": ["○", "○", "○", "◎", "○"]}, {"n": 21, "rank": "吉", "poem": "手放したものが、軽さを連れてくる", "items": ["◎", "○", "◎", "○", "△"]}, {"n": 22, "rank": "末吉", "poem": "夕方の空に、明日の晴れを見る", "items": ["○", "○", "○", "○", "◎"]}, {"n": 23, "rank": "大吉", "poem": "泉の水、絶えず湧いて澄んでいる", "items": ["◎", "◎", "◎", "◎", "◎"]}, {"n": 24, "rank": "中吉", "poem": "一歩引いて、全体が見えてくる", "items": ["△", "○", "◎", "○", "○"]}, {"n": 25, "rank": "吉", "poem": "懐かしい声が、良い知らせを運ぶ", "items": ["○", "◎", "○", "◎", "○"]}, {"n": 26, "rank": "小吉", "poem": "小さな約束を守る日、信頼が育つ", "items": ["◎", "○", "○", "○", "○"]}, {"n": 27, "rank": "凶", "poem": "重い荷物は、今日は置いていく", "items": ["△", "△", "△", "○", "△"]}, {"n": 28, "rank": "中吉", "poem": "磨いたレンズで、景色が変わる", "items": ["○", "○", "◎", "◎", "○"]}, {"n": 29, "rank": "吉", "poem": "実りの前の、静かな手入れ", "items": ["○", "○", "◎", "◎", "◎"]}, {"n": 30, "rank": "末吉", "poem": "遅れて届く便りに、温もりがある", "items": ["○", "◎", "○", "○", "△"]}, {"n": 31, "rank": "大吉", "poem": "朝日が昇る方へ、顔を向ける", "items": ["◎", "◎", "○", "◎", "○"]}, {"n": 32, "rank": "小吉", "poem": "ポケットの中の、小さな幸運", "items": ["○", "○", "○", "◎", "○"]}, {"n": 33, "rank": "中吉", "poem": "話を聞く耳が、道を開く", "items": ["◎", "◎", "○", "○", "○"]}, {"n": 34, "rank": "大凶", "poem": "冬の土の下で、根は伸びている", "items": ["△", "○", "△", "△", "○"]}, {"n": 35, "rank": "吉", "poem": "積み重ねた日々が、形を帯びる", "items": ["◎", "○", "◎", "○", "○"]}, {"n": 36, "rank": "末吉", "poem": "半分まで来た道、焦らず確かに", "items": ["○", "○", "○", "○", "○"]}, {"n": 37, "rank": "中吉", "poem": "新しい風が、カーテンを揺らす", "items": ["○", "◎", "◎", "○", "○"]}, {"n": 38, "rank": "凶", "poem": "鍵のかかった箱は、今日は開けない", "items": ["△", "○", "△", "△", "○"]}, {"n": 39, "rank": "吉", "poem": "笑顔の挨拶が、運を呼び込む", "items": ["◎", "◎", "○", "○", "◎"]}, {"n": 40, "rank": "小吉", "poem": "雨上がりの虹は、短くても確か", "items": ["○", "○", "○", "◎", "◎"]}, {"n": 41, "rank": "大吉", "poem": "大きな実を結ぶ、静かな力", "items": ["◎", "◎", "◎", "◎", "○"]}, {"n": 42, "rank": "中吉", "poem": "地図を広げて、寄り道を楽しむ", "items": ["○", "○", "○", "○", "◎"]}, {"n": 43, "rank": "末吉", "poem": "古い手紙を読み返す、温かな日", "items": ["○", "◎", "○", "○", "○"]}, {"n": 44, "rank": "吉", "poem": "澄んだ水に、月が映るように", "items": ["◎", "○", "○", "◎", "◎"]}, {"n": 45, "rank": "小吉", "poem": "一粒の種が、明日の森になる", "items": ["◎", "○", "○", "○", "○"]}, {"n": 46, "rank": "凶", "poem": "波の高い日は、岸で様子を見る", "items": ["△", "○", "○", "△", "△"]}, {"n": 47, "rank": "中吉", "poem": "丁寧な言葉が、扉を開ける", "items": ["◎", "◎", "○", "○", "○"]}, {"n": 48, "rank": "大吉", "poem": "夜明け前の空が、いちばん澄む", "items": ["◎", "○", "◎", "◎", "○"]}, {"n": 49, "rank": "末吉", "poem": "欠けた月も、満ちる途中", "items": ["○", "○", "△", "○", "◎"]}, {"n": 50, "rank": "大凶", "poem": "雪の下で、春の支度が進む", "items": ["△", "△", "○", "○", "△"]}];
var OM_POOL = {"願望": {"◎": ["願いは追い風の中。今日の一歩が形につながります", "思い描いた景色に、少し近づく日です", "焦らずとも、流れはこちらへ向かっています"], "○": ["願いは静かに育ち中。今日は土台を整える日", "急がなければ、道は自然と開けます", "小さな進展を、大切に拾っていく日です"], "△": ["願いは少し足踏み。今日は無理に進めない方が無難です", "一度立ち止まって、順番を見直すと楽になります", "焦りは禁物。タイミングはまだ先にあります"]}, "恋愛": {"◎": ["言葉にしなくても、温もりは伝わっています", "笑顔の挨拶が、距離を縮める日です", "素直な一言が、良い流れを呼びます"], "○": ["穏やかな距離感が、心地よい日です", "聞き役に回ると、信頼が深まります", "懐かしい人を思い出す、静かな日です"], "△": ["言葉は丁寧に。誤解は小さなうちにほどけます", "急いで答えを求めない方が良い日です", "相手のペースを尊重すると、うまくいきます"]}, "仕事": {"◎": ["積み重ねが認められる日。自信を持ってどうぞ", "段取りの良さが、周りを助けます", "新しい提案が、通りやすい流れです"], "○": ["丁寧な確認が、ミスを防ぐ日です", "いつもの手順を守ると、滞りません", "話を聞く姿勢が、評価につながります"], "△": ["抱え込まず、早めに相談を", "予定の詰め込みは控えめに", "数字と締切は、二度見が安心です"]}, "金運": {"◎": ["思いがけない小さな得がありそうです", "必要なものへの出費は、惜しまなくて大丈夫", "お金の流れが、少し軽くなる日です"], "○": ["収支は穏やか。現状維持で問題ありません", "財布の紐は、いつも通りで", "小さな節約が、気持ちを軽くします"], "△": ["衝動買いは、今日はお休みを", "大きな判断は、明日に回すのが無難です", "貸し借りの話は、丁寧に線引きを"]}, "健康": {"◎": ["体が軽い日。少し歩くと、さらに整います", "深呼吸が、良いリズムを作ります", "温かい飲み物が、体に合う日です"], "○": ["いつものペースが、いちばんの養生です", "目の休憩を、こまめにどうぞ", "早めに休むと、明日が楽になります"], "△": ["冷えと疲れをためない工夫を", "無理な予定は、ひとつ減らして", "睡眠を優先すると、回復が早まります"]}};

/* 項目短文: 項目×段階のプールから「番号」で決まる1文（(番号-1) mod 3 → ①②③） */
function omItemText(slip, itemIdx) {
  return OM_POOL[OM_ITEMS[itemIdx]][slip.items[itemIdx]][(slip.n - 1) % 3];
}

/* 注目項目（仕様5.3）: △があれば優先順位最高の△、無ければ優先順位最高の◎、全て○なら願望 */
function omFocus(slip) {
  var i, k;
  for (k = 0; k < OM_PRIO.length; k++) { i = OM_PRIO[k]; if (slip.items[i] === '△') return i; }
  for (k = 0; k < OM_PRIO.length; k++) { i = OM_PRIO[k]; if (slip.items[i] === '◎') return i; }
  return 0;
}

/* 支え項目（仕様5.3）: 最も段階の良い項目。注目と重なれば次点。全て○の場合は願望 */
function omSupport(slip, focusIdx) {
  var allMid = true, i;
  for (i = 0; i < 5; i++) if (slip.items[i] !== '○') allMid = false;
  if (allMid) return 0;
  var order = [0, 1, 2, 3, 4].sort(function (a, b) {
    var d = OM_TIER[slip.items[a]] - OM_TIER[slip.items[b]];
    if (d !== 0) return d;
    return OM_PRIO.indexOf(a) - OM_PRIO.indexOf(b);
  });
  for (i = 0; i < order.length; i++) if (order[i] !== focusIdx) return order[i];
  return focusIdx;
}

function omGroup(rank) {
  if (rank === '大吉' || rank === '吉') return '好';
  if (rank === '凶' || rank === '大凶') return '注意';
  return '平';
}
function omStrength(stars) { return stars >= 4 ? '強' : (stars === 3 ? '中' : '弱'); }

function omToday() {
  try { if (typeof todayStr === 'string' && todayStr) return todayStr; } catch (e) {}
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function omSignName(i) {
  try { if (typeof signName === 'function') return signName(i); } catch (e) {}
  return SIGNS[i].name;
}
function omDay(signIdx) {
  try {
    var arr = rankingFor(omToday());
    for (var k = 0; k < arr.length; k++) if (arr[k].idx === signIdx) return arr[k];
  } catch (e) {}
  return null;
}

/* 組み合わせ解釈テンプレート（仕様5.4・9パターン） */
var OM_TPL = {
  '強|好': { head: '追い風に乗る日', body: function (c) {
    return '今日の' + c.S + 'は' + c.R + '位と、流れの良い一日。引いたおみくじもそれを後押ししています。とくに' + c.F + 'が伸びどころ——' + c.FT + '。ラッキーアイテムの' + c.I + 'を身近に置くと、追い風が続きそうです。'; } },
  '強|平': { head: '穏やかな追い風の日', body: function (c) {
    return c.S + 'の流れは安定しています。おみくじは静かに背中を押す内容でした。' + c.F + 'を意識すると、一日が整います。'; } },
  '強|注意': { head: '良い流れに、一つだけ気をつけたいこと', body: function (c) {
    return '全体の流れは良いですが、おみくじは一点だけ助言を置いていきました。' + c.F + 'について——' + c.FT + '。そこだけ丁寧にすれば、残りは流れに任せて大丈夫です。'; } },
  '中|好': { head: 'おみくじが背中を押す日', body: function (c) {
    return '今日の' + c.S + 'は穏やかな一日。そこへ良いおみくじが届きました。' + c.F + 'が今日の伸びどころです。' + c.FT + '。小さな挑戦に向く日です。'; } },
  '中|平': { head: '静かに整える日', body: function (c) {
    return c.S + 'も、おみくじも、穏やかな内容でした。今日は土台を整える日。' + c.F + 'を丁寧に扱うと、明日につながります。'; } },
  '中|注意': { head: '助言を一つ、持ち帰る日', body: function (c) {
    return '全体は穏やかな一日ですが、おみくじが一つ助言をくれました。' + c.F + 'について——' + c.FT + '。それ以外は、いつも通りで問題ありません。'; } },
  '弱|好': { head: 'おみくじが突破口を示す日', body: function (c) {
    return '今日の' + c.S + 'は星の巡りが静かめ。でも、おみくじは良い知らせでした。' + c.F + 'に光があります。' + c.FT + '。そこから一日を開いていきましょう。'; } },
  '弱|平': { head: '力をためる日', body: function (c) {
    return c.S + 'は力をためる日、おみくじも静かな内容でした。無理に動かず、' + c.F + 'を小さく整える日。' + c.FT + '。ラッキーカラーの' + c.C + 'を目に入る場所に置くと、気持ちが落ち着きます。'; } },
  '弱|注意': { head: '静かに過ごす日', body: function (c) {
    return '今日の' + c.S + 'は、星もおみくじも「静かに」と告げています。' + c.F + 'は無理をしないで。' + c.FT + '。ただ、支えもあります——' + c.U + 'は穏やかです。' + c.UT + '。今日は休むことが、いちばんの開運行動です。'; } }
};

function omInterpret(signIdx, slip) {
  var day = omDay(signIdx);
  var stars = day ? day.overall : 3;
  var f = omFocus(slip), u = omSupport(slip, f);
  var ctx = {
    S: omSignName(signIdx),
    R: day ? day.rank : '-',
    stars: stars,
    F: OM_ITEMS[f], FT: omItemText(slip, f),
    U: OM_ITEMS[u], UT: omItemText(slip, u),
    C: day ? day.color[0] : '', CH: day ? day.color[1] : '#e0bc5c',
    I: day ? day.item : ''
  };
  var tpl = OM_TPL[omStrength(stars) + '|' + omGroup(slip.rank)];
  return { head: tpl.head, body: tpl.body(ctx), focus: f, support: u, day: day, ctx: ctx };
}

/* テスト/検証用エクスポート */
var OM_API = { SLIPS: OM_SLIPS, POOL: OM_POOL, ITEMS: OM_ITEMS,
  itemText: omItemText, focus: omFocus, support: omSupport,
  group: omGroup, strength: omStrength, interpret: omInterpret, today: omToday };
if (typeof window !== 'undefined') window.OMIKUJI = OM_API;
if (typeof module !== 'undefined' && module.exports) module.exports = OM_API;

/* ---------------- UI ---------------- */
var OM_KEY = 'mlucky_omikuji';
var SIGN_KEY = 'mlucky_uranai_sign';
var omSign = null, omDrawing = false, omDrawnToday = false;
var el = {};

function omLoad(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
function omSave(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }

var OM_AFL = 'https://hb.afl.rakuten.co.jp/ichiba/5a5aee84.b4194235.5a5aee8d.1fbcaae5/';
var OM_SEARCH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true" style="width:1em;height:1em;vertical-align:-0.12em"><circle cx="10.5" cy="10.5" r="6.5"/><line x1="15.5" y1="15.5" x2="21" y2="21"/></svg>';
function omRakutenLink(kw) {
  var t = encodeURIComponent('https://search.rakuten.co.jp/search/mall/' + kw + '/');
  return OM_AFL + '?pc=' + t + '&m=' + t;
}

function omMarkClass(m) { return m === '◎' ? 'g' : (m === '○' ? 'n' : 'b'); }
function omStarStr(n) { var s = ''; for (var i = 1; i <= 5; i++) s += (i <= n ? '★' : '☆'); return s; }

function omShowResult(rec) {
  var slip = OM_SLIPS[rec.num - 1];
  var it = omInterpret(rec.sign, slip);
  var day = it.day;
  var html = '<div class="om-card">' +
    '<div class="om-signline">' + SIGNS[rec.sign].sym + ' ' + omSignName(rec.sign) +
      (day ? ' ｜ 今日は第' + day.rank + '位 ' + omStarStr(day.overall) : '') + '</div>' +
    '<div class="om-num">第' + slip.n + '番</div>' +
    '<div class="om-rank">' + slip.rank + '</div>' +
    '<div class="om-poem">' + slip.poem + '</div>' +
    '<div class="om-items">';
  for (var i = 0; i < 5; i++) {
    html += '<div class="om-item"><span class="om-iname">' + OM_ITEMS[i] + '</span>' +
      '<span class="om-mark ' + omMarkClass(slip.items[i]) + '">' + slip.items[i] + '</span>' +
      '<span class="om-itext">' + omItemText(slip, i) + '</span></div>';
  }
  html += '</div>' +
    '<div class="om-interp"><div class="om-ihead">' + it.head + '</div><p>' + it.body + '</p></div>';
  if (day) {
    html += '<div class="om-lucky"><span class="dot" style="background:' + day.color[1] + '"></span>ラッキーカラー：<a class="itemlink" href="' + omRakutenLink(day.color[0] + ' 幸運') + '" target="_blank" rel="noopener sponsored">' + day.color[0] + ' ' + OM_SEARCH_ICON + '</a></div>' +
      '<div class="om-lucky"><span class="dot" style="background:#e0bc5c"></span>ラッキーアイテム：<a class="itemlink" href="' + omRakutenLink(day.item + ' ' + day.color[0]) + '" target="_blank" rel="noopener sponsored">' + day.item + ' ' + OM_SEARCH_ICON + '</a></div>' +
      '<div class="om-adnote">広告：楽天アフィリエイトのリンクです。楽天市場の検索結果へ移動します。</div>';
  }
  html += '</div>' +
    '<p class="om-done">今日のおみくじはこれでした。明日0時に、新しいおみくじが引けます。</p>';
  el.result.innerHTML = html;
}

/* 星座は上の「今日のあなたの運勢」ピッカーの選択に追随する（おみくじ側に選択UIは置かない）。
   今日すでに引いている場合は、その時の星座に固定する。 */
function omCurrentSign() {
  if (omDrawnToday) return omSign;
  try {
    if (typeof mySign !== 'undefined' && mySign !== null && mySign >= 0 && mySign <= 11) return mySign;
  } catch (e) {}
  var sv = omLoad(SIGN_KEY);
  if (sv !== null && sv !== '') { var p = parseInt(sv, 10); if (!isNaN(p) && p >= 0 && p <= 11) return p; }
  return null;
}

function omRenderFollow() {
  if (!el.follow) return;
  if (omDrawnToday) { el.follow.textContent = ''; return; }
  var s = omCurrentSign();
  if (s === null) {
    el.follow.textContent = 'まず上の「今日のあなたの運勢」で、あなたの星座を選んでください';
  } else {
    el.follow.textContent = SIGNS[s].sym + ' ' + omSignName(s) + ' のおみくじを引きます';
  }
}

/* 上のピッカーで星座が変わったら呼ばれる（index.html 側から） */
if (typeof window !== 'undefined') window.OMIKUJI_FOLLOW = function () { omRenderFollow(); };

function omDraw() {
  if (omDrawing) return;
  omSign = omCurrentSign();
  if (omSign === null || omSign === undefined) {
    el.hint.textContent = '上の「今日のあなたの運勢」で星座を選んでください。';
    return;
  }
  omDrawing = true;
  el.btn.disabled = true;
  el.hint.textContent = '';
  el.tube.classList.add('shaking');
  setTimeout(function () {
    el.tube.classList.remove('shaking');
    var n = 1 + Math.floor(Math.random() * 50);
    var rec = { date: omToday(), sign: omSign, num: n };
    omSave(OM_KEY, JSON.stringify(rec));
    el.stick.textContent = '第' + n + '番';
    el.stick.classList.add('out');
    setTimeout(function () {
      el.btn.style.display = 'none';
      omShowResult(rec);
      omDrawnToday = true;
      omRenderFollow();
      omDrawing = false;
    }, 650);
  }, 1250);
}

function omInit() {
  el.follow = document.getElementById('omFollow');
  el.tube = document.getElementById('omTube');
  if (!el.tube) return;
  el.stick = document.getElementById('omStick');
  el.btn = document.getElementById('omDrawBtn');
  el.hint = document.getElementById('omHint');
  el.result = document.getElementById('omResult');

  /* 今日の抽選記録 */
  var rec = null;
  try { var raw = omLoad(OM_KEY); if (raw) rec = JSON.parse(raw); } catch (e) { rec = null; }
  var recToday = rec && rec.date === omToday() &&
    typeof rec.num === 'number' && rec.num >= 1 && rec.num <= 50 &&
    typeof rec.sign === 'number' && rec.sign >= 0 && rec.sign <= 11;

  if (recToday) {
    omDrawnToday = true;
    omSign = rec.sign;
    el.stick.textContent = '第' + rec.num + '番';
    el.stick.classList.add('out');
    el.btn.style.display = 'none';
    omShowResult(rec);
  } else {
    omSign = omCurrentSign();
  }
  omRenderFollow();

  el.btn.addEventListener('click', omDraw);
}

if (typeof document !== 'undefined' && document.getElementById) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', omInit);
  else omInit();
}
})();
