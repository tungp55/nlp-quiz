// App ôn tập NLP. Dữ liệu: BANK, NOTES (index.html), LESSONS (lessons.js).
const $ = id => document.getElementById(id);
const LKEYS = LESSONS.map(x => x[0]), LNAME = Object.fromEntries(LESSONS);
const DB = [...BANK.filter(q => q.src === 'S'), ...BANK.filter(q => q.src === 'X')];
const BYID = new Map(DB.map(q => [q.id, q]));
const stage = $('stage');

// ---------- lưu trữ ----------
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v } catch (e) { return d } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} },
};
const idSet = k => { const v = store.get(k, []); return new Set(Array.isArray(v) ? v.filter(id => BYID.has(id)) : []) };
const wrongSet = idSet('nlp_wrong2'), known = idSet('nlp_known2');
const seen = idSet('nlp_seen'); // theo thứ tự làm, câu làm lâu nhất đứng đầu
const saveWrong = () => { store.set('nlp_wrong2', [...wrongSet]); drawBadge() };
const saveKnown = () => store.set('nlp_known2', [...known]);

const MODES = ['quiz', 'flash', 'wrong', 'list', 'notes'], SIZES = [10, 20, 40, 0]; // 0 = hết
const P = (() => {
  let p = store.get('nlp_prefs', {}); if (!p || typeof p !== 'object') p = {};
  const pick = (v, ok, d) => ok.includes(v) ? v : d;
  return {
    l: Array.isArray(p.l) ? LKEYS.filter(k => p.l.includes(k)) : [], // rỗng = tất cả bài
    src: pick(p.src, ['all', 'S', 'X'], 'S'), lv: pick(p.lv, ['all', 'E', 'H'], 'all'),
    n: pick(p.n, SIZES, 20), shuf: p.shuf !== false,
    mode: pick(p.mode, MODES, 'quiz'), note: pick(p.note, LKEYS, LKEYS[0]), hint: p.hint === true,
  };
})();
const savePrefs = () => store.set('nlp_prefs', P);
const filterOf = () => ({ l: [...P.l], src: P.src, lv: P.lv, n: P.n, shuf: P.shuf });
const filterKey = () => JSON.stringify(filterOf());

// ---------- hiển thị chữ, code, công thức ----------
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Cú pháp trong q, a, w, e: ```\nkhối code\n```, `code`, $$công thức riêng dòng$$, $công thức$, \n xuống dòng.
// Dấu $ mở/đóng không kề khoảng trắng, nên "5 $ và 10 $" vẫn là chữ thường.
const SYNTAX = /```[ \t]*\n([\s\S]*?)\n?[ \t]*```|`([^`\n]+)`|\$\$([\s\S]+?)\$\$|\$(?!\s)([^$\n]*[^$\s])\$/g;
function tex(src, raw, displayMode) {
  try { return katex.renderToString(src, { displayMode, throwOnError: false, strict: false }) } catch (e) { return esc(raw) }
}
// Code ngắn không ngắt giữa chừng; code dài ưu tiên ngắt sau dấu . ( , _ =
const code = c => c.length <= 18 ? `<code class="nb">${esc(c)}</code>` : `<code>${c.split(/(?<=[.(,_=])(?=\S)/).map(esc).join('<wbr>')}</code>`;
// Hai công thức nối bằng \qquad: tách ra để cạnh nhau khi rộng, xếp dọc khi hẹp. null nếu không tách được.
function splitEq(t) {
  const parts = t.split('\\qquad'), n = (x, r) => (x.match(r) || []).length;
  const whole = x => x.trim() && n(x, /\{/g) === n(x, /\}/g) && n(x, /\\begin\b/g) === n(x, /\\end\b/g) && n(x, /\\left\b/g) === n(x, /\\right\b/g);
  return parts.length > 1 && parts.every(whole) ? parts.map(x => x.trim()) : null;
}
// isQ: đề nhiều dòng thì chỉ in đậm dòng hỏi, không in đậm dữ kiện và code.
function rich(s, isQ) {
  s = String(s);
  if (!/[`$\n]/.test(s)) return esc(s);
  const blocks = [], block = h => `\n\u0001${blocks.push(h) - 1}\n`;
  let out = '', at = 0;
  for (const m of s.matchAll(SYNTAX)) {
    out += esc(s.slice(at, m.index)); at = m.index + m[0].length;
    if (m[1] !== undefined) out += block(`<pre><code>${esc(m[1])}</code></pre>`);
    else if (m[2] !== undefined) out += code(m[2]);
    else if (m[3] !== undefined) { const eq = splitEq(m[3]); out += block(eq ? `<div class="eqs">${eq.map(x => tex(x, x, true)).join('')}</div>` : tex(m[3].trim(), m[0], true)) }
    else out += tex(m[4], m[0], false).replace(/\n/g, ' ');
  }
  out += esc(s.slice(at));
  const lines = out.replace(/\s*\n(\u0001\d+)\n\s*/g, '\n$1\n').trim().split('\n');
  const isB = l => l[0] === '\u0001';
  if (isQ && lines.length > 1) {
    const ask = lines.map(l => !isB(l) && /\?\s*$/.test(l)), some = ask.includes(true);
    lines.forEach((l, i) => { if (some ? ask[i] : i === 0 && !isB(l)) lines[i] = `<b>${l}</b>` });
  }
  return lines.map((l, i) => isB(l) ? blocks[+l.slice(1)] : l + (i + 1 < lines.length && !isB(lines[i + 1]) ? '<br>' : '')).join('');
}
const question = (q, id) => `<div class="q ${/\n|```|\$\$/.test(q.q) ? 'multi' : ''}" role="heading" aria-level="2" ${id ? `id="${id}" tabindex="-1"` : ''}>${rich(q.q, true)}</div>`;
// Chữ để tìm kiếm: bỏ dấu cú pháp và lệnh LaTeX.
const plain = s => s.replace(SYNTAX, (m, b, c, d, i) => b !== undefined ? ` ${b} ` : c !== undefined ? c
  : (d !== undefined ? d : i).replace(/\\(operatorname|text|math[a-z]+|[dt]?frac|left|right|[bB]igg?[lr]?)\b\*?/g, ' ').replace(/\{,\}/g, ',').replace(/\\[,;:! ]/g, ' ').replace(/[{}\\]/g, '')).replace(/\s+/g, ' ');

// ---------- tiện ích ----------
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const pool = () => DB.filter(q => (!P.l.length || P.l.includes(q.l)) && (P.lv === 'all' || q.lv === P.lv) && (P.src === 'all' || q.src === P.src));
const icon = d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { ok: icon('M4 10.5l4 4 8-9'), bad: icon('M5 5l10 10M15 5L5 15'), prev: icon('M12.5 4l-6 6 6 6'), next: icon('M7.5 4l6 6-6 6') };
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const glide = () => calm.matches ? 'auto' : 'smooth';
const tags = q => `<div class="tags"><span>Bài ${q.l}</span><span class="${q.lv === 'H' ? 'hard' : ''}">${q.lv === 'H' ? 'Khó' : 'Dễ'}</span>${q.src === 'X' ? '<span class="ext">Mở rộng</span>' : ''}</div>`;
const lessonTxt = () => !P.l.length ? 'Tất cả bài' : P.l.length <= 3 ? `Bài ${P.l.join(', ')}` : `${P.l.length} bài`;

let toastT;
function toast(msg, act, fn) {
  const t = $('toast'); clearTimeout(toastT);
  t.innerHTML = `<span>${esc(msg)}</span><button type="button">${esc(act)}</button>`;
  t.classList.add('on');
  t.querySelector('button').onclick = () => { hideToast(); fn() };
  toastT = setTimeout(hideToast, 8000);
}
function hideToast() { clearTimeout(toastT); $('toast').classList.remove('on'); $('toast').innerHTML = '' }

// Thay nội dung vùng chính. Thanh nút (bar) luôn dính đáy màn hình, trong tầm ngón cái.
function show(body, bar) {
  stage.innerHTML = `<div class="body">${body}</div>${bar ? `<div class="bar">${bar}</div>` : ''}`;
  fit();
}
const toTop = () => window.scrollTo(0, 0);

// ---------- khối rộng: công thức, bảng, code ----------
// Rộng hơn khung thì thu nhỏ nhẹ (chỉ công thức) nếu đủ vừa, còn lại cuộn ngang trong khung riêng.
function wrapWide() {
  stage.querySelectorAll('.katex-display,table,pre').forEach(el => {
    if (el.parentNode.classList.contains('scrollx')) return;
    const w = document.createElement('div'); w.className = 'wide-wrap' + (el.tagName === 'PRE' ? ' code' : '');
    w.innerHTML = '<div class="scrollx"></div><div class="more" aria-hidden="true">Kéo ngang để xem hết</div>';
    el.replaceWith(w); w.firstChild.append(el);
    w.firstChild.addEventListener('scroll', () => edges(w.firstChild), { passive: true });
  });
}
function edges(s) {
  const max = s.scrollWidth - s.clientWidth;
  s.classList.toggle('cutL', s.scrollLeft > 2); s.classList.toggle('cutR', s.scrollLeft < max - 2);
}
function fit() {
  wrapWide();
  stage.querySelectorAll('.scrollx').forEach(s => {
    if (!s.clientWidth) return; // đang ẩn trong <details>
    const math = s.querySelector('.katex-display');
    if (math) {
      const row = s.closest('.eqs'), w = s.parentNode; // trong .eqs khung co theo công thức nên phải so với cả hàng
      math.style.fontSize = ''; w.style.minWidth = '';
      const need = s.scrollWidth, r = (row || s).clientWidth / need;
      if (r < 1) math.style.fontSize = `${r > .8 ? r * .975 : .9}em`;
      if (row) w.style.minWidth = r > .8 ? `${Math.min(need, row.clientWidth)}px` : '100%';
    }
    const over = s.scrollWidth > s.clientWidth + 1;
    s.parentNode.classList.toggle('over', over);
    if (over && !s.closest('button,summary')) {
      s.tabIndex = 0; s.setAttribute('role', 'group');
      s.setAttribute('aria-label', `${math ? 'Công thức' : s.querySelector('pre') ? 'Đoạn code' : 'Bảng'}, cuộn ngang được`);
    } else ['tabindex', 'role', 'aria-label'].forEach(a => s.removeAttribute(a));
    edges(s);
  });
  // Trong dòng: KaTeX tự xuống dòng giữa các phép toán. Gần vừa một dòng thì thu nhỏ, có đoạn không ngắt được thì cuộn riêng.
  stage.querySelectorAll('.katex').forEach(k => {
    if (k.closest('.katex-display')) return;
    const bases = [...k.querySelectorAll('.katex-html>.base')], 
      host = k.parentElement.tagName === 'SPAN' && !k.parentElement.className ? k.parentElement : k, nx = host.nextSibling, pv = host.previousSibling; // auto-render bọc thêm một <span>
    // Dấu câu ngay sau công thức phải đi cùng công thức, không rớt xuống đầu dòng sau.
    const mark = nx && nx.nodeType === 3 && nx.data.match(/^[,.;:)?!]+/);
    if (mark && bases.length) { const p = document.createElement('span'); p.className = 'punct'; p.textContent = mark[0]; bases[bases.length - 1].append(p); nx.data = nx.data.slice(mark[0].length) }
    k.classList.remove('long', 'cutL', 'cutR'); k.style.fontSize = '';
    const box = k.closest('li,p,td,.q,.txt,.ans,.e') || k.parentElement, W = box.clientWidth;
    if (!W) return;
    const ws = bases.map(b => b.offsetWidth), all = ws.reduce((x, y) => x + y, 0), max = Math.max(0, ...ws);
    const need = !pv || pv.nodeName === 'BR' ? all : max; // công thức đứng đầu dòng thì cố giữ trên một dòng
    if (need <= W) return;
    if (W / need > .8) {
      const f = 1.14 * W / need * .98; k.style.fontSize = `${f}em`;
      const wide = Math.max(...bases.map(b => b.getBoundingClientRect().right)) - box.getBoundingClientRect().left; // làm tròn cỡ chữ có thể còn dư vài px
      if (wide > W) k.style.fontSize = `${f * W / wide * .99}em`;
    }
    else if (max > W) { k.classList.add('long'); edges(k); k.onscroll = () => edges(k) }
  });
}
let fitT; const refit = () => { clearTimeout(fitT); fitT = setTimeout(fit, 60) };
addEventListener('resize', refit);
if (document.fonts) { document.fonts.ready.then(refit); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', refit) }

// ---------- bộ lọc ----------
const seg = (name, key, items) => `<div class="field"><span class="lbl" id="lb-${key}">${name}</span><div class="seg" role="group" aria-labelledby="lb-${key}">${items.map(([v, t, n]) =>
  `<button type="button" data-set="${key}" data-v="${v}" aria-pressed="${String(P[key]) === String(v)}">${t}${n === undefined ? '' : ` <small>${n}</small>`}</button>`).join('')}</div></div>`;
function drawPanel() {
  const f0 = $('panel').contains(document.activeElement) ? document.activeElement.dataset : null;
  const fsel = f0 && (f0.set ? `[data-set="${f0.set}"][data-v="${f0.v}"]` : f0.l ? `[data-l="${f0.l}"]` : f0.act ? `[data-act="${f0.act}"]` : null);
  const lvOk = q => P.lv === 'all' || q.lv === P.lv, srcOk = q => P.src === 'all' || q.src === P.src;
  const bySrc = s => DB.filter(q => (!P.l.length || P.l.includes(q.l)) && lvOk(q) && (s === 'all' || q.src === s)).length;
  const p = pool(), round = P.mode === 'quiz' || P.mode === 'wrong';
  $('panel').innerHTML =
    seg('Nguồn câu hỏi', 'src', [['S', 'Slide', bySrc('S')], ['X', 'Mở rộng', bySrc('X')], ['all', 'Cả hai', bySrc('all')]]) +
    seg('Mức độ', 'lv', [['all', 'Tất cả'], ['E', 'Dễ'], ['H', 'Khó']]) +
    (round ? seg('Số câu mỗi lượt', 'n', SIZES.map(n => [n, n || 'Hết'])) : '') +
    (P.mode === 'list' ? '' : `<button type="button" class="switch" role="switch" data-act="shuf" aria-checked="${P.shuf}"><span>${P.mode === 'flash' ? 'Xáo trộn thẻ' : 'Xáo trộn câu'}</span><i></i></button>`) +
    `<div class="field"><span class="lbl" id="lb-l">Bài</span><div class="lessons" role="group" aria-labelledby="lb-l">
      <button type="button" data-l="all" aria-pressed="${!P.l.length}"><span>Tất cả bài</span></button>${LESSONS.map(([k, n]) =>
      `<button type="button" data-l="${k}" aria-pressed="${P.l.includes(k)}"><b>${k}</b><span>${esc(n)}</span><small>${DB.filter(q => q.l === k && srcOk(q) && lvOk(q)).length}</small></button>`).join('')}</div></div>` +
    `<p class="done">${P.mode === 'flash' ? `Đã thuộc ${p.filter(q => known.has(q.id)).length}/${p.length} thẻ` : `Đã làm ${p.filter(q => seen.has(q.id)).length}/${p.length} câu trong phạm vi này`}</p>` +
    (round ? '<button type="button" class="btn fresh" data-act="fresh">Bắt đầu lượt mới</button>' : '');
  if (fsel) { const f = $('panel').querySelector(fsel); f && f.focus({ preventScroll: true }) }
  $('scopeTxt').textContent = `${lessonTxt()}, ${{ S: 'theo slide', X: 'mở rộng', all: 'mọi nguồn' }[P.src]}${{ all: '', E: ', dễ', H: ', khó' }[P.lv]}`;
  const n = P.mode === 'wrong' ? p.filter(q => wrongSet.has(q.id)).length : p.length;
  $('sheetGo').textContent = !round ? `Xem ${p.length} ${P.mode === 'flash' ? 'thẻ' : 'câu'}` : n ? `Bắt đầu ${P.n ? Math.min(P.n, n) : n} câu` : 'Đóng';
  drawBadge();
}
$('panel').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.act === 'fresh') return start(P.mode, true);
  if (d.act === 'shuf') P.shuf = !P.shuf;
  else if (d.set) P[d.set] = d.set === 'n' ? +d.v : d.v;
  else if (d.l === 'all') P.l = [];
  // Đang "tất cả" mà bấm một bài thì chỉ lấy bài đó; bấm tiếp để thêm hoặc bớt.
  else P.l = LKEYS.filter(k => k === d.l ? !P.l.includes(k) : P.l.includes(k));
  if (P.l.length === LKEYS.length) P.l = [];
  savePrefs(); drawPanel();
  if (!sheet.open) enter();
};
function drawBadge() {
  const n = pool().filter(q => wrongSet.has(q.id)).length;
  $('wrongN').innerHTML = wrongSet.size ? `${n}<span class="vh"> câu trong bộ lọc</span>` : '';
}

// Màn hình hẹp: bộ lọc nằm trong hộp thoại. Màn hình rộng: cột bên.
const sheet = $('sheet'), wideMQ = matchMedia('(min-width:1000px)');
let sheetKey = null; // bộ lọc lúc mở hộp thoại
function placePanel() { if (wideMQ.matches && sheet.open) sheet.close(); $(wideMQ.matches ? 'panelHome' : 'sheetSlot').append($('panel')) }
$('scopeBtn').onclick = () => { sheetKey = filterKey(); hideToast(); drawPanel(); sheet.showModal(); $('sheetSlot').scrollTop = 0 };
$('sheetX').onclick = () => sheet.close();
$('sheetGo').onclick = () => { sheetKey = null; sheet.close(); P.mode === 'quiz' || P.mode === 'wrong' ? start(P.mode, true) : enter() };
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close() });
sheet.addEventListener('close', () => { if (sheetKey !== null && sheetKey !== filterKey()) enter(); sheetKey = null });
wideMQ.addEventListener('change', placePanel); placePanel();

// ---------- quiz ----------
// Mỗi lượt: list (câu), res (null | 1 đúng | 0 sai | -1 bỏ qua), i, perm (thứ tự phương án câu hiện tại), picked.
const rounds = { quiz: null, wrong: null };
let S = null;
const answered = r => r.res.filter(x => x === 0 || x === 1).length;
const scored = r => r.res.filter(x => x === 1).length;
const live = r => !!r && r.i < r.list.length;
function saveRounds() {
  const o = {};
  for (const m of ['quiz', 'wrong']) { const r = rounds[m]; if (live(r)) o[m] = { ids: r.list.map(q => q.id), res: r.res, i: r.i, perm: r.perm, picked: r.picked, f: r.f, label: r.label } }
  store.set('nlp_session', o);
}
(function loadRounds() {
  const o = store.get('nlp_session', {}) || {};
  for (const m of ['quiz', 'wrong']) {
    const r = o[m]; if (!r || !Array.isArray(r.ids) || !Array.isArray(r.res) || !r.f) continue;
    const cur = r.ids[r.i], keep = r.ids.map((id, k) => [BYID.get(id), r.res[k], k]).filter(x => x[0]); // câu đã bị gỡ thì bỏ qua
    const i = keep.findIndex(x => x[2] >= r.i); if (i < 0) continue;
    const same = keep[i][0].id === cur && Array.isArray(r.perm) && r.perm.slice().sort().join() === '0,1,2,3';
    rounds[m] = { list: keep.map(x => x[0]), res: keep.map(x => x[1] === undefined ? null : x[1]), i, perm: same ? r.perm : null, picked: same && r.picked >= 0 ? r.picked : null, f: r.f, label: r.label || '' };
  }
})();

function choose(m) {
  const p = pool(), n = P.n || Infinity;
  if (m === 'wrong') { const w = p.filter(q => wrongSet.has(q.id)); return (P.shuf ? shuffle(w) : w).slice(0, n) }
  if (n >= p.length) return P.shuf ? shuffle(p) : p;
  // Ưu tiên câu chưa làm, sau đó đến câu làm lâu nhất, để các lượt ngắn vẫn phủ hết ngân hàng.
  const inP = new Set(p), fresh = p.filter(q => !seen.has(q.id)), old = [...seen].map(id => BYID.get(id)).filter(q => inP.has(q));
  const take = [...(P.shuf ? shuffle(fresh) : fresh), ...old].slice(0, n);
  return P.shuf ? shuffle(take) : take;
}
function begin(m, list, label) {
  S = rounds[m] = { list, res: list.map(() => null), i: 0, perm: null, picked: null, f: filterOf(), label };
  saveRounds(); renderQ(); toTop();
}
function start(m, force) {
  const old = rounds[m];
  if (!force && old && JSON.stringify(old.f) === filterKey() && old.list.length && (m === 'quiz' || answered(old))) { S = old; renderQ(); return }
  begin(m, choose(m), '');
  if (live(old) && answered(old)) toast('Đã bắt đầu lượt mới.', `Quay lại câu ${old.i + 1}/${old.list.length}`, () => {
    Object.assign(P, old.f); rounds[m] = old; saveRounds(); setMode(m);
  });
}
function strip(r) {
  const n = r.list.length;
  if (n > 40) return `<div class="line" aria-hidden="true"><i style="width:${r.i / n * 100}%"></i></div>`;
  return `<div class="strip" aria-hidden="true" style="--n:${n}">${r.res.map((x, k) => `<i class="${x === 1 ? 'ok' : x === 0 ? 'bad' : x === -1 ? 'skip' : ''}${k === r.i ? ' now' : ''}"></i>`).join('')}</div>`;
}
const meta = r => `<span>${r.label ? r.label + ', câu' : 'Câu'} <b>${r.i + 1}</b>/${r.list.length}</span><span>Đúng <b>${scored(r)}</b>/${answered(r)}</span>`;
const wrongLeft = () => pool().filter(q => wrongSet.has(q.id)).length;
const leftTxt = () => { const n = wrongLeft(); return n ? `Còn ${n} câu sai trong phạm vi này. Trả lời đúng để xóa khỏi danh sách.` : 'Đã sửa hết câu sai trong phạm vi này.' };
function renderQ() {
  const { list, i } = S;
  if (!list.length) return renderNone();
  if (i >= list.length) return renderEnd();
  const q = list[i], raw = [q.a, ...q.w];
  if (!S.perm) { S.perm = shuffle([0, 1, 2, 3]); saveRounds() }
  S.opts = S.perm.map(j => raw[j]);
  show(`<div class="meta" id="meta">${meta(S)}</div><div id="strip">${strip(S)}</div>
    ${P.mode === 'wrong' ? `<p class="left" id="left">${leftTxt()}</p>` : ''}
    ${tags(q)}${question(q, 'q')}
    <div class="opts" role="group" aria-label="Phương án">${S.opts.map((o, k) => `<button type="button" class="opt" data-k="${k}"><span class="k">${'ABCD'[k]}</span><span class="txt">${rich(o)}</span><span class="mark"></span></button>`).join('')}</div>
    <div id="exp" class="exp" hidden></div>`,
    `<span class="status" id="status" role="status"><span class="keys">Phím 1–4 để chọn, → để bỏ qua</span></span><button type="button" class="btn" id="nextB">Bỏ qua</button>`);
  stage.querySelectorAll('.opt').forEach(b => b.onclick = () => pick(+b.dataset.k));
  $('nextB').onclick = next;
  if (S.picked !== null) reveal();
}
function pick(k) {
  if (!live(S) || S.picked !== null) return;
  const q = S.list[S.i], right = S.opts[k] === q.a;
  S.picked = k; S.res[S.i] = right ? 1 : 0;
  seen.delete(q.id); seen.add(q.id); store.set('nlp_seen', [...seen]);
  if (!right) wrongSet.add(q.id); else if (P.mode === 'wrong') wrongSet.delete(q.id);
  saveWrong(); saveRounds(); drawPanel(); reveal();
  $('nextB').focus({ preventScroll: true });
  $('exp').scrollIntoView({ block: 'nearest', behavior: glide() });
}
// Hiện kết quả của câu đang xem (sau khi chọn, hoặc khi mở lại lượt dở).
function reveal() {
  const q = S.list[S.i], k = S.picked, right = S.opts[k] === q.a, L = 'ABCD'[S.opts.indexOf(q.a)];
  stage.querySelectorAll('.opt').forEach((b, j) => {
    b.setAttribute('aria-disabled', 'true');
    const m = b.querySelector('.mark');
    if (S.opts[j] === q.a) { b.classList.add('ok'); m.innerHTML = I.ok + '<span class="vh">Đáp án đúng</span>' }
    else if (j === k) { b.classList.add('bad'); m.innerHTML = I.bad + '<span class="vh">Bạn đã chọn, chưa đúng</span>' }
    else b.classList.add('off');
  });
  const x = $('exp'); x.hidden = false; x.className = 'exp ' + (right ? 'ok' : 'bad');
  x.innerHTML = `<b class="verdict">${right ? 'Chính xác' : `Chưa đúng, đáp án là ${L}`}</b><div class="e">${rich(q.e)}</div>`;
  $('status').innerHTML = `<b class="${right ? 'ok' : 'bad'}">${right ? I.ok + 'Đúng' : I.bad + `Sai, đáp án ${L}`}</b>`;
  const nb = $('nextB'); nb.textContent = S.i + 1 < S.list.length ? 'Câu tiếp' : 'Xem kết quả'; nb.classList.add('pri');
  $('meta').innerHTML = meta(S); $('strip').innerHTML = strip(S);
  if ($('left')) $('left').textContent = leftTxt();
  fit();
}
function next() {
  if (!live(S)) return;
  if (S.picked === null) S.res[S.i] = -1;
  S.i++; S.perm = null; S.picked = null; saveRounds(); renderQ(); toTop();
  const h = $('q') || $('endT'); h && h.focus({ preventScroll: true });
}
function renderNone() {
  if (P.mode !== 'wrong') return show('<div class="empty"><h2>Không có câu nào khớp bộ lọc</h2><p>Chọn thêm bài, nguồn hoặc mức độ khác.</p></div>');
  const out = wrongSet.size;
  show(`<div class="empty"><h2>${out ? 'Không có câu sai trong phạm vi này' : 'Chưa có câu sai nào'}</h2><p>${out ? `Còn ${out} câu sai ở bài, nguồn hoặc mức độ khác.` : 'Câu trả lời sai trong Quiz và thẻ chưa thuộc sẽ được gom về đây để ôn lại.'}</p></div>`,
    out ? `<button type="button" class="btn pri" id="goAll">Ôn cả ${out} câu sai</button>` : '<button type="button" class="btn pri" id="goQuiz">Làm quiz</button>');
  if (out) $('goAll').onclick = () => { Object.assign(P, { l: [], src: 'all', lv: 'all' }); setMode('wrong') };
  else $('goQuiz').onclick = () => setMode('quiz');
}
function renderEnd() {
  const m = P.mode, a = answered(S), ok = scored(S), skip = S.list.length - a, bad = S.list.filter((q, k) => S.res[k] === 0);
  const by = {}; bad.forEach(q => by[q.l] = (by[q.l] || 0) + 1);
  const weak = Object.entries(by).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([l, n]) => `Bài ${l} (${n} câu)`).join(', ');
  const p = pool(), left = wrongLeft(), more = p.filter(q => !seen.has(q.id)).length;
  const extra = P.src === 'S' && m === 'quiz' ? DB.filter(q => q.src === 'X' && (!P.l.length || P.l.includes(q.l)) && (P.lv === 'all' || q.lv === P.lv)).length : 0;
  const scope = m === 'wrong' ? (left ? `Còn ${left} câu sai trong phạm vi này.` : 'Đã sửa hết câu sai trong phạm vi này.') : more ? `Còn ${more} câu chưa làm trong phạm vi này.` : 'Bạn đã làm hết câu trong phạm vi này.';
  show(`<div class="end"><h2 id="endT" tabindex="-1">Đúng ${ok}/${a} câu</h2>${S.list.length <= 40 ? strip(S) : ''}
    <p>${[skip && `Bỏ qua ${skip} câu.`, weak ? `Sai nhiều nhất: ${weak}.` : a && 'Không sai câu nào.', scope].filter(Boolean).join(' ')}</p>
    ${extra ? `<p>Còn ${extra} câu mở rộng ngoài slide. <button type="button" class="link" id="addX">Thêm vào phạm vi ôn</button></p>` : ''}</div>
    ${bad.length ? `<h3 class="grp">Xem lại ${bad.length} câu sai</h3><div class="list">${bad.map(item).join('')}</div>` : ''}`,
    `${bad.length ? `<button type="button" class="btn" id="redo">Làm lại ${bad.length} câu sai</button>` : ''}<button type="button" class="btn pri" id="again">${m === 'wrong' ? (left ? 'Ôn tiếp câu sai' : 'Làm quiz') : 'Lượt mới'}</button>`);
  if (bad.length) $('redo').onclick = () => begin(m, P.shuf ? shuffle(bad) : bad, 'Làm lại');
  if (extra) $('addX').onclick = () => { P.src = 'all'; savePrefs(); drawPanel(); start(m, true) };
  $('again').onclick = () => m === 'wrong' && !left ? setMode('quiz') : start(m, true);
}

// ---------- flashcard ----------
let F = null;
function startFlash() {
  const p = pool(), rest = p.filter(q => !known.has(q.id));
  F = { key: filterKey(), deck: P.shuf ? shuffle(rest) : rest, total: p.length, flipped: false, perm: null };
  renderF();
}
function renderF() {
  if (!F.total) return show('<div class="empty"><h2>Không có thẻ nào khớp bộ lọc</h2><p>Chọn thêm bài, nguồn hoặc mức độ khác.</p></div>');
  if (!F.deck.length) {
    show(`<div class="empty"><h2>Đã thuộc cả ${F.total} thẻ</h2><p>Chọn bài khác, hoặc học lại từ đầu trong phạm vi này.</p></div>`, '<button type="button" class="btn pri" id="resetK">Học lại</button>');
    $('resetK').onclick = () => { pool().forEach(q => known.delete(q.id)); saveKnown(); drawPanel(); startFlash() }; return;
  }
  const q = F.deck[0], done = F.total - F.deck.length;
  if (!F.perm) F.perm = shuffle([q.a, ...q.w]);
  const opts = `<ul class="hintlist">${F.perm.map((o, k) => `<li><b>${'ABCD'[k]}</b><span class="txt">${rich(o)}</span></li>`).join('')}</ul>`;
  show(`<div class="meta"><span>Còn <b>${F.deck.length}</b> thẻ</span><span>Đã thuộc <b>${done}</b>/${F.total}</span></div>
    <div class="line" aria-hidden="true"><i style="width:${done / F.total * 100}%"></i></div>
    <div class="card ${F.flipped ? 'back' : ''}" id="card" tabindex="-1">${tags(q)}${question(q)}
    ${F.flipped ? `<div class="answer"><div class="ans">${rich(q.a)}</div><div class="e">${rich(q.e)}</div></div>`
      : `${P.hint ? opts : ''}<button type="button" class="link" id="hintB" aria-pressed="${P.hint}">${P.hint ? 'Ẩn các phương án' : 'Gợi ý: xem 4 phương án'}</button>`}</div>
    <p class="tip"><span class="keys">${F.flipped ? '← chưa thuộc, → đã thuộc, Space để lật lại' : 'Space để lật thẻ'}</span><span class="touch">${F.flipped ? 'Vuốt trái: chưa thuộc. Vuốt phải: đã thuộc.' : 'Tự nhớ đáp án rồi chạm vào thẻ để lật.'}</span></p>`,
    F.flipped ? `<button type="button" class="btn no" id="no">${I.bad}Chưa thuộc</button><button type="button" class="btn yes" id="yes">${I.ok}Đã thuộc</button>`
      : '<button type="button" class="btn pri" id="fl">Lật thẻ</button>');
  $('card').onclick = e => { if (!e.target.closest('button') && !String(getSelection())) flip() };
  if (F.flipped) { $('yes').onclick = () => fAns(true); $('no').onclick = () => fAns(false) }
  else { $('fl').onclick = flip; $('hintB').onclick = () => { P.hint = !P.hint; savePrefs(); renderF(); $('hintB').focus({ preventScroll: true }) } }
}
function flip() { F.flipped = !F.flipped; renderF(); $('card').classList.add('turn'); $('card').focus({ preventScroll: true }) }
function fAns(ok) {
  const q = F.deck.shift();
  if (ok) { known.add(q.id); saveKnown() } else { F.deck.push(q); wrongSet.add(q.id); saveWrong() }
  F.flipped = false; F.perm = null; renderF(); drawPanel(); toTop(); $('card') && $('card').focus({ preventScroll: true });
}

// ---------- bảng ôn ----------
let query = '';
const item = q => `<details><summary><span class="txt">${rich(q.q)}</span></summary><div class="in"><div class="ans">${rich(q.a)}</div><div class="e">${rich(q.e)}</div>${tags(q)}</div></details>`;
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
function renderList() {
  const hay = pool().map(q => { const t = [q.q, q.a, q.e].map(plain).join(' | ').normalize('NFC').toLowerCase(); return [q, t, fold(t)] });
  show(`<div class="find"><label class="vh" for="sq">Tìm câu hỏi</label><input type="search" id="sq" placeholder="Tìm câu hỏi, đáp án, giải thích" autocomplete="off" enterkeyhint="search"><p id="found" role="status"></p></div><div id="lst"></div>`);
  const draw = () => {
    if (!$('found')) return; // đã chuyển sang chế độ khác
    const t = query.trim().normalize('NFC').toLowerCase(), col = fold(t) === t ? 2 : 1; // gõ không dấu thì tìm không dấu
    const f = hay.filter(h => !t || h[col].includes(t)).map(h => h[0]);
    $('found').textContent = f.length ? `${f.length} câu${t ? ' khớp' : ', chạm vào câu để xem đáp án'}` : '';
    $('lst').innerHTML = f.length ? LESSONS.map(([k, n]) => { const g = f.filter(q => q.l === k); return g.length ? `<h3 class="grp">Bài ${k}: ${esc(n)}</h3><div class="list">${g.map(item).join('')}</div>` : '' }).join('')
      : `<div class="empty"><h2>Không tìm thấy câu nào</h2><p>Thử từ khóa ngắn hơn hoặc mở rộng bộ lọc.</p></div>`;
    fit();
  };
  $('sq').value = query; draw();
  let t; $('sq').oninput = e => { query = e.target.value; clearTimeout(t); t = setTimeout(draw, 120) };
}
stage.addEventListener('toggle', refit, true); // mở câu mới đo được bề rộng công thức bên trong

// ---------- tóm tắt ----------
const noteHtml = k => (NOTES[k] || '').replace(/\$\$([\s\S]+?)\$\$/g, (m, t) => { const eq = splitEq(t); return eq ? '<div class="eqs">' + eq.map(x => '$$' + x + '$$').join('') + '</div>' : m });
function renderNotes() {
  const k = P.note, ix = LKEYS.indexOf(k);
  show(`<label class="pickl"><span class="vh">Chọn bài</span><select id="noteSel">${LESSONS.map(([l, n]) => `<option value="${l}" ${l === k ? 'selected' : ''}>Bài ${l}: ${esc(n)}</option>`).join('')}</select></label>
    <h2 class="notet" id="noteT" tabindex="-1">Bài ${k}: ${esc(LNAME[k])}</h2><details class="toc"><summary>Mục lục</summary><ol id="toc"></ol></details><div class="notes" id="nb">${noteHtml(k) || '<p>Chưa có phần tóm tắt cho bài này.</p>'}</div>`,
    `<button type="button" class="btn sq" id="nPrev" aria-label="Bài trước" ${ix ? '' : 'disabled'}>${I.prev}<span>Bài trước</span></button><button type="button" class="btn pri" id="nQuiz">Làm quiz bài ${k}</button><button type="button" class="btn sq" id="nNext" aria-label="Bài sau" ${ix < LKEYS.length - 1 ? '' : 'disabled'}><span>Bài sau</span>${I.next}</button>`);
  const nb = $('nb'), hs = [...nb.querySelectorAll('h3')];
  hs.forEach((h, i) => { h.id = 'sec' + i; h.tabIndex = -1 });
  const toc = hs.map((h, i) => `<li><a href="#sec${i}" data-s="${i}">${esc(h.textContent.replace(/^\d+\.\s*/, ''))}</a></li>`).join('');
  $('toc').innerHTML = toc;
  $('noteNav').innerHTML = `<ul>${LESSONS.map(([l, n]) => `<li><button type="button" data-n="${l}" ${l === k ? 'aria-current="page"' : ''}><b>${l}</b><span>${esc(n)}</span></button>${l === k ? `<ol>${toc}</ol>` : ''}</li>`).join('')}</ul>`;
  if (window.renderMathInElement) renderMathInElement(nb, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false, strict: false });
  fit();
  $('noteSel').onchange = e => openNote(e.target.value);
  $('nPrev').onclick = () => openNote(LKEYS[ix - 1]); $('nNext').onclick = () => openNote(LKEYS[ix + 1]);
  $('nQuiz').onclick = () => { P.l = [k]; setMode('quiz') };
}
function openNote(k) { P.note = k; savePrefs(); renderNotes(); toTop(); $('noteT').focus({ preventScroll: true }) }
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-s]'), b = e.target.closest('[data-n]');
  if (b) openNote(b.dataset.n);
  if (a) { e.preventDefault(); const h = $('sec' + a.dataset.s), d = a.closest('details'); if (d) d.open = false; h.scrollIntoView({ behavior: glide(), block: 'start' }); h.focus({ preventScroll: true }) }
});

// ---------- chuyển chế độ ----------
const TABS = [...document.querySelectorAll('.tab')];
function setMode(m) { P.mode = m; savePrefs(); hideToast(); enter(); toTop() }
function enter() {
  const m = P.mode; document.body.dataset.mode = m;
  TABS.forEach(t => { const on = t.dataset.m === m; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on) stage.setAttribute('aria-labelledby', t.id) });
  drawPanel();
  if (m === 'quiz' || m === 'wrong') start(m);
  else if (m === 'flash') F && F.key === filterKey() ? renderF() : startFlash();
  else if (m === 'list') renderList();
  else renderNotes();
}
TABS.forEach(t => t.onclick = () => setMode(t.dataset.m));
document.querySelector('.tabs').onkeydown = e => {
  const i = TABS.indexOf(e.target), j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
  if (i < 0 || j === undefined || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault(); e.stopPropagation(); const t = TABS[(j + TABS.length) % TABS.length]; setMode(t.dataset.m); t.focus();
};

// ---------- phím tắt ----------
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.ctrlKey || e.metaKey || e.altKey || sheet.open || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
  const onBtn = (e.key === 'Enter' || e.key === ' ') && t.closest && t.closest('button,a,summary');
  if (e.repeat && onBtn) { e.preventDefault(); return } // giữ phím không nhảy nhiều câu
  if (e.repeat || onBtn || (e.key.startsWith('Arrow') && t.closest && t.closest('.scrollx'))) return;
  if (P.mode === 'quiz' || P.mode === 'wrong') {
    if (!live(S)) return;
    const k = { 1: 0, 2: 1, 3: 2, 4: 3, a: 0, b: 1, c: 2, d: 3 }[e.key.toLowerCase()];
    if (k !== undefined) { if (S.picked === null) { pick(k); e.preventDefault() } }
    else if (e.key === 'ArrowRight' || (e.key === 'Enter' && S.picked !== null)) { next(); e.preventDefault() }
  } else if (P.mode === 'flash' && F && F.deck.length) {
    if (e.key === ' ' || e.key === 'Enter') { flip(); e.preventDefault() }
    else if (e.key === 'ArrowRight') fAns(true);
    else if (e.key === 'ArrowLeft') fAns(false);
  }
});

// ---------- vuốt ----------
let tx = null, ty = 0;
stage.addEventListener('touchstart', e => {
  const x = e.touches[0].clientX, box = e.target.closest && e.target.closest('.over .scrollx,.katex.long');
  tx = e.touches.length === 1 && !box && x > 24 && x < innerWidth - 24 ? x : null; ty = e.touches[0].clientY; // chừa mép cho cử chỉ của hệ điều hành
}, { passive: true });
stage.addEventListener('touchcancel', () => tx = null, { passive: true });
stage.addEventListener('touchend', e => {
  if (tx === null) return;
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  const go = fn => { if (calm.matches) return fn(); stage.classList.add(dx < 0 ? 'outL' : 'outR'); setTimeout(() => { stage.classList.remove('outL', 'outR'); fn() }, 140) };
  if ((P.mode === 'quiz' || P.mode === 'wrong') && live(S) && S.picked !== null) { const r = S, i = S.i; go(() => { if (S === r && S.i === i) next() }) }
  else if (P.mode === 'flash' && F && F.deck.length && F.flipped) { const q = F.deck[0]; go(() => { if (P.mode === 'flash' && F.deck[0] === q) fAns(dx > 0) }) }
}, { passive: true });

// ---------- sáng/tối ----------
const darkMQ = matchMedia('(prefers-color-scheme:dark)');
function setTheme(d) {
  document.documentElement.dataset.theme = d ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = d ? '#1b1826' : '#f1f0f8';
  const t = d ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'; $('themeBtn').setAttribute('aria-label', t); $('themeBtn').title = t;
}
$('themeBtn').onclick = () => {
  const d = document.documentElement.dataset.theme !== 'dark'; setTheme(d);
  // Trùng với hệ thống thì bỏ lựa chọn riêng để tiếp tục theo hệ thống.
  try { d === darkMQ.matches ? localStorage.removeItem('nlp_theme') : localStorage.setItem('nlp_theme', d ? 'dark' : 'light') } catch (e) {}
};
darkMQ.addEventListener('change', () => { let t = null; try { t = localStorage.getItem('nlp_theme') } catch (e) {} if (!t) setTheme(darkMQ.matches) });

setTheme(document.documentElement.dataset.theme === 'dark'); enter();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost'))
  addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {}));
try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}) } catch (e) {}
