/* DECI SLP — Admin · Students management */
(function () {
  'use strict';
  const S = window.SLP, P = S.PROGRAM, F = S.fmt, esc = S.esc;
  const ASSETS = '../selfpaced-student-v2/assets/';
  const CFG = window.SLP_ADMIN_CFG || {}; const DECI = CFG.variant === 'deci';
  const $ = (q, r) => (r || document).querySelector(q), $$ = (q, r) => Array.from((r || document).querySelectorAll(q));
  function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 3000); }
  function modal(html, cls) { const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.innerHTML = `<div class="modal ${cls || ''}"><button class="x">×</button>${html}</div>`; bg.onclick = e => { if (e.target === bg || e.target.classList.contains('x')) bg.remove(); }; document.body.appendChild(bg); return bg; }
  function closePops() { $$('.pop,.menu').forEach(p => p.remove()); }
  document.addEventListener('click', e => { if (!e.target.closest('.pop,.menu,.fb,.kebab,#bulkBtn')) closePops(); });

  /* ---------------- data ---------------- */
  let seed = 20261213; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const FIRST = ['Ahmed', 'Mohamed', 'Mariam', 'Nour', 'Youssef', 'Malak', 'Omar', 'Hana', 'Ali', 'Jana', 'Karim', 'Farida', 'Hassan', 'Salma', 'Ziad', 'Laila', 'Adam', 'Habiba', 'Mostafa', 'Rana', 'Seif', 'Nadeen', 'Khaled', 'Judy', 'Peter', 'Mina', 'Rawan', 'Tarek', 'Aya', 'Marwan'];
  const LAST = ['Sabry', 'Mahmoud', 'Wael', 'Yehia', 'Embaby', 'Fathy', 'Mostafa', 'Ibrahim', 'Saeed', 'Nabil', 'Ashraf', 'Gamal', 'Samir', 'Fouad', 'Hamdy', 'Kamal', 'Zaki', 'Hosny', 'Shawky', 'Lotfy'];
  const FEM = ['Mariam', 'Nour', 'Malak', 'Hana', 'Jana', 'Farida', 'Salma', 'Laila', 'Habiba', 'Rana', 'Nadeen', 'Judy', 'Rawan', 'Aya'];
  const GRADES = ['Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9'];
  const GOV = ['Cairo', 'Giza', 'Alexandria', 'Dakahlia', 'Sharqia', 'Qalyubia', 'Gharbia', 'Minya', 'Assiut', 'Sohag', 'Aswan', 'Ismailia'];
  const GROUPS = ['SP-Cairo-A', 'SP-Cairo-B', 'SP-Giza-A', 'SP-Alex-A', 'SP-Delta-A', 'SP-Upper-A'];
  const cw = S.currentWeek();
  const SM = (cw - 1) % 4 === 0 && cw > 1 ? S.currentMonth() - 1 : S.currentMonth(); // month whose progress is shown as status
  const SM_TXT = SM < S.currentMonth() ? `Month ${SM} (validated ${F.d(S.monthRevoke(SM))})` : `Month ${SM}`;

  function gen(i, type) {
    const pr = { strong: [.99, .97, 94], avg: [.93, .84, 82], weak: [.6, .35, 58], ghost: [.25, .08, 40] }[type];
    // weeks unlock one at a time: every week before the student's "frontier" is complete, the frontier is partial, later weeks are locked (0)
    const fr = { strong: () => cw - (rnd() < .25 ? 1 : 0), avg: () => cw - (rnd() < .65 ? 0 : 1), weak: () => 3 + Math.floor(rnd() * 5), ghost: () => 2 + Math.floor(rnd() * 3) }[type]();
    const weeks = [];
    for (let n = 1; n <= cw; n++) {
      if (n < fr) weeks.push({ v: 1, r: 1, q: Math.max(25, Math.min(100, Math.round(pr[2] + (rnd() - .5) * 30))) });
      else if (n === fr) weeks.push({ v: rnd() < .7 ? 1 : 0, r: rnd() < .3 ? 1 : 0, q: null });
      else weeks.push({ v: 0, r: 0, q: null });
    }
    const wopt = { strong: ['live', 'live', 'live', 'rec'], avg: ['live', 'rec', 'late', 'missed'], weak: ['late', 'missed', 'missed', 'rec'], ghost: ['missed'] }[type];
    const webinars = [pick(wopt), pick(wopt)];
    const ex = type === 'ghost' ? (rnd() < .7 ? 'missed' : 35) : Math.max(25, Math.min(100, Math.round(pr[2] + (rnd() - .5) * 26)));
    const first = pick(FIRST), last = pick(LAST);
    const st = { name: first + ' ' + last, id: 'DECI-SP-S-' + (359400 + i), email: (first + '.' + last + (i % 7 ? '' : i)).toLowerCase() + '@deci-self.ischooltech.com', phone: '+20 1' + pick(['0', '1', '2', '5']) + ' ' + Math.floor(100 + rnd() * 899) + ' ' + Math.floor(1000 + rnd() * 8999), gov: pick(GOV), group: pick(GROUPS), gender: FEM.includes(first) ? 'Female' : 'Male', grade: pick(GRADES), track: 'Computer Fundamentals', weeks, webinars, exams: [ex], project: null, bonus: [], badges: [], warnings: [], decision: { type: 'continue' }, reg: new Date(P.start.getTime() - Math.floor(rnd() * 20) * S.DAY) };
    // bonus
    if (type === 'strong') { st.bonus.push({ label: 'Clean sweep', pts: 1, month: 1 }, { label: 'Speedrunner', pts: .5, month: 2 }, { label: 'Bullseye', pts: .5, month: 2 }, { label: 'Deep dive', pts: .5, month: 3 }); }
    if (type === 'avg' && rnd() < .6) st.bonus.push({ label: 'Rewind', pts: .5, month: 2 });
    // badges derived from activity
    const add = (id, d) => st.badges.push({ id, date: d });
    const full = weeks.slice(0, cw - 1).map(w => w.v && w.r);
    let run = 0, best = 0; full.forEach(f => { run = f ? run + 1 : 0; best = Math.max(best, run); });
    if (best >= 8 && type === 'strong' && rnd() < .6) add('unstoppable', '2027-03-12');
    if ((full.slice(0, 4).every(Boolean) || full.slice(4, 8).every(Boolean)) && rnd() < (type === 'strong' ? .8 : .35)) add('cleansweep', '2027-02-05');
    if (weeks.filter(w => w.q === 100).length >= 3) add('bullseye', '2027-02-20');
    if (typeof ex === 'number' && ex >= 85) add('bossbreaker', '2027-03-15');
    if (type === 'strong' && rnd() < .8) add('speedrunner', '2027-01-30');
    if ((type === 'strong' && rnd() < .6) || (type === 'avg' && rnd() < .25)) add('deepdiver', '2027-03-05');
    if ((type !== 'ghost') && rnd() < .3) add('rewind', '2027-03-01');
    if (webinars.filter(w => w === 'live').length === 2 && rnd() < .5) add('micdrop', '2027-02-06');
    if (rnd() < .12) add('carry', '2027-02-28');
    if (rnd() < .06) add('glitch', '2027-02-03');
    if (type === 'weak' && rnd() < .3) add('comeback', '2027-03-19');
    if (st.badges.length >= 3) add('hattrick', '2027-02-28');
    // warnings & decision
    const m1 = S.monthStats(st, 1), m2 = S.monthStats(st, 2);
    if (m1.status === 'risk') st.warnings.push({ date: '2027-02-11', title: `Warning — Month 1 progress at risk (${Math.round(m1.score)}%)` });
    if (m2.status === 'risk') st.warnings.push({ date: '2027-03-18', title: `Warning — Month 2 progress at risk (${Math.round(m2.score)}%)` });
    if (type === 'ghost' && st.warnings.length >= 2 && rnd() < .6) st.decision = { type: 'revoked', date: '2027-03-18', reasons: autoReasons(st) };
    else if (st.warnings.length) st.decision = { type: 'warning', date: st.warnings[st.warnings.length - 1].date, reasons: autoReasons(st) };
    return st;
  }
  function autoReasons(st) {
    const out = [], ms = [1, 2, 3].map(m => S.monthStats(st, m)).filter(m => m && m.done);
    const risk = ms.filter(m => m.status === 'risk');
    if (risk.length >= 2) out.push(`Monthly progress below 70% for ${risk.length} months (${risk.map(m => 'Month ' + m.m + ': ' + Math.round(m.score) + '%').join(', ')}).`);
    else if (risk.length) out.push(`Month ${risk[0].m} progress below 70% (${Math.round(risk[0].score)}%).`);
    if (st.exams[0] === 'missed') out.push('Absent from Exam 1 (Mon 15 Mar) without an accepted excuse.');
    else if (typeof st.exams[0] === 'number' && st.exams[0] < 50) out.push(`Exam 1 score below 50% (${st.exams[0]}%).`);
    const fw = S.frontierWeek(st);
    if (cw - fw >= 3) out.push(`Stuck on Week ${fw} — Weeks ${fw + 1} – ${cw} are released but still locked (${cw - fw} weeks behind).`);
    if (st.webinars.every(w => w === 'missed')) out.push('Missed every live webinar so far.');
    if ((st.warnings || []).length >= 2) out.push(`${st.warnings.length} warnings issued with no improvement afterwards.`);
    return out.length ? out : ['Progress below program requirements.'];
  }

  const P3 = window.SLP_STUDENTS;
  const students = [P3.good, P3.bad, P3.revoked].map(s => ({ ...JSON.parse(JSON.stringify(s)), group: 'SP-Giza-A', reg: new Date('2026-12-20'), gender: s.key === 'good' ? 'Female' : 'Male', grade: { good: 'Grade 6', bad: 'Grade 7', revoked: 'Grade 7' }[s.key], track: 'Computer Fundamentals' }));
  const types = ['strong', 'strong', 'strong', 'strong', 'avg', 'avg', 'avg', 'avg', 'weak', 'weak', 'ghost'];
  for (let i = 0; i < 57; i++) students.push(gen(i, types[Math.floor(rnd() * types.length)]));
  students.forEach((s, i) => { s.n = i + 1; derive(s); });

  function derive(s) {
    const sc = S.computeScore(s); const c = Object.fromEntries(sc.cats.map(x => [x.key, x]));
    const due = s.weeks.slice(0, cw - 1);
    s.d = {
      videos: 100 * due.filter(w => w.v).length / due.length,
      reading: 100 * due.filter(w => w.r).length / due.length,
      webLive: s.webinars.filter(w => w === 'live').length, webPts: c.webinars.earned,
      quiz: due.reduce((a, w) => a + (w.q || 0), 0) / due.length,
      exam: typeof s.exams[0] === 'number' ? s.exams[0] : null,
      project: s.project, total: sc.total, pace: sc.pace * 100, bonus: sc.bonus,
      month: S.monthStats(s, SM), m2: S.monthStats(s, Math.max(1, SM - 1)),
      badges: s.badges.length, warnings: (s.warnings || []).length,
      frontier: S.frontierWeek(s), done: S.weeksCompleted(s)
    };
  }

  /* ---------------- columns ---------------- */
  const pct = (p, ok) => { const c = p >= 90 ? '#12A05C' : p >= 70 ? '#F2B01E' : '#E23B3B'; return `<span class="mini"><i style="--p:${Math.min(100, p)}%;--c:${c}"></i>${Math.round(p)}%</span>`; };
  const DEC = { continue: 'Continue', warning: 'Warning', revoked: 'Revoked' };
  const ST_TXT = { great: 'Great', improve: 'Needs improvement', risk: 'At risk', pending: 'Not started' };
  const COLS = [
    { k: 'decision', l: 'Decision', t: 'cat', g: s => DEC[s.decision.type], r: s => `<span class="tag ${s.decision.type}">${DEC[s.decision.type]}</span>` },
    { k: 'mstatus', l: `Month ${SM} status`, t: 'cat', g: s => ST_TXT[s.d.month.status], r: s => `<span class="tag ${s.d.month.status}">${ST_TXT[s.d.month.status]} · ${Math.round(s.d.month.score)}%</span>`, grp: 'Monthly' },
    { k: 'm2', l: `Month ${Math.max(1, SM - 1)}`, t: 'num', g: s => Math.round(s.d.m2.score), r: s => pct(s.d.m2.score), grp: 'Monthly' },
    { k: 'week', l: 'Current week', t: 'num', g: s => s.d.frontier, r: s => { const behind = cw - s.d.frontier; return `W${s.d.frontier} <small style="color:${behind >= 2 ? '#C42B2B' : behind ? '#A86A00' : '#7A86A8'}">${behind ? behind + ' behind' : 'on time'}</small>`; }, grp: 'Progress criteria' },
    { k: 'videos', l: 'Recorded sessions', t: 'num', g: s => Math.round(s.d.videos), r: s => pct(s.d.videos), grp: 'Progress criteria' },
    { k: 'reading', l: 'Reading content', t: 'num', g: s => Math.round(s.d.reading), r: s => pct(s.d.reading), grp: 'Progress criteria' },
    { k: 'web', l: 'Live webinars', t: 'num', g: s => s.d.webLive, r: s => `${s.d.webLive} / 2 live <small style="color:#7A86A8">· ${F.n(s.d.webPts)} pts</small>`, grp: 'Progress criteria' },
    { k: 'quiz', l: 'Quiz avg', t: 'num', g: s => Math.round(s.d.quiz), r: s => pct(s.d.quiz), grp: 'Progress criteria' },
    { k: 'exam', l: 'Exam 1', t: 'num', g: s => s.d.exam == null ? -1 : s.d.exam, r: s => s.d.exam == null ? '<span class="tag risk nodot">Absent</span>' : pct(s.d.exam), grp: 'Progress criteria' },
    { k: 'project', l: 'Final project', t: 'cat', g: s => s.d.project == null ? 'Not submitted' : 'Submitted', r: s => s.d.project == null ? '<span style="color:#9AA6C2">Due 19 Feb</span>' : s.d.project + '/10', grp: 'Progress criteria' },
    { k: 'total', l: 'Total score', t: 'num', g: s => F.score(s.d.total), r: s => `<b style="color:#16215B">${F.score(s.d.total)}</b><small style="color:#7A86A8"> / 70</small>`, grp: 'Score', cls: 'n' },
    { k: 'pace', l: 'Pace', t: 'num', g: s => Math.round(s.d.pace), r: s => pct(s.d.pace), grp: 'Score' },
    { k: 'badges', l: 'Badges', t: 'badge', g: s => s.d.badges, r: s => s.badges.length ? `<span class="bdgs">${s.badges.slice(0, 4).map(b => S.badgeSVG(b.id, { size: 20 })).join('')}<em>${s.badges.length}</em></span>` : '<span style="color:#9AA6C2">—</span>', grp: 'Score' },
    { k: 'warnings', l: 'Warnings', t: 'num', g: s => s.d.warnings, r: s => s.d.warnings ? `<span class="tag warning nodot">${s.d.warnings}</span>` : '0', cls: 'c' },
    { k: 'group', l: 'Group', t: 'cat', g: s => s.group, r: s => s.group },
    { k: 'gov', l: 'Governorate', t: 'cat', g: s => s.gov, r: s => s.gov },
    { k: 'reg', l: 'Register date', t: 'cat', g: s => F.d(s.reg), r: s => F.dy(s.reg) }
  ];
  if (DECI) {
    const base = COLS.filter(c => !['decision', 'gov', 'group', 'reg', 'pace'].includes(c.k));
    const dec = COLS.find(c => c.k === 'decision'), pace = COLS.find(c => c.k === 'pace');
    COLS.length = 0;
    COLS.push(
      { k: 'gender', l: 'Gender', t: 'cat', g: s => s.gender, r: s => s.gender },
      { k: 'grade', l: 'Grade', t: 'cat', g: s => s.grade, r: s => s.grade },
      { k: 'track', l: 'Track', t: 'cat', g: s => s.track, r: s => `<span class="trk">● ${s.track}</span>` },
      { k: 'gov', l: 'Governorate', t: 'cat', g: s => s.gov, r: s => s.gov },
      { ...pace, l: 'Progress', grp: '' },
      ...base,
      { ...dec, l: 'Status' });
  }
  const COL = Object.fromEntries(COLS.map(c => [c.k, c]));

  /* ---------------- state ---------------- */
  const state = { tab: 'students', q: '', filters: {}, sort: null, sel: new Set(), badge: null };
  function filtered() {
    let out = students.filter(s => {
      if (state.q && !(s.name + s.id + s.email).toLowerCase().includes(state.q.toLowerCase())) return false;
      for (const [k, f] of Object.entries(state.filters)) {
        const v = COL[k].g(s);
        if (f.type === 'cat' && !f.vals.includes(String(v))) return false;
        if (f.type === 'badge') {
          const has = s.badges.map(b => b.id);
          if (f.none && has.length) return false;
          if (!f.none && f.ids.length && !(f.mode === 'all' ? f.ids.every(i => has.includes(i)) : f.ids.some(i => has.includes(i)))) return false;
          if (f.min && has.length < f.min) return false;
        }
        if (f.type === 'num') {
          if (f.op === 'gte' && !(v >= f.a)) return false;
          if (f.op === 'lte' && !(v <= f.a)) return false;
          if (f.op === 'between' && !(v >= f.a && v <= f.b)) return false;
          if (f.op === 'eq' && !(v == f.a)) return false;
        }
      }
      return true;
    });
    if (state.sort) { const c = COL[state.sort.k] || { g: s => s.name }; out.sort((a, b) => { const x = c.g(a), y = c.g(b); return (x > y ? 1 : x < y ? -1 : 0) * state.sort.dir; }); }
    return out;
  }

  /* ---------------- render ---------------- */
  function render() {
    if (DECI) return renderDeci();
    const root = $('#app');
    const counts = { all: students.length, great: 0, improve: 0, risk: 0, warning: 0, revoked: 0 };
    students.forEach(s => { counts[s.d.month.status] = (counts[s.d.month.status] || 0) + 1; if (s.decision.type === 'warning') counts.warning++; if (s.decision.type === 'revoked') counts.revoked++; });
    const withB = students.filter(s => s.badges.length).length;
    root.innerHTML = `
<div class="head"><h1>Students ✦</h1><div class="r"><button class="btn" id="rptAll">Reports ▾</button><button class="btn">Import ▾</button><button class="btn pri">Add student ▾</button></div></div>
<div class="tabs"><button class="${state.tab === 'students' ? 'on' : ''}" data-tab="students">Students <span class="cnt">${students.length}</span></button><button class="${state.tab === 'badges' ? 'on' : ''}" data-tab="badges">🏅 Badges dashboard <span class="cnt">${withB}</span></button></div>
${state.tab === 'students' ? `
<div class="kpis">
 <div class="kpi" data-k="all"><span>All students</span><b>${counts.all}</b><small>Week ${cw} · Month ${S.currentMonth()} · status = ${SM_TXT}</small></div>
 <div class="kpi" data-k="great"><span><i class="d" style="background:#12A05C"></i>Great · Month ${SM}</span><b>${counts.great || 0}</b><small>90%+</small></div>
 <div class="kpi" data-k="improve"><span><i class="d" style="background:#F2B01E"></i>Needs improvement</span><b>${counts.improve || 0}</b><small>70 – 89%</small></div>
 <div class="kpi" data-k="risk"><span><i class="d" style="background:#E23B3B"></i>At risk · Month ${SM}</span><b>${counts.risk || 0}</b><small>below 70%</small></div>
 <div class="kpi" data-k="warning"><span>⚠️ Under warning</span><b>${counts.warning}</b><small>decision = Warning</small></div>
 <div class="kpi" data-k="revoked"><span>⛔ Revoked</span><b>${counts.revoked}</b><small>7-day help-desk access</small></div>
</div>
<div class="panel" id="tblpanel"></div>` : '<div id="bdash"></div>'}`;
    $$('[data-tab]').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; render(); });
    $('#rptAll').onclick = () => toast('Monthly progress report exported (demo).');
    if (state.tab === 'students') {
      $$('.kpi').forEach(k => k.onclick = () => {
        state.filters = {}; const v = k.dataset.k;
        if (['great', 'improve', 'risk'].includes(v)) state.filters.mstatus = { type: 'cat', vals: [ST_TXT[v]] };
        if (v === 'warning' || v === 'revoked') state.filters.decision = { type: 'cat', vals: [DEC[v]] };
        renderTable();
      });
      renderTable();
    } else renderBadges();
  }

  function renderTable() {
    const rows = filtered(); const panel = $('#tblpanel');
    const groups = []; COLS.forEach(c => { const g = c.grp || ''; if (groups.length && groups[groups.length - 1].g === g) groups[groups.length - 1].n++; else groups.push({ g, n: 1 }); });
    const fchips = Object.entries(state.filters).map(([k, f]) => `<span class="fchip"><small>${COL[k].l}</small> ${f.type === 'badge' ? badgeChip(f) : f.type === 'cat' ? esc(f.vals.join(', ')) : ({ gte: '≥ ', lte: '≤ ', eq: '= ', between: '' }[f.op] + f.a + (f.op === 'between' ? ' – ' + f.b : ''))}<button data-rm="${k}">×</button></span>`).join('');
    const selN = state.sel.size;
    const allSel = rows.length && rows.every(s => state.sel.has(s.id));
    panel.innerHTML = `
<div class="toolbar">${DECI ? '' : '<button class="btn">★ Views ▾</button>'}<input class="search" id="q" placeholder="${DECI ? 'Search' : 'Search name, ID or email'}" value="${esc(state.q)}">${DECI ? '<button class="fltbtn" id="fltBtn">⏷ Filter ▾</button>' : ''}
 ${fchips}
 ${Object.keys(state.filters).length ? '<button class="btn" id="clr">Clear filters</button>' : ''}
 <div class="r"><button class="btn" id="bulkBtn" ${selN ? '' : 'disabled'}>Bulk actions ▾</button><button class="btn" id="csv">⤓ Export</button></div></div>
${selN ? `<div class="selbar"><b>${selN}</b> student${selN > 1 ? 's' : ''} selected <button class="btn green" data-bulk="continue">✓ Continue</button><button class="btn amber" data-bulk="warning">⚠ Warning</button><button class="btn red" data-bulk="revoked">⛔ Revoke</button><button class="btn" id="unsel">Clear selection</button></div>` : ''}
<div class="tblw"><table class="grid"><thead>
<tr><th class="grp" colspan="3"></th>${groups.map(g => `<th class="grp" colspan="${g.n}">${g.g}</th>`).join('')}<th class="grp"></th></tr>
<tr><th><input type="checkbox" id="selall" ${allSel ? 'checked' : ''}></th>${DECI ? `<th>Student ID</th><th>Student name ${sortMark('name')}<button class="fb" data-sortname>⇅</button></th>` : `<th>#</th><th>Student ${sortMark('name')}<button class="fb" data-sortname>⇅</button></th>`}
${COLS.map(c => `<th class="${c.cls || ''}">${c.l} ${sortMark(c.k)}<button class="fb ${state.filters[c.k] ? 'on' : ''}" data-f="${c.k}" title="Filter & sort">▼</button></th>`).join('')}<th></th></tr></thead>
<tbody>${rows.map((s, i) => `<tr class="${state.sel.has(s.id) ? 'sel' : ''}" ${DECI ? `data-row="${s.id}"` : ''}><td><input type="checkbox" data-s="${s.id}" ${state.sel.has(s.id) ? 'checked' : ''}></td>${DECI ? `<td>${s.id}</td><td><span class="ava">${s.name.split(' ').map(x => x[0]).join('').slice(0, 2)}</span><a class="sname" data-open="${s.id}">${esc(s.name)}</a></td>` : `<td>${i + 1}</td>
<td><span class="sid">🎓 ${s.id}</span><a class="sname" data-open="${s.id}">${esc(s.name)}</a></td>`}
${COLS.map(c => `<td class="${c.cls || ''}">${c.r(s)}</td>`).join('')}<td><button class="kebab" data-m="${s.id}">⋮</button></td></tr>`).join('') || `<tr><td colspan="${COLS.length + 4}" style="text-align:center;padding:40px;color:#7A86A8">No students match these filters</td></tr>`}</tbody></table></div>
<div class="foot">1–${rows.length} of ${rows.length} items${rows.length !== students.length ? ` (filtered from ${students.length})` : ''}<span style="margin-left:auto">Page 1 of 1</span></div>`;
    $('#q').oninput = e => { state.q = e.target.value; const pos = e.target.selectionStart; renderTable(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); };
    $$('[data-rm]').forEach(b => b.onclick = () => { delete state.filters[b.dataset.rm]; renderTable(); });
    if ($('#clr')) $('#clr').onclick = () => { state.filters = {}; renderTable(); };
    $('#selall').onchange = e => { rows.forEach(s => e.target.checked ? state.sel.add(s.id) : state.sel.delete(s.id)); renderTable(); };
    $$('[data-s]').forEach(c => c.onchange = () => { c.checked ? state.sel.add(c.dataset.s) : state.sel.delete(c.dataset.s); renderTable(); });
    $$('[data-f]').forEach(b => b.onclick = e => { e.stopPropagation(); filterPop(b, b.dataset.f); });
    $('[data-sortname]').onclick = () => { state.sort = { k: 'name', dir: state.sort && state.sort.k === 'name' ? -state.sort.dir : 1 }; renderTable(); };
    $$('[data-open]').forEach(a => a.onclick = () => openReport(byId(a.dataset.open)));
    $$('[data-m]').forEach(b => b.onclick = e => { e.stopPropagation(); rowMenu(b, byId(b.dataset.m)); });
    $$('[data-bulk]').forEach(b => b.onclick = () => decide([...state.sel].map(byId), b.dataset.bulk));
    if ($('#unsel')) $('#unsel').onclick = () => { state.sel.clear(); renderTable(); };
    $('#bulkBtn').onclick = e => { e.stopPropagation(); if (!state.sel.size) return; menu(e.target, [['✓ Continue', () => decide([...state.sel].map(byId), 'continue')], ['⚠ Send warning', () => decide([...state.sel].map(byId), 'warning')], ['⛔ Revoke', () => decide([...state.sel].map(byId), 'revoked')], null, ['📄 Send progress report', () => toast(`Report sent to ${state.sel.size} student(s) (demo).`)]]); };
    $('#csv').onclick = () => exportCSV(rows);
    if (DECI) {
      $$('[data-row]').forEach(tr => tr.onclick = e => { if (e.target.closest('input,button,a')) return; openReport(byId(tr.dataset.row)); });
      $('#fltBtn').onclick = e => { e.stopPropagation(); const btn = e.currentTarget; menu(btn, COLS.map(c => [`${state.filters[c.k] ? '● ' : ''}${c.l}`, () => filterPop(btn, c.k)])); };
      const sub = $('#subcount'); if (sub) sub.textContent = `${rows.length} student${rows.length === 1 ? '' : 's'} match the current filters · click a row for the full profile`;
    }
  }
  const byId = id => students.find(s => s.id === id);
  function badgeChip(f) {
    if (f.none) return 'No badges';
    const names = f.ids.map(i => S.BADGE[i].name);
    const t = names.length ? (names.length > 2 ? names.slice(0, 2).join(', ') + ' +' + (names.length - 2) : names.join(f.mode === 'all' ? ' & ' : ' or ')) : '';
    return esc([t, f.min ? f.min + '+ badges' : ''].filter(Boolean).join(' · '));
  }
  function sortMark(k) { return state.sort && state.sort.k === k ? `<span class="srt">${state.sort.dir > 0 ? '▲' : '▼'}</span>` : ''; }

  function filterPop(btn, k) {
    closePops(); const c = COL[k], r = btn.getBoundingClientRect(); const p = document.createElement('div'); p.className = 'pop';
    p.style.top = (r.bottom + 6) + 'px'; p.style.left = Math.min(window.innerWidth - 270, r.left - 100) + 'px';
    const f = state.filters[k];
    let body = '';
    if (c.t === 'badge') {
      const cnt = id => students.filter(s => s.badges.some(b => b.id === id)).length;
      const sel = f ? f.ids : [];
      p.classList.add('wide');
      body = `<div class="seg"><button data-mode="any" class="${!f || f.mode !== 'all' ? 'on' : ''}">Has any selected</button><button data-mode="all" class="${f && f.mode === 'all' ? 'on' : ''}">Has all selected</button></div>
<input class="inp" placeholder="Search badges" id="fs">
<div class="list"><label><input type="checkbox" id="fnone" ${f && f.none ? 'checked' : ''}> <b>No badges yet</b><small>${students.filter(s => !s.badges.length).length}</small></label>
${S.BADGES.map(b => `<label data-v="${b.name}"><input type="checkbox" value="${b.id}" ${sel.includes(b.id) ? 'checked' : ''}> ${S.badgeSVG(b.id, { size: 20 })} ${b.name}<small>${cnt(b.id)}</small></label>`).join('')}</div>
<div style="display:flex;align-items:center;gap:8px;font-size:12.5px">Minimum number of badges <select id="fmin" style="width:auto">${[0, 1, 2, 3, 5, 7, 10].map(n => `<option value="${n}" ${f && f.min == n ? 'selected' : ''}>${n ? n + '+' : 'Any'}</option>`).join('')}</select></div>`;
    } else if (c.t === 'cat') {
      const vals = {}; students.forEach(s => { const v = String(c.g(s)); vals[v] = (vals[v] || 0) + 1; });
      const keys = Object.keys(vals).sort();
      body = `<input class="inp" placeholder="Search values" id="fs"><div class="list">${`<label><input type="checkbox" id="fall" ${!f ? 'checked' : ''}> <b>(Select all)</b></label>`}${keys.map(v => `<label data-v="${esc(v)}"><input type="checkbox" value="${esc(v)}" ${!f || f.vals.includes(v) ? 'checked' : ''}> ${esc(v)}<small>${vals[v]}</small></label>`).join('')}</div>`;
    } else {
      body = `<select id="fop"><option value="gte">Greater than or equal (≥)</option><option value="lte">Less than or equal (≤)</option><option value="between">Between</option><option value="eq">Equals</option></select><div class="row2"><input class="inp" id="fa" type="number" placeholder="Value" value="${f ? f.a : ''}"><input class="inp" id="fbv" type="number" placeholder="and" value="${f && f.b != null ? f.b : ''}"></div>
<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:8px">${(k === 'week' ? [['On time', 'gte', cw], ['1+ behind', 'lte', cw - 1], ['3+ behind', 'lte', cw - 3]] : k === 'total' ? [['≥ 20', 'gte', 20], ['< 10', 'lte', 9.99]] : k === 'web' || k === 'badges' || k === 'warnings' ? [['= 0', 'eq', 0], ['≥ 1', 'gte', 1], ['≥ 2', 'gte', 2]] : [['< 70%', 'lte', 69], ['70–89%', 'between', 70, 89], ['≥ 90%', 'gte', 90]]).map(q => `<button class="btn" style="padding:3px 8px;font-size:12px" data-q='${JSON.stringify(q)}'>${q[0]}</button>`).join('')}</div>`;
    }
    p.innerHTML = `<div class="srow"><button data-sd="1">${c.t === 'cat' ? 'Sort A → Z ▲' : c.t === 'badge' ? 'Fewest first ▲' : 'Low → High ▲'}</button><button data-sd="-1">${c.t === 'cat' ? 'Sort Z → A ▼' : c.t === 'badge' ? 'Most first ▼' : 'High → Low ▼'}</button></div>${body}<div class="acts"><button class="btn" id="fclear">Clear</button><button class="btn pri" id="fok">Apply</button></div>`;
    document.body.appendChild(p);
    if (f && f.op) $('#fop', p).value = f.op;
    $$('[data-sd]', p).forEach(b => b.onclick = () => { state.sort = { k, dir: +b.dataset.sd }; closePops(); renderTable(); });
    if (c.t === 'badge') {
      $$('[data-mode]', p).forEach(b => b.onclick = () => { $$('[data-mode]', p).forEach(x => x.classList.toggle('on', x === b)); });
      $('#fs', p).oninput = e => $$('.list label[data-v]', p).forEach(l => l.style.display = l.dataset.v.toLowerCase().includes(e.target.value.toLowerCase()) ? '' : 'none');
      $('#fnone', p).onchange = e => { if (e.target.checked) $$('.list label[data-v] input', p).forEach(i => i.checked = false); };
      $$('.list label[data-v] input', p).forEach(i => i.onchange = () => { if (i.checked) $('#fnone', p).checked = false; });
    } else if (c.t === 'cat') {
      $('#fall', p).onchange = e => $$('.list label[data-v] input', p).forEach(i => i.checked = e.target.checked);
      $('#fs', p).oninput = e => $$('.list label[data-v]', p).forEach(l => l.style.display = l.dataset.v.toLowerCase().includes(e.target.value.toLowerCase()) ? '' : 'none');
    } else $$('[data-q]', p).forEach(b => b.onclick = () => { const q = JSON.parse(b.dataset.q); state.filters[k] = { type: 'num', op: q[1], a: q[2], b: q[3] }; closePops(); renderTable(); });
    $('#fclear', p).onclick = () => { delete state.filters[k]; closePops(); renderTable(); };
    $('#fok', p).onclick = () => {
      if (c.t === 'badge') {
        const ids = $$('.list label[data-v] input', p).filter(i => i.checked).map(i => i.value), none = $('#fnone', p).checked, min = +$('#fmin', p).value;
        const mode = $('[data-mode].on', p).dataset.mode;
        if (!ids.length && !none && !min) delete state.filters[k]; else state.filters[k] = { type: 'badge', ids, mode, none, min };
      } else if (c.t === 'cat') { const vals = $$('.list label[data-v] input', p).filter(i => i.checked).map(i => i.value); const all = $$('.list label[data-v]', p).length; if (vals.length === all) delete state.filters[k]; else state.filters[k] = { type: 'cat', vals }; }
      else { const a = parseFloat($('#fa', p).value), b = parseFloat($('#fbv', p).value); if (isNaN(a)) delete state.filters[k]; else state.filters[k] = { type: 'num', op: $('#fop', p).value, a, b: isNaN(b) ? null : b }; }
      closePops(); renderTable();
    };
  }
  function menu(anchor, items) {
    closePops(); const r = anchor.getBoundingClientRect(); const m = document.createElement('div'); m.className = 'menu';
    m.style.top = (r.bottom + 4) + 'px'; m.style.left = Math.max(10, r.right - 220) + 'px';
    items.forEach(it => { if (!it) { m.appendChild(document.createElement('hr')); return; } const b = document.createElement('button'); b.innerHTML = it[0]; b.onclick = () => { closePops(); it[1](); }; m.appendChild(b); });
    document.body.appendChild(m);
    const mr = m.getBoundingClientRect(); if (mr.bottom > window.innerHeight) m.style.top = Math.max(10, r.top - mr.height - 4) + 'px';
  }
  function rowMenu(b, s) { menu(b, [['📄 View full report', () => openReport(s)], ['👁 Open student view', () => { const k = ['good', 'bad', 'revoked'].find(x => P3[x].id === s.id); window.open('../selfpaced-student-v2/app.html?s=' + (k || (s.decision.type === 'revoked' ? 'revoked' : s.d.month.status === 'risk' ? 'bad' : 'good')), '_blank'); }], null, ['✓ Continue', () => decide([s], 'continue')], ['⚠ Send warning', () => decide([s], 'warning')], ['⛔ Revoke', () => decide([s], 'revoked')]]); }

  /* ---------------- decisions ---------------- */
  function decide(list, type) {
    if (!list.length) return;
    const one = list.length === 1 ? list[0] : null;
    const reasonsPool = {};
    list.forEach(s => autoReasons(s).forEach(r => { const key = r.replace(/\(.*?\)/g, '').replace(/\d+/g, 'N').trim(); reasonsPool[key] = reasonsPool[key] || { text: one ? r : r.replace(/\s*\(.*?\)/g, ''), n: 0 }; reasonsPool[key].n++; }));
    const title = { continue: '✓ Continue', warning: '⚠ Send warning', revoked: '⛔ Revoke access' }[type];
    const byStatus = {}; list.forEach(s => byStatus[s.d.month.status] = (byStatus[s.d.month.status] || 0) + 1);
    const m = modal(`<h3>${title} — ${one ? esc(one.name) : list.length + ' students'}</h3>
<div class="sumrow">${Object.entries(byStatus).map(([k, v]) => `<span class="tag ${k}">${v} ${ST_TXT[k]}</span>`).join('')}${one ? `<span class="tag nodot pending">Score ${F.score(one.d.total)}/70</span><span class="tag nodot pending">${one.d.warnings} warning(s)</span>` : ''}</div>
${type === 'continue' ? '<p style="margin:0 0 12px;color:#3B4775">The student(s) stay active. Any open warning is cleared and a short “keep going” notification is sent.</p>' : `
<b style="font-size:13px;color:#16215B">Reasons ${type === 'revoked' ? '(shown to the student)' : ''}</b>
<div style="margin:8px 0 12px">${Object.values(reasonsPool).map((r, i) => `<label class="chk"><input type="checkbox" checked data-r="${esc(r.text)}"><span>${esc(r.text)}${!one ? `<small>applies to ${r.n} of ${list.length}</small>` : ''}</span></label>`).join('')}</div>
<textarea class="inp" id="dnote" rows="2" placeholder="Note to the student (optional)"></textarea>`}
${type === 'revoked' ? `<div style="background:#FFF6F6;border:1px solid #F5C2C2;border-radius:12px;padding:10px 12px;margin:12px 0;font-size:13px;color:#8E1E1E">Access is limited to the <b>Help Desk for 7 days</b> (until ${F.wdy(new Date(S.now().getTime() + 7 * S.DAY))}). The student sees the reasons and can appeal.</div>` : ''}
<label class="chk" style="margin-top:10px"><input type="checkbox" id="dsend" ${type !== 'continue' ? 'checked' : ''}><span><b>Send the progress report to the student${list.length > 1 ? 's' : ''}</b><small>Email + in-app notification, with the score breakdown, monthly progress${type === 'revoked' ? ', revocation reasons and appeal steps' : ''}.</small></span></label>
<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px">${one ? '<button class="btn" id="dprev">Preview report</button>' : ''}<button class="btn ${type === 'revoked' ? 'red' : type === 'warning' ? 'amber' : 'green'}" id="dok">Confirm for ${list.length} student${list.length > 1 ? 's' : ''}</button></div>`);
    if ($('#dprev', m)) $('#dprev', m).onclick = () => { const tmp = JSON.parse(JSON.stringify(one)); tmp.decision = { type, date: S.now().toISOString().slice(0, 10), reasons: $$('[data-r]', m).filter(i => i.checked).map(i => i.dataset.r), note: ($('#dnote', m) || {}).value }; openReport(tmp, true); };
    $('#dok', m).onclick = () => {
      const reasons = $$('[data-r]', m).filter(i => i.checked).map(i => i.dataset.r); const note = ($('#dnote', m) || {}).value || '';
      const date = S.now().toISOString().slice(0, 10);
      list.forEach(s => {
        const own = one ? reasons : autoReasons(s).filter(r => reasons.some(x => r.replace(/\s*\(.*?\)/g, '') === x || r === x));
        if (type === 'continue') s.decision = { type: 'continue' };
        else { s.decision = { type, date, reasons: own.length ? own : reasons, note }; if (type === 'warning') s.warnings.push({ date, title: 'Warning — ' + (own[0] || reasons[0] || 'progress below requirements') }); }
        derive(s);
      });
      const sent = $('#dsend', m).checked; m.remove(); state.sel.clear(); render();
      toast(`${title.slice(2)} applied to ${list.length} student${list.length > 1 ? 's' : ''}${sent ? ' · report sent' : ''}.`);
    };
  }

  function openReport(s, preview) {
    const m = modal(`<div class="bar-top">${preview ? '<span class="tag warning nodot" style="margin-right:auto">Preview — not sent yet</span>' : ''}<button class="btn" id="rprint">🖨 Print / PDF</button><button class="btn pri" id="rsend">✉ Send to student</button></div>${S.renderReport(s, ASSETS)}`, 'wide');
    $('#rprint', m).onclick = () => window.print();
    $('#rsend', m).onclick = () => { toast('Report sent to ' + s.email); m.remove(); };
  }

  function exportCSV(rows) {
    const head = ['ID', 'Name', 'Email', ...COLS.map(c => c.l)];
    const lines = [head, ...rows.map(s => [s.id, s.name, s.email, ...COLS.map(c => c.g(s))])].map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(','));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' })); a.download = 'slp_students_filtered.csv'; a.click();
  }

  /* ---------------- badges dashboard ---------------- */
  function renderBadges() {
    const el = $('#bdash'); const N = students.length;
    const holders = id => students.filter(s => s.badges.some(b => b.id === id));
    const withB = students.filter(s => s.badges.length);
    const total = students.reduce((a, s) => a + s.badges.length, 0);
    const ranked = S.BADGES.map(b => ({ b, n: holders(b.id).length })).sort((x, y) => y.n - x.n);
    const buckets = [['0', s => s.badges.length === 0], ['1–2', s => s.badges.length >= 1 && s.badges.length <= 2], ['3–5', s => s.badges.length >= 3 && s.badges.length <= 5], ['6–9', s => s.badges.length >= 6 && s.badges.length <= 9], ['10+', s => s.badges.length >= 10]].map(([l, f]) => [l, students.filter(f).length]);
    const maxB = Math.max(...buckets.map(b => b[1]), 1);
    const top = students.slice().sort((a, b) => b.badges.length - a.badges.length || b.d.total - a.d.total).slice(0, 6);
    el.innerHTML = `<div class="kpis" style="grid-template-columns:repeat(4,1fr)">
<div class="kpi"><span>Students with at least 1 badge</span><b>${withB.length} <small>/ ${N}</small></b><small>${Math.round(100 * withB.length / N)}% of students</small></div>
<div class="kpi"><span>Badges awarded</span><b>${total}</b><small>across 16 badge types</small></div>
<div class="kpi"><span>Average per student</span><b>${F.n(total / N, 1)}</b><small>${F.n(total / Math.max(1, withB.length), 1)} among badge holders</small></div>
<div class="kpi"><span>Most earned</span><b style="font-size:18px;margin-top:6px">${ranked[0].b.name}</b><small>${ranked[0].n} students · least: ${ranked[ranked.length - 1].b.name} (${ranked[ranked.length - 1].n})</small></div></div>
<div class="two"><div class="panel p"><h3>Students by number of badges</h3><div class="dist">${buckets.map(([l, n]) => `<div><b>${n}</b><i style="height:${120 * n / maxB}px"></i>${l} badges</div>`).join('')}</div></div>
<div class="panel p"><h3>Top badge collectors</h3><ul class="lb">${top.map((s, i) => `<li><span style="width:18px;color:#7A86A8">${i + 1}</span><b>${esc(s.name)}</b><span class="bdgs">${s.badges.slice(0, 6).map(b => S.badgeSVG(b.id, { size: 22 })).join('')}</span><span class="r"><b>${s.badges.length}</b> badges · ${F.score(s.d.total)} pts</span></li>`).join('')}</ul></div></div>
<div class="panel p"><h3>All badges <span style="font-weight:400;color:#7A86A8;font-size:12.5px">— click a badge to see who has it</span></h3><div class="bgrid">${S.BADGES.map(b => { const n = holders(b.id).length; return `<div class="bcard" data-b="${b.id}">${S.badgeSVG(b.id, { size: 50, locked: !n })}<div><div style="display:flex;justify-content:space-between;align-items:baseline"><b>${b.name}</b><span class="cnt">${n}</span></div><small>${b.desc}</small><div class="bar"><i style="width:${100 * n / N}%"></i></div><small>${Math.round(100 * n / N)}% of students</small></div></div>`; }).join('')}</div></div>`;
    $$('.bcard').forEach(c => c.onclick = () => {
      const b = S.BADGE[c.dataset.b], hs = holders(b.id);
      const m = modal(`<div style="display:flex;gap:14px;align-items:center">${S.badgeSVG(b.id, { size: 70 })}<div><h3>${b.name}</h3><div style="color:#7A86A8">${b.desc}</div><div style="margin-top:6px"><span class="tag great nodot">${hs.length} students (${Math.round(100 * hs.length / N)}%)</span></div></div></div>
<ul class="lb" style="margin-top:14px;max-height:340px;overflow:auto">${hs.map(s => `<li><b>${esc(s.name)}</b><span style="color:#7A86A8;font-size:12px">${s.id}</span><span class="r">Earned ${F.d(new Date(s.badges.find(x => x.id === b.id).date))}</span></li>`).join('') || '<li style="color:#7A86A8">No students yet</li>'}</ul>
<div style="text-align:right;margin-top:12px"><button class="btn pri" id="fb">Filter students table</button></div>`);
      $('#fb', m).onclick = () => { m.remove(); state.filters.badges = { type: 'badge', ids: [b.id], mode: 'any', none: false, min: 0 }; state.tab = 'students'; if (DECI) location.hash = 'students'; render(); };
    });
  }

  /* ---------------- DECI dashboard variant ---------------- */
  function renderDeci() {
    const page = state.tab = (location.hash.slice(1) || 'students');
    $$('.dnav a').forEach(a => a.classList.toggle('on', a.dataset.p === page));
    const root = $('#app');
    const counts = { great: 0, improve: 0, risk: 0, warning: 0, revoked: 0 };
    students.forEach(s => { counts[s.d.month.status] = (counts[s.d.month.status] || 0) + 1; if (s.decision.type !== 'continue') counts[s.decision.type]++; });
    const kpis = `<div class="kpis">
 <div class="kpi" data-k="all"><span>All students</span><b>${students.length}</b><small>Week ${cw} · Month ${S.currentMonth()} · status = ${SM_TXT}</small></div>
 <div class="kpi" data-k="great"><span><i class="d" style="background:#12A05C"></i>Great · Month ${SM}</span><b>${counts.great}</b><small>90%+</small></div>
 <div class="kpi" data-k="improve"><span><i class="d" style="background:#F2B01E"></i>Needs improvement</span><b>${counts.improve}</b><small>70 – 89%</small></div>
 <div class="kpi" data-k="risk"><span><i class="d" style="background:#E23B3B"></i>At risk · Month ${SM}</span><b>${counts.risk}</b><small>below 70%</small></div>
 <div class="kpi" data-k="warning"><span>⚠️ Under warning</span><b>${counts.warning}</b><small>status = Warning</small></div>
 <div class="kpi" data-k="revoked"><span>⛔ Revoked</span><b>${counts.revoked}</b><small>7-day help-desk access</small></div></div>`;
    const kpiClicks = () => $$('.kpi').forEach(k => k.onclick = () => {
      state.filters = {}; const v = k.dataset.k;
      if (['great', 'improve', 'risk'].includes(v)) state.filters.mstatus = { type: 'cat', vals: [ST_TXT[v]] };
      if (v === 'warning' || v === 'revoked') state.filters.decision = { type: 'cat', vals: [DEC[v]] };
      if (location.hash !== '#students') location.hash = 'students'; else renderTable();
    });
    if (page === 'students') {
      root.innerHTML = `<h2 class="dh">Students</h2><p class="dsub" id="subcount"></p>${kpis}<div class="panel dpanel" id="tblpanel"></div>`;
      kpiClicks(); renderTable();
    } else if (page === 'dashboard') {
      root.innerHTML = `<h2 class="dh">Dashboard</h2><p class="dsub">${P.cohort} · ${P.name} ${P.level} · Week ${cw} of 20</p>${kpis}
<div class="two"><div class="panel p"><h3>${SM_TXT} status by governorate</h3>${govTable()}</div><div class="panel p"><h3>Weekly progress — where students are</h3>${weekDist()}</div></div>
<h3 class="dh" style="font-size:18px;margin-top:6px">Badges</h3><div id="bdash"></div>`;
      kpiClicks(); renderBadges();
    } else if (page === 'support') {
      const tk = [['T-21877', 'Youssef Adel', 'Video won’t play', 'Open', '10 Mar'], ['T-22014', 'Omar Khaled', 'Appeal revocation decision', 'Open', '19 Mar'], ['T-21950', 'Nour Fathy', 'Exam room access', 'In progress', '20 Mar'], ['T-21802', 'Ali Saeed', 'Week locked — finished but not unlocking', 'In progress', '17 Mar'], ['T-20431', 'Mariam Hassan', 'Quiz not submitting', 'Resolved', '2 Feb']];
      root.innerHTML = `<h2 class="dh">Customer Support</h2><p class="dsub">Tickets from self-learning students</p><div class="panel dpanel"><table class="grid" style="min-width:0"><thead><tr><th>Ticket</th><th>Student</th><th>Category</th><th>Created</th><th>Status</th></tr></thead><tbody>${tk.map(t => `<tr><td>${t[0]}</td><td>${t[1]}</td><td>${t[2]}${t[2].startsWith('Appeal') ? ' <span class="tag revoked nodot">Revoke appeal</span>' : ''}</td><td>${t[4]}</td><td><span class="tag ${t[3] === 'Resolved' ? 'continue' : t[3] === 'Open' ? 'pending' : 'warning'}">${t[3]}</span></td></tr>`).join('')}</tbody></table></div>`;
    } else if (page === 'reports') {
      const sent = students.filter(s => s.decision.type !== 'continue');
      root.innerHTML = `<h2 class="dh">Reports</h2><p class="dsub">Progress reports sent to students with a warning or revoke decision</p>
<div class="panel dpanel"><div class="toolbar"><button class="btn pri" id="mrep">⤓ Export monthly progress report</button></div><table class="grid" style="min-width:0"><thead><tr><th>Student ID</th><th>Student name</th><th>Decision</th><th>Date</th><th>Reasons</th><th></th></tr></thead><tbody>${sent.map(s => `<tr><td>${s.id}</td><td>${esc(s.name)}</td><td><span class="tag ${s.decision.type}">${DEC[s.decision.type]}</span></td><td>${s.decision.date ? F.dy(new Date(s.decision.date)) : '—'}</td><td style="white-space:normal;max-width:420px;font-size:12.5px;color:#5B6789">${esc((s.decision.reasons || [])[0] || '')}${(s.decision.reasons || []).length > 1 ? ` +${s.decision.reasons.length - 1} more` : ''}</td><td><button class="btn" data-open="${s.id}">View report</button></td></tr>`).join('')}</tbody></table></div>`;
      $$('[data-open]').forEach(b => b.onclick = () => openReport(byId(b.dataset.open)));
      $('#mrep').onclick = () => toast('Monthly progress report exported (demo).');
    }
  }
  function govTable() {
    const g = {}; students.forEach(s => { g[s.gov] = g[s.gov] || { great: 0, improve: 0, risk: 0, n: 0 }; g[s.gov][s.d.month.status] = (g[s.gov][s.d.month.status] || 0) + 1; g[s.gov].n++; });
    return `<ul class="lb">${Object.entries(g).sort((a, b) => b[1].n - a[1].n).slice(0, 7).map(([k, v]) => `<li><b style="width:110px">${k}</b><span class="stack">${['great', 'improve', 'risk'].map(x => `<i class="${x}" style="flex:${v[x] || 0}"></i>`).join('')}</span><span class="r">${v.n}</span></li>`).join('')}</ul>`;
  }
  function weekDist() {
    const c = {}; students.forEach(s => { const b = cw - s.d.frontier; const k = b === 0 ? 'On time' : b === 1 ? '1 week behind' : b <= 3 ? '2–3 weeks behind' : '4+ weeks behind'; c[k] = (c[k] || 0) + 1; });
    const keys = ['On time', '1 week behind', '2–3 weeks behind', '4+ weeks behind'], mx = Math.max(...keys.map(k => c[k] || 0), 1);
    return `<div class="dist">${keys.map((k, i) => `<div><b>${c[k] || 0}</b><i style="height:${110 * (c[k] || 0) / mx}px;background:${['#12A05C', '#F2B01E', '#FF8A1F', '#E23B3B'][i]}"></i>${k}</div>`).join('')}</div><p style="font-size:12px;color:#7A86A8;margin:8px 0 0">Weeks unlock one at a time, so a student stays on a week until it is finished.</p>`;
  }
  if (DECI) window.addEventListener('hashchange', () => { state.sel.clear(); render(); });

  render();
})();
