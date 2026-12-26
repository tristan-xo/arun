/* A walk through how the shipping bill checker was worked out. All bills are made up. */
{
const $ = s => document.querySelector(s);
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const bills = [['Bill 101', '1,248 kg', '1,248 kg', 'Weight'], ['Bill 102', '8,615 kg', '8,651 kg', 'Weight'], ['Bill 103', '108 boxes', '108 boxes', 'Packages'], ['Bill 104', null, '3 Dec', 'Date'], ['Bill 105', '412 boxes', '421 boxes', 'Packages']];
const mixed = [3, 0, 4, 1, 2];
const steps = [['See the problem', 'Check by hand'], ['Find the pattern', 'Four simple rules'], ['Build it with AI', 'From rules to a tool'], ['Let it work', 'Mistakes caught']];
const rules = ['Find each bill on the list', 'Compare the details', 'If they differ, highlight it', 'If it can’t be read, ask a person'];
const parts = ['Finds each bill', 'Compares the details', 'Highlights differences', 'Asks when unsure'];
let at = 0, reached = 0, level = 0, found = new Set(), timers = [], auto = false;
const kg = n => n === null ? 'Smudged' : n;
const name = b => { const s = el('span', b[0], 'bill'); s.append(el('small', b[3])); return s; };
/* Blue pen marks, drawn like a person checking a printed list */
const strokes = { ring: ['0 0 112 40', 'M84 5C58 0 14 3 6 17c-7 14 22 20 52 19 30-1 51-7 49-19C105 5 72 1 40 6'], tick: ['0 0 28 24', 'M3 13c3 2 5 5 7 8C14 13 19 7 26 2'], ask: ['0 0 20 26', 'M4 8C4 1 16 0 16 7c0 6-7 5-7 11M9 24l.4.4'] };
function pen(kind, draw) {
  const ns = 'http://www.w3.org/2000/svg', v = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
  v.setAttribute('viewBox', strokes[kind][0]); v.setAttribute('class', `pen pen-${kind}${draw ? ' draw' : ''}`); v.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', strokes[kind][1]); p.setAttribute('pathLength', '1'); v.append(p); return v;
}
const ringed = (text, draw) => { const w = el('span', text, 'ringed'); w.append(pen('ring', draw)); return w; };
const noted = (kind, text, draw) => { const w = el('span', '', 'noted'); w.append(pen(kind, draw), el('span', text)); return w; };
let looked = new Set();
const differs = b => b[1] !== null && b[1] !== b[2];
const later = (f, ms) => timers.push(setTimeout(f, ms));
const stop = () => { timers.forEach(clearTimeout); timers = []; };

$('#flow').append(...steps.map((s, i) => { const b = el('button'); b.type = 'button'; b.append(el('b', s[0]), el('span', s[1])); b.onclick = () => { endAuto(); go(i); }; return b; }));

function table(head, rows) {
  const t = el('table'), h = el('tr'), body = el('tbody'), top = el('thead');
  h.append(...head.map(x => el('th', x))); top.append(h);
  body.append(...rows.map(r => { const tr = el('tr', '', r.cls); tr.append(...r.cells.map(c => { const td = el('td'); td.append(c); return td; })); if (r.click) tr.onclick = r.click; return tr; }));
  t.append(top, body); $('#view').replaceChildren(t);
}
const say = t => { $('#say2').textContent = t; };
function panel(title, ...kids) { const m = el('p'); m.id = 'say2'; m.setAttribute('aria-live', 'polite'); $('#ask1').textContent = title; $('#step').replaceChildren(...kids, m); }
const next = (text, f) => { const b = el('button', text, 'next'); b.type = 'button'; b.onclick = () => { if (!auto) stop(); f(); }; return b; };
const addNext = (text, f) => { if (!$('#step .next')) $('#step').append(next(text, f)); };

/* 1. By hand */
function hand(fresh) {
  table(['Bill', 'On the bill', 'On the list', ''], bills.map((b, i) => {
    const hit = found.has(i);
    if (looked.has(i)) return { cls: '', cells: [name(b), kg(b[1]), kg(b[2]), b[1] === null ? noted('ask', 'Unclear', i === fresh) : noted('tick', 'Match', i === fresh)] };
    const btn = el('button', hit ? 'Found' : 'Wrong?');
    btn.type = 'button'; btn.setAttribute('aria-label', `${b[0]}: ${hit ? 'found' : 'mark as wrong'}`);
    return { cls: hit ? 'no' : 'pickrow', cells: [name(b), kg(b[1]), hit ? ringed(kg(b[2]), i === fresh) : kg(b[2]), hit ? 'Wrong' : btn], click: () => { endAuto(); tap(i); } };
  }));
}
function tap(i) {
  if (at !== 0 || found.has(i) || looked.has(i)) return;
  if (!differs(bills[i])) { looked.add(i); hand(i); }
  if (bills[i][1] === null) return say('You can’t read that one, so you can’t be sure. Leave it for a person to check.');
  if (!differs(bills[i])) return say(`${bills[i][0]} matches. Look again.`);
  found.add(i); hand(i);
  if (found.size < 2) return say('Good eye. Two digits were swapped. There’s one more.');
  say('Both found. Now imagine doing this for every bill, with tired eyes.');
  addNext('Next: find the pattern', () => go(1));
}
/* 2. Rules */
function logic() {
  document.querySelectorAll('.rules button').forEach((b, i) => { b.setAttribute('aria-pressed', i < level); b.disabled = i > level; });
  table(['Bill', 'On the bill', 'On the list', 'Result'], bills.map((b, i) => {
    const pair = level > 0 ? b : bills[mixed[i]], bad = b[1] !== b[2], blank = b[1] === null;
    let r = '', cls = '';
    if (level > 1) r = bad ? 'Different' : 'Same';
    if (level > 2 && bad) { r = 'Mismatch'; cls = 'no'; }
    if (level > 3 && blank) { r = 'Ask a person'; cls = 'who'; }
    const wrong = level > 2 && bad && !(level > 3 && blank);
    return { cls, cells: [name(b), kg(b[1]), wrong ? ringed(kg(pair[2]), level === 3) : kg(pair[2]), level > 3 && blank ? noted('ask', r, true) : level > 1 && !bad ? noted('tick', r, level === 2) : el('b', r)] };
  }));
  say(['The list is in a different order. Switch on the first rule.', 'Now each bill sits beside its own line. But nothing is being checked yet.', 'It can tell same from different. But you still have to read every row.', 'The errors stand out. But Bill 104 is a false alarm: the date is smudged, not wrong.', 'That’s the whole job in four rules. Working these out is my part.'][level]);
  if (level === 4) addNext('Next: build it with AI', () => go(2)); else $('#step .next')?.remove();
}
const setLevel = n => { level = n; logic(); };
/* 4. Run */
function run() {
  $('#step .next')?.remove();
  const draw = n => table(['Bill', 'On the bill', 'Corrected list', 'Result'], bills.map((b, i) => {
    if (i >= n) return { cells: [name(b), kg(b[1]), kg(b[2]), ''] };
    const blank = b[1] === null, d = differs(b);
    const now = i === n - 1;
    return { cls: blank ? 'who' : d ? 'fix' : 'yes', cells: [name(b), kg(b[1]), d ? el('b', kg(b[1])) : kg(b[2]), blank ? noted('ask', 'Ask a person', now) : d ? el('b', 'Corrected') : noted('tick', 'Match', now)] };
  }));
  draw(0); say('Checking…');
  bills.forEach((_, i) => later(() => draw(i + 1), (auto ? 400 : 160) * (i + 1)));
  later(() => { say('2 match, 2 corrected, 1 sent to a person. The real tool saves a Word file with every change in yellow. AI helped me build it, but it runs without AI.'); addNext('Start again', () => { endAuto(); found = new Set(); looked = new Set(); level = 0; reached = 0; go(0); }); }, auto ? 2300 : 1150);
}

function go(i) {
  if (!auto) stop();
  at = i; reached = Math.max(reached, i);
  [...$('#flow').children].forEach((b, k) => { b.className = k < reached ? 'done' : ''; k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  if (i === 0) {
    panel('Two of these are wrong. Can you find them?', el('p', 'Each bill should match the list. Tap the ones that don’t.'));
    hand();
    if (found.size === 2) addNext('Next: find the pattern', () => go(1));
  }
  if (i === 1) {
    const ul = el('ol', '', 'rules');
    ul.append(...rules.map((r, k) => { const li = el('li'), b = el('button', r); b.type = 'button'; b.onclick = () => { endAuto(); setLevel(k < level ? k : k + 1); }; li.append(b); return li; }));
    panel('What were your eyes doing?', el('p', 'Before building anything, I break the job into simple rules. Switch them on and watch the table.'), ul);
    logic();
  }
  if (i === 2) {
    const box = el('div', '', 'brief'), ol = el('ol');
    ol.append(...rules.map(r => el('li', r))); box.append(el('b', 'What I tell the AI, in plain English'), ol);
    panel('I explain the job. AI helps build the tool.', box);
    const tool = el('div', '', 'tool'), list = el('ul');
    list.append(...parts.map(p => el('li', p))); tool.append(el('b', 'Bill checker'), list); $('#view').replaceChildren(tool);
    const finish = () => { [...list.children].forEach(x => x.classList.add('on')); say('AI writes the code. I decide what the tool must do, and check that it does.'); addNext('Next: let it work', () => { go(3); run(); }); };
    if (document.body.classList.contains('still')) finish();
    else { parts.forEach((_, k) => later(() => list.children[k].classList.add('on'), (auto ? 600 : 500) * (k + 1))); later(finish, auto ? 2700 : 2300); }
  }
  if (i === 3) {
    panel('Same bills. No tired eyes.', el('p', 'The tool follows the four rules every time and writes a corrected list.'));
    table(['Bill', 'On the bill', 'On the list', 'Result'], bills.map(b => ({ cells: [name(b), kg(b[1]), kg(b[2]), ''] })));
    addNext('Run it', run);
  }
}
function endAuto() { if (!auto) return; auto = false; stop(); $('#flow').classList.remove('auto-on'); $('#show').textContent = 'Show me'; }
$('#show').onclick = () => {
  if (auto) return endAuto();
  stop(); auto = true; $('#flow').classList.add('auto-on'); $('#show').textContent = 'Stop'; found = new Set(); looked = new Set(); level = 0; reached = 0; go(0);
  /* Four steps, 5 seconds each. Times are in seconds from the start. */
  const plan = [[1.2, () => tap(1)], [2.6, () => tap(4)], [5, () => go(1)], [5.8, () => setLevel(1)], [6.7, () => setLevel(2)], [7.6, () => setLevel(3)], [8.5, () => setLevel(4)], [10, () => go(2)], [15, () => { go(3); run(); }], [20, endAuto]];
  plan.forEach(([at, f]) => later(f, at * 1000));
};
go(0);
}
