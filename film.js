/* Two short films: the job by hand, then with the tool. frame(t) draws any moment, so play, pause and jump all share it. */
{
const INK = '#111210', PEN = '#2f55c4', PAPER = '#e8effd', RULE = '#cddaf6', LIME = '#d8ff3e', PALE = '#f0fbc2', MARK = '#ffe84a';
const clamp = v => Math.min(1, Math.max(0, v)), mix = (a, b, p) => a + (b - a) * p;
const go = (t, a, b) => { const v = clamp((t - a) / (b - a)); return v * v * (3 - 2 * v); };
const between = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)];
/* Follow a list of [time, x, y] stops */
const path = (t, stops) => { let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++; const a = stops[i], b = stops[i + 1]; return between(a.slice(1), b.slice(1), go(t, a[0], b[0])); };

const rect = (x, y, w, h, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const edge = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const pen = `fill="none" stroke="${PEN}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"`;
const text = (x, y, s, size = 24, more = '') => `<text x="${x}" y="${y}" font-size="${size}" ${more}>${s}</text>`;
const mid = 'text-anchor="middle"', end = 'text-anchor="end"', bold = 'font-weight="600"', hand = `font-family="Kalam" fill="${PEN}"`;
const group = (x, y, inner, rot = 0, more = '') => `<g transform="translate(${x} ${y}) rotate(${rot})" ${more}>${inner}</g>`;
const show = (p, inner) => p <= 0 ? '' : `<g opacity="${p}">${inner}</g>`;
const tick = (x, y) => `<path d="M${x} ${y}l7 8 14-18" ${pen}/>`;

const wall = () => rect(0, -44, 640, 444, PAPER) + Array.from({ length: 9 }, (_, i) => `<path d="M0 ${-2 + i * 36}H640" stroke="${RULE}" stroke-width="1.5"/>`).join('');
const desk = () => rect(-4, 284, 648, 120, '#fff', edge);
const clock = (turns, label) => label === null ? '' : `<circle cx="560" cy="78" r="44" fill="#fff" ${edge}/><g ${edge}>${group(560, 78, '<path d="M0 0V-32"/>', turns * 360)}${group(560, 78, '<path d="M0 0V-20"/>', turns * 30 + 60)}</g>${label ? text(560, 158, label, 24, `${mid} ${bold}`) : ''}`;

/* The person at the desk. mood runs from -1 (fed up) to 1 (happy) */
function person({ look = [0, 0], mood = 0, left, right, shake = 0, holds = '', shirt = PEN, moustache = false }) {
  const cross = clamp(-mood), up = clamp((230 - right[1]) / 100);
  const arm = (sx, cx, cy, h) => { const d = `d="M${sx} 238Q${cx} ${cy} ${h[0]} ${h[1]}" fill="none" stroke-linecap="round"`; return `<path ${d} stroke="${INK}" stroke-width="40"/><path ${d} stroke="${shirt}" stroke-width="34"/><circle cx="${mix(sx, 320, .2)}" cy="246" r="22" fill="${shirt}"/><circle cx="${h[0]}" cy="${h[1]}" r="17" fill="#fff" ${edge}/>`; };
  const head = `${rect(-18, 34, 36, 52, '#fff', edge)}<circle cx="-44" cy="4" r="9" fill="#fff" ${edge}/><circle cx="44" cy="4" r="9" fill="#fff" ${edge}/><ellipse rx="44" ry="50" fill="#fff" ${edge}/>
    <path d="M-45 -4C-54 -56 -22 -68 6 -66C42 -68 54 -36 45 -4C40 -20 32 -28 22 -32C2 -24 -20 -26 -32 -28C-40 -22 -43 -14 -45 -4Z" fill="${INK}"/>
    <g ${edge} fill="none" opacity="${cross}"><path d="M-14 -64l-9 -17M4 -66l2 -20M20 -62l13 -15"/></g>
    <g ${edge} fill="none"><path d="M-28 ${-10 - cross * 2}L-9 ${-10 + cross * 7}M28 ${-10 - cross * 2}L9 ${-10 + cross * 7}"/><path d="M0 6q5 8 -2 10"/><path d="M-15 ${28 - mood * 4}Q0 ${28 + mood * 13} 15 ${28 - mood * 4}"/></g>
    ${moustache ? `<path d="M0 17C-8 14 -19 18 -23 25C-13 25 -5 25 0 22C5 25 13 25 23 25C19 18 8 14 0 17Z" fill="${INK}"/>` : ''}<circle cx="${-17 + look[0]}" cy="${3 + look[1]}" r="4.5" fill="${INK}"/><circle cx="${17 + look[0]}" cy="${3 + look[1]}" r="4.5" fill="${INK}"/>`;
  return {
    back: `<path d="M212 300C212 222 258 188 320 188C382 188 428 222 428 300Z" fill="${shirt}" ${edge}/>${group(320 + shake, 124, head, look[0] * .5)}<path d="M296 188L320 214L344 188L352 200L330 226L320 214L310 226L288 200Z" fill="#fff" ${edge}/>`,
    front: arm(236, 190, 280, left) + holds + arm(404, mix(452, 490, up), mix(280, 210, up), right)
  };
}
/* The same pen tangle as the opening, growing over the person's head */
const loops = Array.from({ length: 260 }, (_, n) => { const i = n * .35, a = i * .52; return `${n ? 'L' : 'M'}${(190 + 34 * Math.sin(i * .11) + 34 * Math.cos(a)).toFixed(1)} ${(72 + 12 * Math.sin(i * .23) + 27 * Math.sin(a)).toFixed(1)}`; }).join('');
const tangle = p => p <= 0 ? '' : `<path d="${loops}" pathLength="1" stroke-dasharray="${p} 1" ${pen}/><circle cx="252" cy="112" r="${6 * clamp(p * 3)}" ${pen}/>`;
const sheet = (x, y, w, h, inner, rot = 0) => group(x, y, rect(0, 0, w, h, '#fff', edge) + inner, rot);

const cursor = ([x, y], press) => `<path transform="translate(${x} ${y}) scale(${press ? 1.45 : 1.7})" d="M0 0V22L5.5 17L9.5 26L13.5 24L9.5 15.5H17Z" fill="${INK}" stroke="#fff" stroke-width="1.6"/>`;
const windowBox = (title, inner) => rect(0, -44, 640, 444, PEN) + rect(30, 26, 580, 348, '#fff', edge + ' rx="4"') + `<path d="M30 78H610" ${edge}/>` + text(54, 60, title, 25, bold) + inner;
const zone = (x, w, h, full) => rect(x, 98, w, h, full ? PALE : PAPER, `stroke="${PEN}" stroke-width="3" ${full ? '' : 'stroke-dasharray="9 8"'} rx="4"`);

/* ---- Shipping bills ---- */
const pairs = [['1,248', '1,248'], ['108', '108'], ['8,615', '8,651'], ['412', '421']];
function billsByHand(t) {
  const k = Math.min(3, Math.floor(t / 1.8)), u = t - k * 1.8, fed = go(t, 5.6, 6.6), count = Math.min(13, 4 + Math.floor(t * 1.15));
  const drop = count < 13 ? clamp((t * 1.15 % 1) * 3) : 1, wrong = pairs[k][0] !== pairs[k][1], side = Math.sin(t * 5.5);
  const p = person({
    look: [side * 7 * (1 - fed * .6), 5], mood: mix(-.1, -1, go(t, 2.5, 6.4)), shake: fed * Math.sin(t * 22) * 2,
    left: [mix(136, 146, (side + 1) / 2), 340], right: between([mix(474, 488, (side + 1) / 2), 330], [372, 98 + Math.sin(t * 9) * 3], fed)
  });
  let pile = '';
  for (let i = 0; i < count; i++) pile += rect(18 + (i * 7 % 13), 284 - 15 * (i + 1) - (i === count - 1 ? (1 - drop) * 60 : 0), 92, 13, '#fff', edge);
  const slide = go(u, 0, .35), seen = go(u, .7, 1);
  return wall() + clock(t * .55) + tangle(go(t, 3.4, 7.6)) + p.back + desk() + pile +
    sheet(mix(20, 184, slide), 298, 132, 90, text(12, 30, 'Bill', 22) + text(12, 66, pairs[k][0], 28, bold), mix(-14, -3, slide)) +
    sheet(338, 296, 132, 90, text(12, 30, 'Annexure', 22) + text(12, 66, pairs[k][1], 28, bold), 2) +
    (wrong ? `<ellipse cx="386" cy="355" rx="47" ry="21" pathLength="1" stroke-dasharray="${seen} 1" ${pen}/>` : show(seen, tick(434, 356))) + p.front;
}
function billsTool(u) {
  const at = path(u, [[0, 520, 330], [.5, 150, 350], [.9, 150, 350], [1.9, 186, 200], [2.1, 186, 200], [2.7, 450, 190], [3.7, 450, 190], [4.3, 330, 318], [9, 330, 318]]);
  const drag = path(u, [[.9, 150, 350], [1.9, 186, 200]]), done = u > 1.9, pasted = go(u, 3, 3.4), hit = u > 4.45 && u < 4.65, run = go(u, 4.7, 5.5);
  const docs = [-46, 0, 46].map((d, i) => group(drag[0] + d * (done ? 1.35 : .55), drag[1] - 6, rect(-27, -36, 54, 72, '#fff', edge) + `<path d="M-15 -18H15M-15 -4H15M-15 10H4" ${pen}/>`, done ? 0 : (i - 1) * 9)).join('');
  if (u < 5.6) return windowBox('Shipping bill checker',
    zone(54, 256, 148, done) + text(70, 128, 'Shipping bills', 23, bold) + zone(330, 256, 148, pasted > .5) + text(346, 128, 'Annexure', 23, bold) +
    show(pasted, `<path d="M348 154H566M348 178H540M348 202H566M348 226H510" ${pen}/>`) +
    rect(54, 272, 532, 74, INK, 'rx="4"') + (run ? rect(54, 338, 532 * run, 8, LIME) : '') + text(320, 318, u > 4.65 ? 'Checking…' : 'Check it now', 28, `${mid} ${bold} fill="#fff"`) +
    (u > .5 ? docs : '') + (u > 2.75 && u < 3.6 ? group(470, 252, rect(-62, -22, 124, 44, '#fff', edge + ' rx="4"') + text(0, 8, 'Ctrl + V', 24, `${mid} ${bold}`)) : '') + cursor(at, hit || (u > .8 && u < 1.9)));
  const row = (i, a, b, c, fill) => show(go(u, 5.7 + i * .5, 6 + i * .5), rect(42, 88 + i * 61, 556, 54, fill || '#fff') + text(56, 123 + i * 61, a, 24, bold) + b + text(584, 123 + i * 61, c, 24, `${end} ${bold}`));
  return windowBox('Corrected annexure',
    row(0, 'Bill 101', text(196, 123, '1,248 kg'), 'Match') +
    row(1, 'Bill 102', text(196, 184, '8,651') + `<path d="M192 176H262" ${edge}/>` + text(278, 184, '8,615 kg', 24, bold), 'Corrected', MARK) +
    row(2, 'Bill 103', text(196, 245, 'Smudged date'), 'Ask a person') +
    row(3, 'Bill 104', text(196, 306, '421') + `<path d="M192 298H242" ${edge}/>` + text(258, 306, '412 boxes', 24, bold), 'Corrected', MARK));
}

/* ---- Stuffing report ---- */
const mixed = ['C2', 'C1', 'C3', 'C1', 'C2'];
function reportByHand(t) {
  const fed = go(t, 5.8, 6.7), row = Math.min(3, Math.floor(t / 1.5)), w = clamp((t / 1.5 - row) * 1.25), side = Math.sin(t * 4.2);
  const lines = [0, 1, 2, 3].map(i => { const p = i < row ? 1 : i === row ? w : 0; return p ? `<path d="M50 ${26 + i * 21}h${74 * p}" ${pen}/>` + text(12, 33 + i * 21, ['C1', 'C1', 'C2', 'C3'][i], 21, hand) : ''; }).join('');
  const tip = [394 + 74 * w, 318 + row * 21];
  const p = person({
    look: [side * 7 * (1 - fed * .6), 5], mood: mix(0, -1, go(t, 3, 6.4)), shake: fed * Math.sin(t * 22) * 2,
    left: [132, 322 + Math.floor(t * 1.4 % 4) * 14], right: between([tip[0] + 34, tip[1] + 30], [372, 98 + Math.sin(t * 9) * 3], fed),
    holds: fed < .3 ? `<path d="M${tip[0]} ${tip[1]}l30 24" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` : ''
  });
  const mug = `<path d="M512 304h44v44a8 8 0 0 1-8 8h-28a8 8 0 0 1-8-8zM556 314h10a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8h-10" fill="#fff" ${edge}/>`;
  return wall() + clock(t * .3, '10–15 min') + tangle(go(t, 3.4, 7.6)) + p.back + desk() + mug +
    sheet(182, 291, 146, 104, mixed.slice(0, 4).map((c, i) => text(12, 33 + i * 21, c, 21, bold) + `<path d="M50 ${26 + i * 21}h${[80, 62, 84, 54][i]}" stroke="${INK}" stroke-width="3"/>`).join(''), -2) +
    sheet(344, 290, 140, 104, lines, 1) + (t > 5.5 ? `<path d="M352 350L476 344M354 362L472 332" pathLength="1" stroke-dasharray="${go(t, 5.5, 6)} 1" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` : '') + p.front;
}
/* column, row in its container; the order here is the jumbled order in the Excel file */
const chips = [[1, 0, '40 boxes'], [0, 0, '96 boxes'], [2, 0, '18 boxes'], [0, 1, '25 boxes'], [1, 1, 'Missing'], [2, 1, '60 boxes']];
const excel = (x, y) => group(x, y, rect(-46, -58, 92, 116, '#fff', edge) + `<path d="M-32 -6H32M-32 14H32M-32 34H32M-12 -6V44M12 -6V44" ${pen}/>` + rect(-46, -58, 92, 36, INK) + text(0, -32, 'Excel', 24, `${mid} ${bold} fill="#fff"`));
function reportTool(u) {
  const at = path(u, [[0, 520, 330], [.5, 130, 344], [.9, 130, 344], [2, 320, 226], [2.3, 320, 226], [2.9, 560, 350], [9, 560, 350]]), file = path(u, [[.9, 130, 330], [2, 320, 212]]);
  if (u < 2.5) return windowBox('Stuffing report', zone(54, 532, 250, u > 2) + (u < 1 ? text(320, 232, 'Drop the Excel file here', 26, `${mid} ${bold}`) : '') + (u > .4 ? excel(...file) : '') + cursor([at[0] + 14, at[1] + 10], u > .8 && u < 2));
  if (u < 5.3) {
    const heads = [0, 1, 2].map(c => show(go(u, 3, 3.5), rect(50 + c * 182, 98, 176, 190, PAPER, 'rx="4"') + text(138 + c * 182, 132, `Container ${c + 1}`, 24, `${mid} ${bold}`))).join('');
    return windowBox('Sorting by container', heads + chips.map(([c, r, s], i) => {
      const p = go(u, 3.1 + i * .22, 3.9 + i * .22), [x, y] = between([244, 92 + i * 45], [62 + c * 182, 152 + r * 64], p), gap = s === 'Missing' && p === 1;
      return rect(x, y, 152, mix(40, 52, p), gap ? MARK : '#fff', edge) + text(x + 76, y + mix(28, 34, p), s, 23, `${mid} font-weight="500"`);
    }).join(''));
  }
  const pop = go(u, 5.3, 5.8);
  const block = (y, n, gap) => text(24, y, `Container ${n}`, 22, bold) + `<path d="M24 ${y + 18}H250" ${pen}/>` + (gap ? rect(20, y + 27, 140, 26, MARK) + text(26, y + 47, 'Missing', 20, bold) : `<path d="M24 ${y + 38}H210" ${pen}/>`);
  return windowBox('Annexure', group(180, mix(150, 88, pop), rect(0, 0, 280, 280, '#fff', edge) + block(38, 1) + block(124, 2, true) + block(210, 3), 0, `opacity="${pop}"`) + show(pop, group(504, 128, rect(-40, -26, 80, 48, INK, 'rx="4"') + text(0, 7, 'Word', 25, `${mid} ${bold} fill="#fff"`))) + rect(30, 370, 580, 4, INK));
}

/* ---- Ration shop scale ---- */
const sack = (x, y) => group(x, y, `<path d="M-44 0C-60 -34 -50 -70 -22 -82L-30 -98H30L22 -82C50 -70 60 -34 44 0Z" fill="#fff" ${edge}/><path d="M-22 -82H22" ${edge}/>` + text(0, -28, 'Rice', 25, `${mid} ${bold}`));
const scale = (kg, drop) => sack(94, 258 - 90 * (1 - drop)) + rect(22, 258, 144, 12, '#fff', edge) + rect(38, 270, 112, 66, '#fff', edge) + rect(48, 282, 92, 40, INK) + text(94, 311, kg.toFixed(1), 27, `${mid} ${bold} fill="${LIME}"`);
const shopkeeper = { shirt: '#fff', moustache: true };
function rationByHand(t) {
  const drop = go(t, .3, .9), kg = 4.6 * go(t, .8, 1.8), fed = go(t, 5.8, 6.7), taps = t > 2.4 && t < 4, typed = t < 2.9 ? '' : t < 3.3 ? '6' : t < 3.7 ? '6.' : '6.4', out = go(t, 4.2, 4.8);
  const p = person({ ...shopkeeper, look: [t < 2.2 ? -8 : mix(8, 0, fed), 5], mood: mix(.1, -1, go(t, 4.6, 6.4)), shake: fed * Math.sin(t * 22) * 2,
    left: [196, 336], right: between([486, 326 + (taps ? Math.abs(Math.sin(t * 8)) * -12 : 0)], [372, 98 + Math.sin(t * 9) * 3], fed) });
  let keys = ''; for (let i = 0; i < 6; i++) keys += rect(496 + i % 3 * 32, 300 + (i > 2 ? 26 : 0), 22, 16, PAPER, `stroke="${INK}" stroke-width="2"`);
  const ring = (x, y, w, a) => t > a ? `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="24" pathLength="1" stroke-dasharray="${go(t, a, a + .4)} 1" ${pen}/>` : '';
  return wall() + tangle(go(t, 4.8, 7.6)) + p.back + desk() + scale(kg, drop) + rect(480, 236, 122, 110, '#fff', edge) + rect(492, 248, 98, 40, INK) + text(541, 277, typed, 27, `${mid} ${bold} fill="${LIME}"`) + keys +
    show(out, sheet(290, mix(330, 298, out), 128, 90, text(12, 30, 'Bill', 22) + text(12, 66, '6.4 kg', 28, bold), -2)) + ring(94, 302, 56, 5) + ring(346, 355, 52, 5.4) + p.front;
}
function rationMachine(u) {
  const drop = go(u, .5, 1), kg = 4.6 * go(u, 1, 1.8), sent = go(u, 2.2, 3.2), print = go(u, 5.6, 6.6);
  const line = (y, a, b, at) => show(go(u, at, at + .3), text(376, y, a, 25) + b);
  return rect(0, -44, 640, 444, PEN) + `<path d="M196 330H372" fill="none" stroke="#fff" stroke-width="6"/><path d="M196 330H372" fill="none" stroke="${LIME}" stroke-width="6" pathLength="1" stroke-dasharray="${sent} 1"/>` +
    group(6, -52, scale(kg, drop), 0, '') .replace('rotate(0)', 'scale(1.28)') +
    (print ? group(388, mix(130, 232, print), rect(0, 0, 180, 132, '#fff', edge) + text(16, 62, 'Bill', 23) + text(16, 98, 'Rice 4.6 kg', 27, bold)) : '') +
    rect(350, 34, 256, 212, '#fff', edge + ' rx="4"') + `<path d="M350 82H606" ${edge}/>` + text(370, 67, 'Billing machine', 25, bold) + `<path d="M372 330V248" fill="none" stroke="${sent === 1 ? LIME : '#fff'}" stroke-width="6"/>` +
    line(120, 'Weight', text(588, 120, '4.6 kg', 25, `${end} ${bold}`), 3.2) + line(162, 'Quota', tick(562, 154), 4.5) + (u > 5.4 ? rect(362, 184, 232, 46, LIME) + text(478, 215, 'Bill ready', 25, `${mid} ${bold}`) : '');
}

/* ---- Content planning ---- */
const note = (x, y, s, w = 118, h = 46, fill = '#fff', rot = 0) => group(x, y, rect(-w / 2, -h / 2, w, h, fill, edge) + text(0, 8, s, 23, `${mid} font-weight="500"`), rot);
const inbox = [['Idea', 92, 60, -5], ['Request', 548, 56, 4], ['Post', 84, 128, 4], ['Idea', 556, 124, -6], ['Request', 98, 196, -3], ['Post', 540, 192, 5], ['Request', 200, 92, 6], ['Idea', 566, 254, -4], ['Post', 80, 262, 3]];
function planByHand(t) {
  const fed = go(t, 5.8, 6.7), n = Math.min(inbox.length, Math.floor(t / .72) + 1), side = Math.sin(t * 5);
  const notes = inbox.slice(0, n).map(([s, x, y, r], i) => { const p = go(t, i * .72, i * .72 + .4); return note(mix(x < 320 ? -80 : 720, x, p), y, s, 118, 46, s === 'Request' ? MARK : '#fff', r + fed * Math.sin(t * 14 + i) * 2); }).join('');
  const p = person({ look: [side * 8 * (1 - fed * .6), -1], mood: mix(.2, -1, go(t, 2.4, 6.2)), shake: fed * Math.sin(t * 22) * 2, left: [158, 336], right: between([478, 336], [372, 98 + Math.sin(t * 9) * 3], fed) });
  return wall() + p.back + desk() + notes + sheet(256, 298, 128, 88, text(64, 58, '?', 46, `${mid} ${hand}`), -1) + p.front;
}
/* name, column and row in the calendar */
const posts = [['Reel', 0, 0], ['Poster', 2, 0], ['Story', 4, 1], ['Video', 1, 2]];
function planTogether(u) {
  const grid = go(u, 5, 5.5), title = u < 2.6 ? 'Next month’s ideas' : u < 5 ? 'Review' : 'Posting schedule';
  let cells = '';
  for (let i = 0; i < 15; i++) cells += rect(48 + i % 5 * 109, 90 + Math.floor(i / 5) * 92, 109, 92, i % 2 ? '#fff' : PAPER, `stroke="${RULE}" stroke-width="2"`) + text(56 + i % 5 * 109, 114 + Math.floor(i / 5) * 92, i + 1, 21, `fill="#4d5568"`);
  const rows = posts.map(([s, c, r], i) => {
    const y = 122 + i * 64, fly = go(u, 5.3 + i * .4, 6 + i * .4), fix = i === 2 && u > 3.2 && u < 4.3, ok = go(u, .5 + i * .45, .8 + i * .45), seen = go(u, 2.7 + i * .4, 3 + i * .4);
    const status = u < 2.6 ? show(ok, tick(236, y) + text(274, y + 8, 'Agreed together', 24)) : show(i === 2 ? go(u, 3.2, 3.4) : seen, (fix ? '' : tick(236, y)) + text(fix ? 236 : 274, y + 8, fix ? 'Needs one change' : 'Reviewed', 24, bold));
    return (grid < 1 ? `<g opacity="${1 - grid}">${status}</g>` : '') + note(mix(128, 102.5 + c * 109, fly), mix(y, 150 + r * 92, fly), s, mix(148, 98, fly), 46, fix ? MARK : fly === 1 ? LIME : '#fff');
  }).join('');
  return windowBox(title, show(grid, cells) + rows);
}

/* Same desk afterwards: clear, calm, one finished sheet */
function calm(u, label, who, words) {
  const sip = go(u, .5, 1.2) * (1 - go(u, 2, 2.6)), h = between([196, 326], [284, 190], sip);
  const p = person({ ...who, look: [mix(5, 0, sip), mix(4, 0, sip)], mood: 1, left: h, right: [452, 336], holds: '' });
  const mug = group(h[0] + 14, h[1] - 26, `<path d="M0 0h34v32a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z" fill="#fff" ${edge}/>`);
  return rect(0, -44, 640, 444, PALE) + clock(.02 + u * .004, label) + p.back + desk() +
    sheet(300, 298, 144, 88, words ? text(14, 32, words[0], 22) + text(14, 68, words[1], 27, bold) : `<path d="M14 24H126M14 66H100" ${pen}/>` + rect(12, 36, 118, 18, MARK) + `<path d="M16 45H116" ${pen}/>`, 2) + mug + p.front;
}

const films = {
  bills: { name: 'Shipping bills', hand: billsByHand, tool: billsTool, cut: 9, last: 17.8, end: 20.6, poster: 7.4, label: '',
    say: [[0, 'Take a bill, find it in the annexure and compare every detail.'], [3.6, 'Here two digits are swapped. That’s easy to miss.'], [5.6, 'Meanwhile the pile keeps growing.'], [9, 'Add the shipping bills.'], [11.1, 'Paste the annexure.'], [12.7, 'Click “Check it now”.'], [14.6, 'It marks every change in yellow. If it can’t read a bill, it asks a person.'], [17.8, 'Done. The pile is gone.']] },
  report: { name: 'Stuffing report', hand: reportByHand, tool: reportTool, cut: 9, last: 16.8, end: 19.6, poster: 7.4, label: 'Under 1 min',
    say: [[0, 'One Excel report mixes all the containers.'], [2.4, 'Each row is retyped into the right list.'], [5.5, 'One slip, and that part starts again.'], [9, 'Drop the Excel file into the tool.'], [11.5, 'It groups the rows by container.'], [14.3, 'It marks anything missing and makes the annexure in Word.'], [16.8, 'Under 1 minute instead of 10–15.']] },
  ration: { name: 'Ration shop scale', alt: 'a shopkeeper types the wrong weight on a bill by hand, then the scale sends the weight to the billing machine and the bill is right.', parts: ['By hand', 'With our machine'], hand: rationByHand, tool: rationMachine, cut: 9, last: 16.8, end: 19.6, poster: 7.4, label: null, who: shopkeeper, words: ['Bill', '4.6 kg'],
    say: [[0, 'The shopkeeper weighs the rice.'], [2.3, 'Then the weight is typed in by hand.'], [4.8, 'The scale says 4.6 kg. The bill says 6.4.'], [9, 'Our scale reads the weight.'], [11.1, 'It goes straight to the machine. Nobody types it.'], [13.4, 'The machine checks the quota and makes the bill.'], [16.8, 'Now the bill matches the scale.']] },
  plan: { name: 'Content planning', alt: 'ideas and requests pile up around a person, then each piece is agreed, reviewed and given a date in a calendar.', parts: ['All at once', 'With a plan'], hand: planByHand, tool: planTogether, cut: 9, last: 17.4, end: 20.2, poster: 7.4, label: null,
    say: [[0, 'Ideas, client requests and posts arrive all at once.'], [3.4, 'It’s hard to see what comes next.'], [5.8, 'And more keep coming.'], [9, 'Agree next month’s ideas together.'], [11.6, 'Review each piece.'], [14, 'Give each one a date.'], [17.4, 'One posting schedule the team works from.']] }
};
let clips = 0;
/* The label is part of the picture, so it changes with the scene */
const tagWidth = { 'By hand': 138, 'All at once': 174, 'With my tool': 212, 'With our machine': 276, 'With a plan': 192 };
const tag = (s, after) => rect(16, -34, tagWidth[s], 48, after ? LIME : '#fff', edge + ' rx="4"') + text(16 + tagWidth[s] / 2, after ? 0 : 2, s, after ? 28 : 31, `${mid} ${after ? 'font-weight="700"' : hand}`);
const names = f => f.parts || ['By hand', 'With my tool'];
const before = (f, t) => f.hand(t) + tag(names(f)[0]), after = (f, u) => f.tool(u) + tag(names(f)[1], true), rest = (f, u) => calm(u, f.label, f.who, f.words) + tag(names(f)[1], true);
/* Scene changes wipe across like the slider at the top of the page */
function frame(f, t) {
  const cuts = [[f.cut, () => after(f, t - f.cut)], [f.last, () => rest(f, t - f.last)]];
  let out = t < f.cut + .6 ? before(f, Math.min(t, f.cut)) : after(f, Math.min(t, f.last) - f.cut);
  if (t >= f.last + .6) return rest(f, t - f.last);
  for (const [at, draw] of cuts) if (t >= at && t < at + .6) {
    const x = 640 * (1 - go(t, at, at + .6)), id = 'cut' + clips++ % 8;
    out += `<clipPath id="${id}"><rect x="${x}" y="-44" width="640" height="444"/></clipPath><g clip-path="url(#${id})">${draw()}</g>` + rect(x - 3, -44, 6, 444, INK);
  }
  return out;
}

/* Plays by itself while on screen and repeats. The corner button and "Pause motion" both stop it. */
const still = () => document.body.classList.contains('still');
document.querySelectorAll('[data-film]').forEach(box => {
  const f = films[box.dataset.film];
  box.innerHTML = `<svg viewBox="0 -44 640 444" role="img" aria-label="${f.name}: ${f.alt || 'a person does the job by hand and gets frustrated, then the tool does it and they relax.'}"></svg>
    <div class="film-bar"><p></p><button type="button" class="square"></button></div>`;
  const svg = box.querySelector('svg'), say = box.querySelector('p'), button = box.querySelector('button');
  let want = !still(), seen = false, running = false, again = false, t = want ? 0 : f.poster, last, drawn = 0;
  function draw() {
    let out = frame(f, t);
    if (again && t < .6) {
      const x = 640 * (1 - go(t, 0, .6));
      out = rest(f, f.end - f.last) + `<clipPath id="again-${box.dataset.film}"><rect x="${x}" y="-44" width="640" height="444"/></clipPath><g clip-path="url(#again-${box.dataset.film})">${out}</g>` + rect(x - 3, -44, 6, 444, INK);
    }
    svg.innerHTML = out;
    const line = f.say.filter(s => s[0] <= t).pop()[1];
    if (say.textContent !== line) say.textContent = line;
  }
  function step(now) {
    if (!running) return;
    t += clamp((now - last) / 1000); last = now;
    if (t >= f.end) { t = 0; again = true; }
    if (now - drawn > 30) { drawn = now; draw(); }
    requestAnimationFrame(step);
  }
  function sync() {
    button.classList.toggle('on', want);
    button.setAttribute('aria-label', `${want ? 'Pause' : 'Play'} the ${f.name.toLowerCase()} video`);
    const run = want && seen;
    if (run && !running) { running = true; last = performance.now(); requestAnimationFrame(step); }
    running = run;
  }
  button.onclick = svg.onclick = () => { want = !want; sync(); };
  document.querySelector('#motion').addEventListener('click', () => { want = !still(); sync(); });
  new IntersectionObserver(e => { seen = e.pop().isIntersecting; sync(); }, { threshold: .4 }).observe(svg);
  box.seek = at => { want = false; t = at; sync(); draw(); };
  draw(); sync();
});

/* ---- The opening: the same person, under the tangle that turns into a clear path ---- */
window.onLine = T => {
  const p = person({ look: [0, -5], mood: mix(-.85, 1, T), left: [176, 326], right: between([372, 98], [464, 326], go(T, .1, .8)) });
  let pile = '';
  for (let i = 0; i < 7; i++) pile += rect(34 + [0, 12, -8, 9, -4, 14, -6][i] * (1 - T), 270 - i * 14, 92, 13, '#fff', edge);
  const mug = `<path d="M474 238h44v38a8 8 0 0 1-8 8h-28a8 8 0 0 1-8-8zM518 248h9a8 8 0 0 1 8 8v6a8 8 0 0 1-8 8h-9" fill="#fff" ${edge}/>`;
  document.querySelector('#who').innerHTML = p.back + rect(4, 284, 632, 140, '#fff', edge) + pile + mug + sheet(270, 300, 100, 80, `<path d="M14 24H84M14 44H70" ${pen}/>`, mix(-9, 0, T)) + p.front;
};
window.onLine(window.lineT || 0);

/* ---- How I think: four still pictures drawn with the same pen ---- */
const think = {
  watch() {
    const p = person({ look: [6, 6], mood: .25, left: [196, 330], right: [404, 262] });
    return `<g transform="translate(-160 -36)">${rect(160, 36, 320, 260, PAPER)}${[70, 106, 142, 178, 214, 250].map(y => `<path d="M160 ${y}H480" stroke="${RULE}" stroke-width="1.5"/>`).join('')}
      <circle cx="430" cy="92" r="32" fill="#fff" ${edge}/><path d="M430 92V70M430 92L444 100" ${edge}/>${p.back}${rect(150, 256, 340, 60, '#fff', edge)}
      ${p.front}${sheet(262, 214, 92, 74, `<path d="M12 20H80M12 36H64M12 52H74" ${pen}/>`, -4)}<path d="M392 248L368 226" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><circle cx="350" cy="210" r="25" fill="#fff" fill-opacity=".75" ${edge}/></g>`;
  },
  logic() {
    const box = (y, s) => rect(196, y, 104, 46, '#fff', edge) + text(248, y + 31, s, 26, `${mid} ${bold}`);
    return rect(0, 0, 320, 260, PAPER) + `<g transform="translate(-118 58) scale(1.02)"><path d="${loops}" ${pen}/></g><path d="M140 130H166M166 130V53H190M166 130H190M166 130V207H190" ${pen}/>` + box(30, 'Match') + box(107, 'Fix') + box(184, 'Ask');
  },
  build() {
    return rect(0, 0, 320, 260, PEN) + rect(34, 30, 252, 200, '#fff', edge + ' rx="4"') + `<path d="M34 78H286" ${edge}/>` + text(52, 63, 'My tool', 27, bold) +
      [104, 138].map(y => tick(54, y) + `<path d="M92 ${y}H${y > 110 ? 226 : 258}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`).join('') + rect(52, 168, 216, 44, LIME, edge + ' rx="4"') + text(160, 199, 'Run', 26, `${mid} ${bold}`) + cursor([196, 196]);
  },
  check() {
    const row = (y, w, mark) => `<path d="M22 ${y}h${w}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` + mark;
    return rect(0, 0, 320, 260, PALE) + sheet(66, 24, 190, 212, row(42, 92, tick(142, 42)) + row(86, 74, tick(142, 86)) + rect(12, 108, 166, 42, MARK) + row(129, 88, text(154, 140, '?', 32, `${mid} font-weight="700"`)) + row(174, 80, tick(142, 174)), -3);
  }
};
document.querySelectorAll('[data-think]').forEach(s => { s.innerHTML = think[s.dataset.think](); });
}
