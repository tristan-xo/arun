{
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const el = (tag, text, cls) => { const n = document.createElement(tag); n.textContent = text; if (cls) n.className = cls; return n; };
let still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Opening: one tangled pen line pulls straight into a clear path */
const N = 1000, W = 560, tau = Math.PI * 2, ns = 'http://www.w3.org/2000/svg';
const clamp = v => Math.min(1, Math.max(0, v)), ease = v => v < .5 ? 4 * v ** 3 : 1 - (2 - 2 * v) ** 3 / 2;
/* The scribble loops its way past every word */
const via = [[8, 200], [8, 200], [92, 96], [250, 66], [398, 108], [300, 200], [180, 130], [80, 236], [122, 330], [300, 250], [430, 170], [372, 262], [250, 320], [408, 340], [552, 200], [552, 200]];
const spline = (p, q, r, s, u) => .5 * (2 * q + (r - p) * u + (2 * p - 5 * q + 4 * r - s) * u * u + (3 * q - p - 3 * r + s) * u ** 3);
const tangle = Array.from({ length: N + 1 }, (_, i) => {
  const t = i / N, at = t * (via.length - 3), k = Math.min(via.length - 4, Math.floor(at)), u = at - k, [p, q, r, s] = via.slice(k, k + 4);
  const size = ease(clamp(Math.min(t, 1 - t) * 9)) * (56 + 20 * Math.sin(tau * 3.3 * t)), turn = tau * 19 * t;
  return [spline(p[0], q[0], r[0], s[0], u) + size * 1.25 * Math.cos(turn), spline(p[1], q[1], r[1], s[1], u) + size * .8 * Math.sin(turn)];
});
const guide = document.createElementNS(ns, 'path');
guide.setAttribute('d', 'M8 70H468a65 65 0 0 1 0 130H92a65 65 0 0 0 0 130H546');
const len = guide.getTotalLength();
const clear = Array.from({ length: N + 1 }, (_, i) => { const p = guide.getPointAtLength(len * i / N); return [p.x, p.y]; });
/* word, where it sits in the tangle, tilt, and where it goes if the job really needs it */
const words = [['Read', 92, 92, -7, 60, 50], ['Copy', 250, 58, 5], ['Retype', 398, 104, 9], ['Wait', 70, 236, 6], ['Check', 252, 214, -5, 230, 180], ['Ask again', 372, 262, -8], ['Recheck', 116, 352, 7], ['Send', 404, 366, -4, 400, 310]];
const nodes = words.map(w => { const t = document.createElementNS(ns, 'text'); t.textContent = w[0]; if (!w[4]) t.setAttribute('class', 'waste'); $('#words').append(t); return t; });
const dots = [[86, 70], [262, 200], [430, 330]].map(p => { const c = document.createElementNS(ns, 'circle'); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); $('#marks').append(c); return c; });
function drawLine(T) {
  let d = '';
  for (let i = 0; i <= N; i++) {
    const p = ease(clamp(T * 1.7 - .7 * i / N)), a = tangle[i], b = clear[i];
    d += `${i ? 'L' : 'M'}${(a[0] + (b[0] - a[0]) * p).toFixed(1)} ${(a[1] + (b[1] - a[1]) * p).toFixed(1)}`;
  }
  $('#line').setAttribute('d', d);
  words.forEach((w, i) => {
    const p = ease(clamp(T * 1.5 - .06 * i)), keep = w[4];
    const x = keep ? w[1] + (w[4] - w[1]) * p : w[1], y = keep ? w[2] + (w[5] - w[2]) * p : w[2] + 26 * p;
    nodes[i].setAttribute('transform', `translate(${x} ${y}) rotate(${w[3] * (1 - p)})`);
    nodes[i].style.opacity = keep ? 1 : clamp(1 - p * 1.8);
  });
  const end = clamp((T - .8) * 5);
  dots.forEach(c => c.setAttribute('r', 8 * end)); $('#tip').style.opacity = end;
  window.lineT = ease(T); if (window.onLine) window.onLine(window.lineT);
}
let T = 0, goal = 0, frame, turn;
function move(to) {
  goal = to; cancelAnimationFrame(frame);
  if (still) { T = to; return drawLine(T); }
  let last = performance.now();
  const tick = now => {
    const step = Math.max(0, now - last) / 1200; last = now;
    T = to ? Math.min(1, T + step) : Math.max(0, T - step);
    drawLine(T);
    if (T !== to) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}
/* Changes every 4 seconds. Waits while paused, hidden or off screen. */
function loop() {
  clearTimeout(turn);
  turn = setTimeout(() => {
    if (!still && !document.hidden && !$('#top').classList.contains('off')) move(goal ? 0 : 1);
    loop();
  }, 4000);
}
drawLine(0);
if (still) move(1);
loop();

/* Before and after */
$('#wipe').oninput = e => $('#ba').style.setProperty('--p', e.target.value + '%');

/* Ask Arun: prepared answers only */
const qa = [
  ['What do you do?', 'I find the slow step in a job, work out the logic, and use AI to build a tool that takes it over.', /what.*(you do|about you)|who are|yourself|introduc/],
  ['Show me proof', 'A daily report at Allcargo Global took 10–15 minutes to retype. With my tool it takes under 1 minute, and team members use it.', /proof|result|example|project|built|tool|achiev|allcargo/],
  ['How do you use AI?', 'AI writes the code. I work out the logic it has to follow. The finished tools are standalone and run without AI.', /\bcod|program|develop|python|\bai\b|chatgpt|claude/],
  ['What role do you want?', 'An entry-level role in process improvement or operations. Management trainee roles in operations interest me too.', /role|job|looking for|position|hire|want/],
  ['When and where?', 'From March 2027. Chennai is my first choice, and I’m open to other cities and abroad.', /when|where|start|join|notice|locat|relocat|city|chennai|abroad|available/],
  ['What have you studied?', 'An MBA in Operations and Finance at the University of Madras, finishing April 2027, after a B.E. in Mechanical Engineering.', /stud|educat|degree|mba|college|qualif|cgpa/]
];
const more = [
  [/skill|excel|power ?bi|software/, 'Process improvement, workflow analysis and logistics documents. Excel at intermediate level, Power BI as a beginner, plus ChatGPT and Claude.'],
  [/experien|intern|work(ed)?\b|focof|logisteed|tvs/, 'I’m an intern at Allcargo Global and a part-time strategist at FOCOF. Before that I interned at Logisteed India and TVS Training and Services.'],
  [/language|tamil|english|hindi/, 'Tamil (fluent), English (advanced) and Hindi (intermediate).'],
  [/contact|email|phone|reach|linkedin|call/, 'Email me at arunkumar.mech.er@gmail.com, or use the LinkedIn button below.'],
  [/^(hi|hello|hey|vanakkam)\b/, 'Hello! Ask me about my work, my studies or the role I’m looking for.']
];
const log = $('#log');
const put = (t, c) => { const p = el('p', t, c); log.append(p); log.scrollTop = log.scrollHeight; return p; };
function reply(q, a) { put(q, 'u'); if (still) return put(a); const p = put('…'); setTimeout(() => { p.textContent = a; log.scrollTop = log.scrollHeight; }, 550); }
/* The chat opens with two answers showing; the rest are buttons */
qa.slice(0, 2).forEach(x => { put(x[0], 'u'); put(x[1]); });
$('#qs').append(...qa.slice(2).map(x => { const b = el('button', x[0]); b.type = 'button'; b.onclick = () => reply(x[0], x[1]); return b; }));
$('#say').onsubmit = e => {
  e.preventDefault();
  const v = $('#q').value.trim(); if (!v) return;
  const t = v.toLowerCase(), hit = more.find(m => m[0].test(t)), main = [qa[5], ...qa].find(x => x[2].test(t));
  reply(v, main ? main[1] : hit ? hit[1] : 'I haven’t prepared an answer for that one. Email me at arunkumar.mech.er@gmail.com and I’ll reply myself.');
  $('#q').value = '';
};

/* Phone menu: a drawer from the right */
const small = matchMedia('(max-width:700px)');
function drawer(open) {
  if (!open && document.body.classList.contains('menu')) {
    document.body.classList.add('closing');
    setTimeout(() => document.body.classList.remove('closing'), 300);
  }
  document.body.classList.toggle('menu', open);
  $('#menu').setAttribute('aria-expanded', open);
  all('body > header, main, footer').forEach(x => { x.inert = open; });
  if (open) $('#shut').focus();
}
$('#menu').onclick = () => drawer(true);
$('#shut').onclick = () => { drawer(false); $('#menu').focus(); };
$('#shade').onclick = () => drawer(false);
all('#links a').forEach(a => a.addEventListener('click', () => drawer(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu')) { drawer(false); $('#menu').focus(); } });
small.addEventListener('change', () => drawer(false));

/* Motion: stops off screen, and with the button */
const seen = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)));
seen.observe($('#top'));
const setMotion = () => { document.body.classList.toggle('still', still); $('#motion').textContent = still ? 'Play motion' : 'Pause motion'; $('#motion').setAttribute('aria-pressed', still); };
$('#motion').onclick = () => { still = !still; setMotion(); };
setMotion();

/* The real tools: phones get the closer recording. Nothing loads until the button is pressed. */
const tool = $('#tool'), clip = $('#tool video');
for (const b of document.querySelectorAll('[data-clip]')) b.onclick = () => {
  $('#tool-name').textContent = b.dataset.name; $('#tool-note').textContent = b.dataset.note;
  const src = `video/${b.dataset.clip}${matchMedia('(max-width:560px)').matches ? '-phone' : ''}.mp4`;
  if (clip.dataset.src !== src) { clip.dataset.src = src; clip.src = src; }
  clip.currentTime = 0; tool.showModal(); clip.play().catch(() => {});
};
$('#tool-shut').onclick = () => tool.close();
tool.onclick = e => { if (e.target === tool) tool.close(); };
tool.addEventListener('close', () => clip.pause());
/* iPhones refuse a video when the host cannot send it in parts. Then download it whole and play that. */
clip.addEventListener('error', async () => {
  const src = clip.dataset.src;
  if (!src || clip.src.startsWith('blob:')) return;
  try {
    const url = URL.createObjectURL(await (await fetch(src)).blob());
    if (clip.dataset.src !== src) return URL.revokeObjectURL(url);
    clip.src = url; if (tool.open) clip.play().catch(() => {});
  } catch { clip.dataset.src = ''; }
});
}
