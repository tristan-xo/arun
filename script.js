{
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const el = (tag, text, cls) => { const n = document.createElement(tag); n.textContent = text; if (cls) n.className = cls; return n; };
let still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Autopilot: turns a messy line into box, port and weight using fixed rules */
function tidy(line) {
  let rest = line.toUpperCase();
  let weight = null;
  const kg = rest.match(/(\d[\d,]*)\s*K(?:GS?|ILOS?)?\b/);
  if (kg) { weight = kg[1]; rest = rest.replace(kg[0], ' '); }
  const nums = rest.match(/\d[\d,]*/g) || [];
  const box = nums[0] || null;
  if (!weight && nums.length > 1) weight = nums[nums.length - 1];
  const words = (rest.match(/[A-Z]{3,}/g) || []).filter(w => w !== 'BOX');
  const port = words.map(w => w[0] + w.slice(1).toLowerCase()).join(' ') || null;
  return [box && box.replace(/,/g, ''), port, weight && Number(weight.replace(/,/g, '')).toLocaleString('en-IN') + ' kg'];
}
const sample = ['bx 101 / chennai...1240KG', 'BOX102 mumbai  860 kgs', 'no.103-Kochi-2115', '104 , CHENNAI ,975 k'];
let lines = [...sample], done = still ? 4 : 1, own = 0;
function paint(fresh) {
  $('#raw').replaceChildren(...lines.map((l, i) => el('li', l, i < done ? 'x' : '')));
  $('#clean').replaceChildren(...lines.map((l, i) => {
    const tr = document.createElement('tr');
    for (const v of i < done ? tidy(l) : ['', '', '']) {
      const td = document.createElement('td');
      if (v === null) td.className = 'ask';
      if (i === fresh) td.append(el('span', v === null ? 'Check by hand' : v)); else td.textContent = v === null ? 'Check by hand' : v;
      tr.append(td);
    }
    return tr;
  }));
}
paint();
setInterval(() => {
  if (still || own || $('#top').classList.contains('off')) return;
  done = (done + 1) % 7;
  if (done < 5) paint(done - 1);
}, 1100);
$('#tidy').onsubmit = e => {
  e.preventDefault();
  const v = $('#mess').value.trim() || $('#mess').placeholder;
  own = 1; lines = [v, ...lines].slice(0, 4); done = 4; paint(0);
  $('#mess').value = '';
};

/* Before and after */
$('#wipe').oninput = e => $('#ba').style.setProperty('--p', e.target.value + '%');

/* Factory */
const jobs = [
  { name: 'Stuffing report', who: 'ARUN', how: 'logic + AI', in: ['Excel report', 'Bill numbers', 'Packages', 'Gross weight', 'HS codes'], out: ['Annexure', 'Sorted by container', 'Gaps marked', 'Totals checked', 'Word file'], steps: ['One daily Excel report mixes shipments from several containers. Retyping it into annexures took 10–15 minutes.', 'Group the rows by container and give each detail a fixed place. Add the extra line some ports need. If something is missing, mark it and never guess.', 'A standalone tool, built using AI but running without it. It makes one annexure per container and checks the totals, in under 1 minute.'] },
  { name: 'Content planning', who: 'ARUN', how: 'plan + people', in: ['Ideas', 'Client requests', 'Draft posts', 'Due dates', 'Costs'], out: ['Ideas agreed', 'Posts reviewed', 'Dates set', 'Cost agreed', 'Schedule ready'], steps: ['FOCOF, a small clothing and content startup, has ideas, client requests and posts to keep track of at once.', 'Settle next month’s ideas as a group first. Then review each piece, and give it a date.', 'A posting schedule the team works from, with deliverables and cost agreed with clients.'] },
  { name: 'Ration shop scale', who: 'TEAM', how: 'scale + software', in: ['QR code', 'Grain', 'Live weight', 'Quota', 'Bluetooth signal'], out: ['Quota checked', 'Weight matched', 'Bill made', 'Stock updated', 'No typing'], steps: ['In ration shops, the weight on the scale and the weight on the bill can differ.', 'If nobody types the weight, nobody can change it. So the scale should talk to the billing machine directly.', 'Our team’s scale sends its reading over Bluetooth, and the machine checks the quota and makes the bill. Built with an ESP32 and a Raspberry Pi.'] }
];
$('#jobs').append(...jobs.map((j, i) => { const b = el('button', j.name); b.type = 'button'; b.onclick = () => run(i); return b; }));
function run(i) {
  const j = jobs[i];
  all('#jobs button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('#who').textContent = j.who; $('#how').textContent = j.how;
  for (const side of ['in', 'out']) $(`.${side} .trk`).replaceChildren(...Array.from({ length: 20 }, (_, k) => el('i', j[side][k % 5])));
  $('#job').replaceChildren(...['The problem', 'The thinking', 'What came out'].map((x, k) => { const n = document.createElement('div'); n.append(el('h3', x), el('p', j.steps[k])); return n; }));
}
run(0);

/* Ask Arun: prepared answers only */
const qa = [
  ['What do you do?', 'I find the slow step in a job, work out the logic, and use AI to build a tool that takes it over.', /what.*(you do|about you)|who are|yourself|introduc/],
  ['Show me proof', 'A daily report at Allcargo Global took 10–15 minutes to retype. With my tool it takes under 1 minute, and team members use it.', /proof|result|example|project|built|tool|achiev|allcargo/],
  ['Can you code?', 'AI writes the code. I work out the logic it has to follow. The finished tools are standalone and run without AI.', /\bcod|program|develop|python|\bai\b|chatgpt|claude/],
  ['What role do you want?', 'An entry-level role in process improvement or operations. Management trainee roles in operations interest me too.', /role|job|looking for|position|hire|want/],
  ['When and where?', 'From May 2027, when my MBA is finished. Chennai is my first choice, and I’m open to other cities and abroad.', /when|where|start|join|notice|locat|relocat|city|chennai|abroad|available/],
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
put(qa[0][0], 'u'); put(qa[0][1]);
$('#qs').append(...qa.slice(1).map(x => { const b = el('button', x[0]); b.type = 'button'; b.onclick = () => reply(x[0], x[1]); return b; }));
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
[$('#top'), $('#factory')].forEach(x => seen.observe(x));
const setMotion = () => { document.body.classList.toggle('still', still); $('#motion').textContent = still ? 'Play motion' : 'Pause motion'; $('#motion').setAttribute('aria-pressed', still); };
$('#motion').onclick = () => { still = !still; setMotion(); };
setMotion();
}
