/* A walk through how the shipping bill checker was worked out. All bills are made up. */
{
const $ = s => document.querySelector(s);
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const bills = [['SB 101', '1,248 kg', '1,248 kg', 'Weight'], ['SB 102', '8,615 kg', '8,651 kg', 'Weight'], ['SB 103', '108', '108', 'Packages'], ['SB 104', null, 'XY12345', 'Seal no.'], ['SB 105', '84212900', '84219200', 'HS code'], ['SB 106', '03-Dec-26', '03-Dec-26', 'Date']];
const mixed = [3, 0, 5, 1, 2, 4];
const steps = [['Feel the problem', 'Check bills by hand'], ['Find the logic', '4 simple rules'], ['Explain it to AI', 'AI writes the code'], ['Run the tool', 'Errors caught']];
const rules = ['Find each bill’s annexure line', 'Compare every detail', 'If they differ, highlight it', 'If it can’t be read clearly, ask a person'];
const code = `for bill in scanned_bills:
    line = annexure[bill.number]

    for detail in bill.details:
        if detail is unclear:
            ask_a_person(detail)

        elif detail != line[detail.name]:
            line[detail.name] = detail
            mark_yellow(line)

save_as_word(corrected_annexure)`;
let at = 0, reached = 0, level = 0, found = new Set(), timers = [], auto = false;
const kg = n => n === null ? 'Smudged' : n;
const name = b => { const s = el('span', b[0], 'bill'); s.append(el('small', b[3])); return s; };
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
function hand() {
  table(['Bill', 'On the bill', 'Annexure', ''], bills.map((b, i) => {
    const hit = found.has(i), btn = el('button', hit ? 'Found' : 'Wrong?');
    btn.type = 'button'; btn.setAttribute('aria-label', `${b[0]}: ${hit ? 'found' : 'mark as wrong'}`);
    return { cls: hit ? 'no' : 'pickrow', cells: [name(b), kg(b[1]), kg(b[2]), btn], click: () => { endAuto(); tap(i); } };
  }));
}
function tap(i) {
  if (at !== 0 || found.has(i)) return;
  if (bills[i][1] === null) return say('You can’t read that one, so you can’t be sure. Remember it for later.');
  if (!differs(bills[i])) return say(`${bills[i][0]} matches. Look again.`);
  found.add(i); hand();
  if (found.size < 2) return say('Good eye. Two digits were swapped. There’s one more.');
  say('Both found. By hand, 10 real bills take about 15 minutes, and tired eyes miss things.');
  addNext('Now find the logic', () => go(1));
}
/* 2. Rules */
function logic() {
  document.querySelectorAll('.rules button').forEach((b, i) => { b.setAttribute('aria-pressed', i < level); b.disabled = i > level; });
  table(['Bill', 'On the bill', 'Annexure', 'Result'], bills.map((b, i) => {
    const pair = level > 0 ? b : bills[mixed[i]], bad = b[1] !== b[2], blank = b[1] === null;
    let r = '', cls = '';
    if (level > 1) r = bad ? 'Different' : 'Same';
    if (level > 2 && bad) { r = 'Mismatch'; cls = 'no'; }
    if (level > 3 && blank) { r = 'Ask a person'; cls = 'who'; }
    return { cls, cells: [name(b), kg(b[1]), kg(pair[2]), el('b', r)] };
  }));
  say(['The annexure is in a different order. Switch on the first rule.', 'Now each bill sits beside its own line. But nothing is being checked yet.', 'It can tell same from different. But you still have to read every row.', 'The errors stand out. But SB 104 is a false alarm: the seal number is smudged, not wrong.', 'That’s the whole job in four rules. This thinking is the part I do.'][level]);
  if (level === 4) addNext('Explain it to AI', () => go(2)); else $('#step .next')?.remove();
}
const setLevel = n => { level = n; logic(); };
/* 4. Run */
function run() {
  $('#step .next')?.remove();
  const draw = n => table(['Bill', 'On the bill', 'New annexure', 'Result'], bills.map((b, i) => {
    if (i >= n) return { cells: [name(b), kg(b[1]), kg(b[2]), ''] };
    const blank = b[1] === null, d = differs(b);
    return { cls: blank ? 'who' : d ? 'fix' : 'yes', cells: [name(b), kg(b[1]), d ? el('b', kg(b[1])) : kg(b[2]), el('b', blank ? 'Ask a person' : d ? 'Corrected' : 'Match')] };
  }));
  draw(0); say('Checking…');
  bills.forEach((_, i) => later(() => draw(i + 1), 160 * (i + 1)));
  later(() => { say('3 match, 2 corrected, 1 sent to a person. The real tool is standalone: AI helped build it, but it runs without AI. It saves a Word file with every change in yellow.'); addNext('Start again', () => { endAuto(); found = new Set(); level = 0; reached = 0; go(0); }); }, 1150);
}

function go(i) {
  if (!auto) stop();
  at = i; reached = Math.max(reached, i);
  [...$('#flow').children].forEach((b, k) => { b.className = k < reached ? 'done' : ''; k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
  if (i === 0) {
    panel('Two of these are wrong. Can you find them?', el('p', 'Each customs shipping bill should match its line in the annexure. Tap the ones that don’t.'));
    hand();
    if (found.size === 2) addNext('Now find the logic', () => go(1));
  }
  if (i === 1) {
    const ul = el('ol', '', 'rules');
    ul.append(...rules.map((r, k) => { const li = el('li'), b = el('button', r); b.type = 'button'; b.onclick = () => { endAuto(); setLevel(k < level ? k : k + 1); }; li.append(b); return li; }));
    panel('What were your eyes doing?', el('p', 'Before any tool, I break the job into rules. Switch them on and watch the table.'), ul);
    logic();
  }
  if (i === 2) {
    const box = el('div', '', 'brief'), ol = el('ol');
    ol.append(...rules.map(r => el('li', r))); box.append(el('b', 'What I tell the AI'), ol);
    panel('My rules become its instructions.', box);
    const pre = el('pre'); $('#view').replaceChildren(pre);
    const finish = () => { pre.textContent = code; say('AI writes the code. I decide what it must do, and check that it does.'); addNext('Run the tool', () => { go(3); run(); }); };
    if (document.body.classList.contains('still')) finish();
    else { for (let k = 1; k * 6 < code.length; k++) later(() => { pre.textContent = code.slice(0, k * 6); }, k * 40); later(finish, Math.ceil(code.length / 6) * 40); }
  }
  if (i === 3) {
    panel('Same bills. No tired eyes.', el('p', 'The tool follows the four rules on every detail and writes a corrected annexure.'));
    table(['Bill', 'On the bill', 'Annexure', 'Result'], bills.map(b => ({ cells: [name(b), kg(b[1]), kg(b[2]), ''] })));
    addNext('Run it', run);
  }
}
function endAuto() { if (!auto) return; auto = false; stop(); $('#show').textContent = 'Do it for me'; }
$('#show').onclick = () => {
  if (auto) return endAuto();
  stop(); auto = true; $('#show').textContent = 'Stop'; found = new Set(); level = 0; reached = 0; go(0);
  const plan = [[1600, () => tap(1)], [2200, () => tap(4)], [3600, () => go(1)], [2200, () => setLevel(1)], [2600, () => setLevel(2)], [2600, () => setLevel(3)], [3000, () => setLevel(4)], [3400, () => go(2)], [6200, () => { go(3); run(); }], [1700, () => { auto = false; $('#show').textContent = 'Do it for me'; }]];
  let t = 0; plan.forEach(([d, f]) => later(f, t += d));
};
go(0);
}
