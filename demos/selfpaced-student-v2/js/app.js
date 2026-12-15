/* DECI SLP — student demo app (hash router, no framework) */
(function () {
  'use strict';
  const S = window.SLP, P = S.PROGRAM, F = S.fmt, esc = S.esc, I = window.SLP_ICONS;
  const params = new URLSearchParams(location.search);
  const key = ['good', 'bad', 'revoked'].includes(params.get('s')) ? params.get('s') : 'good';
  const ST = window.SLP_STUDENTS[key];
  const REVOKED = ST.decision.type === 'revoked';
  const REV_DATE = REVOKED ? new Date(ST.decision.date + 'T12:00:00+02:00') : null;
  const REV_END = REVOKED ? new Date(new Date(ST.decision.date + 'T23:59:00+02:00').getTime() + P.revokeGraceDays * S.DAY) : null;
  const state = { month: null, contentMonth: null, help: 'tickets', badgeFilter: 'all', exam: null, username: false, project: null };

  /* ---------- helpers ---------- */
  function icon(name, size, cls) {
    const d = I[name]; if (!d) return '';
    return `<svg class="ic ${cls || ''}" viewBox="${d.vb}" width="${size || 24}" height="${size || 24}" aria-hidden="true">${d.inner}</svg>`;
  }
  const examIcon = (s) => `<svg class="ic" viewBox="0 0 24 24" width="${s || 24}" height="${s || 24}"><rect x="4" y="3" width="13" height="18" rx="2.5" fill="#056FEC"/><rect x="7.5" y="1.8" width="6" height="3.4" rx="1.2" fill="#FFBB1C"/><path d="M7 9h7M7 12.5h5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="17" cy="16.5" r="5" fill="#FFBB1C"/><path d="M17 14v2.7l1.7 1" stroke="#16215B" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>`;
  const $ = (q, r) => (r || document).querySelector(q);
  const $$ = (q, r) => Array.from((r || document).querySelectorAll(q));
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2800); }
  function modal(html, cls) {
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal ${cls || ''}"><button class="x" aria-label="Close">×</button>${html}</div>`;
    bg.addEventListener('click', e => { if (e.target === bg || e.target.classList.contains('x')) bg.remove(); });
    document.body.appendChild(bg); return bg;
  }
  function parts(ms) { ms = Math.max(0, ms); return { d: Math.floor(ms / S.DAY), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }; }
  const pad = n => String(n).padStart(2, '0');
  const cls = p => p >= 90 ? 'great' : p >= 70 ? 'improve' : 'risk';
  function weekPct(n) { const w = ST.weeks[n - 1]; if (!w) return 0; return Math.round(100 * ((w.v || 0) + (w.r || 0) + (w.q != null ? 1 : 0)) / 3); }
  function nextWebinar() { const t = S.now(); return P.webinars.find(w => w.at.getTime() + w.mins * 6e4 > t); }

  /* ---------- shell ---------- */
  const NAV = [
    { r: 'content', l: 'Content', i: 'portfolio-on' },
    { r: 'journey', l: 'Learning Journey', i: 'journey-on' },
    { r: 'webinars', l: 'Webinars', i: 'online-session' },
    { r: 'exams', l: 'Exams', i: '__exam', isNew: true },
    { r: 'projects', l: 'Projects', i: 'project-on' },
    { r: 'help', l: 'Help Desk', i: 'help-desk' },
    { r: 'profile', l: 'Profile', i: 'profile' }
  ];
  function allowed(r) { return !REVOKED || r === 'help' || r === 'revoked'; }

  function shell() {
    const sc = S.computeScore(ST);
    document.body.innerHTML = `
<aside class="side" id="side">
  <button class="toggle" id="tgl" aria-label="Toggle menu">${icon('menu', 24)}<span class="lbl">Menu</span><span class="chev">${icon('arrow-forward-ios', 14)}</span></button>
  ${REVOKED ? `<a class="nav-i" data-r="revoked" href="#revoked"><svg class="ic" viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="10" fill="#E23B3B"/><path d="M12 6.5v7M12 16.8v.4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg><span class="lbl">Revocation notice</span></a>` : ''}
  ${NAV.map(n => `<a class="nav-i ${allowed(n.r) ? '' : 'locked'}" data-r="${n.r}" href="#${n.r}" data-tip="${n.l}">${n.i === '__exam' ? examIcon(24) : icon(n.i, 24)}<span class="lbl">${n.l}</span>${n.isNew ? '<span class="new">NEW</span>' : ''}</a>`).join('')}
  <a class="nav-i logout" href="index.html" data-tip="Logout"><svg class="ic" viewBox="${I.logout.vb}" width="24" height="24" style="color:#C42B2B">${I.logout.inner}</svg><span class="lbl">Logout</span></a>
</aside>
<div class="main">
  <div class="topwrap">
    <header class="topbar">
      <div class="logos">
        <img class="mcit" src="assets/mcit.png" alt="Ministry of Communications and Information Technology">
        <img class="deci" src="assets/deci.png" alt="Digital Egypt Cubs">
        <svg class="ischool" viewBox="${I['ischool-main'].vb}" height="26" style="width:auto;height:26px">${I['ischool-main'].inner}</svg>
        <span class="sep"></span>
        ${S.slpLogo(42)}
      </div>
      <div class="top-r">
        <span class="lvl" title="Your current program level"><b>1</b>${P.level} · ${P.name}</span>
        ${REVOKED ? '' : `<a class="score-chip" href="#journey" title="Total score">★ ${F.score(sc.total)} pts · ${ST.badges.length} badges</a>`}
        <button class="bell" id="bell" aria-label="Notifications">${icon('bell', 24)}${ST.notifications.length ? `<span class="dot">${ST.notifications.length}</span>` : ''}</button>
        <span class="lang">عربي</span>
        <div class="user"><img src="assets/avatar.png" alt=""><div><b>${esc(ST.name)}</b><span>${ST.id}</span></div></div>
      </div>
    </header>
    ${REVOKED ? `<div class="revoke-strip">⛔ <span><b>Your access has been revoked</b> on ${F.wd(REV_DATE)}. Only the Help Desk is available until ${F.wd(REV_END)}, 11:59 PM.</span><a href="#revoked" style="color:#A61F1F;font-weight:700">See reasons</a><span class="cd" id="revcd"></span></div>`
      : `<div class="webistrip">${icon('live-session', 24)} Next Webinar <span class="cd" id="wcd"></span><button class="join" id="wjoin" disabled>Join</button><small id="wjoinnote"></small></div>`}
  </div>
  <main class="view" id="view"></main>
</div>
<div class="demo-switch"><span>Demo</span>
  <a href="?s=good${location.hash}" class="${key === 'good' ? 'on' : ''}"><i style="background:#12A05C"></i>Good</a>
  <a href="?s=bad${location.hash}" class="${key === 'bad' ? 'on' : ''}"><i style="background:#F2B01E"></i>At risk</a>
  <a href="?s=revoked${location.hash}" class="${key === 'revoked' ? 'on' : ''}"><i style="background:#E23B3B"></i>Revoked</a>
  <span class="sep"></span><a href="../selfpaced-deci-dashboard/index.html#students" target="_blank">Executive view ↗</a><span class="sep"></span><a href="../selfpaced-admin/index.html" target="_blank">Admin ↗</a>
</div>`;
    let navOpen = false; try { navOpen = localStorage.getItem('slpNav') === '1'; } catch (e) { }
    const setNav = o => { document.body.classList.toggle('nav-open', o); $('#side').classList.toggle('open', o); try { localStorage.setItem('slpNav', o ? '1' : '0'); } catch (e) { } };
    setNav(navOpen);
    $('#tgl').onclick = () => setNav(!document.body.classList.contains('nav-open'));
    $('#bell').onclick = e => { e.stopPropagation(); toggleNotif(); };
    document.addEventListener('click', e => { const p = $('.notif-pop'); if (p && !p.contains(e.target)) p.remove(); });
    $$('.nav-i').forEach(a => {
      a.addEventListener('mouseenter', () => { if ($('#side').classList.contains('open')) return; const t = document.createElement('div'); t.className = 'nav-tip'; t.textContent = a.dataset.tip || a.textContent.trim(); t.style.top = (a.getBoundingClientRect().top + 10) + 'px'; document.body.appendChild(t); a._tip = t; });
      a.addEventListener('mouseleave', () => a._tip && a._tip.remove());
      a.addEventListener('click', e => { if (a.classList.contains('locked')) { e.preventDefault(); toast('Access removed after revocation — only the Help Desk is open until ' + F.wd(REV_END) + '.'); } });
    });
    if (!REVOKED) $('#wjoin').onclick = () => openJoin(nextWebinar());
    tick(); setInterval(tick, 1000);
  }

  function toggleNotif() {
    const old = $('.notif-pop'); if (old) { old.remove(); return; }
    const ico = { risk: '!', warn: '⏳', info: 'i', badge: '🏅' };
    const p = document.createElement('div'); p.className = 'notif-pop';
    p.innerHTML = `<h4>Notifications <span class="muted" style="font-weight:400;font-size:12px">${ST.notifications.length} new</span></h4>` +
      ST.notifications.map(n => `<div class="notif ${n.type}"><span class="ni">${ico[n.type]}</span><div><b>${esc(n.title)}</b><p>${esc(n.body)}</p></div><time>${n.when}</time></div>`).join('');
    document.body.appendChild(p);
  }

  function tick() {
    const t = S.now();
    if (REVOKED) { const q = parts(REV_END - t); const el = $('#revcd'); if (el) el.textContent = `Access ends in ${q.d}d ${pad(q.h)}h ${pad(q.m)}m ${pad(q.s)}s`; }
    else {
      const w = nextWebinar(); const el = $('#wcd'), j = $('#wjoin'), n = $('#wjoinnote');
      if (w && el) {
        const q = parts(w.at - t); el.innerHTML = `<b>${q.d}</b><span>Days</span><b>${q.h}</b><span>Hours</span><b>${q.m}</b><span>Minutes</span>`;
        const open = w.at - t <= 15 * 6e4; j.disabled = !open; j.classList.toggle('on', open);
        n.textContent = open ? (w.at > t ? 'Webinar ' + w.n + ' is about to start' : 'Live now') : 'Link opens 15 min before · ' + F.wd(w.at) + ', ' + F.t(w.at);
      }
    }
    $$('[data-cd]').forEach(el => {
      const q = parts(new Date(+el.dataset.cd) - t);
      el.innerHTML = el.dataset.style === 'inline' ? `${q.d}d ${pad(q.h)}h ${pad(q.m)}m ${pad(q.s)}s`
        : `<div><b>${q.d}</b><span>days</span></div><div><b>${pad(q.h)}</b><span>hours</span></div><div><b>${pad(q.m)}</b><span>min</span></div><div><b>${pad(q.s)}</b><span>sec</span></div>`;
    });
    if (state.exam && state.exam.phase === 'exam') examTick();
    $$('[data-joinfor]').forEach(b => { const w = P.webinars[+b.dataset.joinfor - 1]; const open = w.at - t <= 15 * 6e4 && t < w.at.getTime() + w.mins * 6e4; b.disabled = !open; });
  }

  /* ---------- router ---------- */
  function route() {
    let r = (location.hash || '').slice(1) || (REVOKED ? 'revoked' : 'content');
    if (!allowed(r)) r = 'locked:' + r;
    $$('.nav-i').forEach(a => a.classList.toggle('active', a.dataset.r === r.replace('locked:', '')));
    const v = $('#view'); window.scrollTo(0, 0);
    const R = { content, journey, webinars, exams, projects, help, profile, revoked };
    if (r.startsWith('locked:')) v.innerHTML = lockedView(r.slice(7)); else (R[r] || content)(v);
  }

  function lockedView(r) {
    const n = NAV.find(x => x.r === r);
    return `<div class="card lockview"><div class="lk">${icon('lock', 40)}</div><h2 style="margin:0 0 6px">${n ? n.l : 'This page'} is no longer available</h2>
<p class="muted">Your access was revoked on ${F.wd(REV_DATE)}. Until ${F.wd(REV_END)} you can only use the Help Desk.</p>
<p><a class="btn pri" href="#help">Go to Help Desk</a> <a class="btn sec" href="#revoked">See reasons</a></p></div>`;
  }

  /* ---------- 1. CONTENT ---------- */
  function content(v) {
    const cm = S.currentMonth(), cw = S.currentWeek();
    if (state.contentMonth == null) state.contentMonth = S.monthOfWeek(Math.min(S.frontierWeek(ST), cw)); // open on the month the student must continue in
    const sel = state.contentMonth;
    const months = sel === 'all' ? [1, 2, 3, 4, 5] : [sel];
    v.innerHTML = `<h1 class="pg">${P.name} ${P.level} <span class="lvl"><b>1</b>Level 1</span></h1>
<div class="chips" id="mchips"><button class="chip ${sel === 'all' ? 'on' : ''}" data-m="all">All months</button>${[1, 2, 3, 4, 5].map(m => {
      const ms = S.monthStats(ST, m); const col = ms ? { great: '#12A05C', improve: '#F2B01E', risk: '#E23B3B', pending: '#C9D3E3' }[ms.status] : '#C9D3E3';
      return `<button class="chip ${sel === m ? 'on' : ''}" data-m="${m}"><span class="d" style="background:${col}"></span>Month ${m} <small>${S.monthRange(m)}</small>${m === cm ? '<span class="tag">Now</span>' : ''}</button>`;
    }).join('')}</div>
${(() => { const fr = S.frontierWeek(ST); return fr < cw ? `<div class="callout ${cw - fr >= 2 ? 'risk' : 'warn'}"><span class="ci">🔒</span><div><b>You are on Week ${fr} — ${cw - fr} week${cw - fr > 1 ? 's' : ''} behind</b>Weeks open one at a time: finish Week ${fr} (lesson, reading and quiz) to unlock Week ${fr + 1}. Weeks ${fr + 1} – ${cw} are already released and waiting.</div></div>` : `<div class="callout info"><span class="ci">🔓</span><div><b>Weeks open one at a time</b>Each week unlocks when it is released <i>and</i> you have finished the lesson, reading and quiz of the week before.</div></div>`; })()}
${months.map(m => monthBlock(m)).join('')}`;
    $$('#mchips .chip').forEach(b => b.onclick = () => { state.contentMonth = b.dataset.m === 'all' ? 'all' : +b.dataset.m; content(v); });
    $$('.wk').forEach(c => c.onclick = () => openWeek(+c.dataset.w));
  }
  function monthBlock(m) {
    const t = S.now(), cw = S.currentWeek(), lock = S.monthLock(m), locked = lock < t;
    const ms = S.monthStats(ST, m);
    const right = locked ? `<span class="pill grey nodot">Month closed · available for review</span>${ms ? `<span class="pill ${ms.status}">Final: ${Math.round(ms.score)}%</span>` : ''}`
      : S.monthStart(m) > t ? `<span class="pill grey nodot">Opens ${F.wd(S.monthStart(m))}</span>`
        : `<span>Earn points until <b style="color:var(--navy)">${F.dy(lock)}</b></span>${ms ? `<span class="pill ${ms.status}">${S.STATUS_TXT[ms.status]} · ${Math.round(ms.score)}%</span>` : ''}`;
    const weeks = [1, 2, 3, 4].map(k => (m - 1) * 4 + k);
    return `<div class="month-head"><h3>Month ${m}</h3><span class="muted">${S.monthRange(m)}</span><div class="r">${right}</div></div>
<div class="weeks">${weeks.map(n => {
      const future = n > cw, pct = weekPct(n), fr = S.frontierWeek(ST);
      const blocked = !future && !S.weekUnlocked(ST, n), done = S.weekComplete(ST, n);
      const tag = n === fr && !done ? `<span class="cur">${n === cw ? 'This week' : 'Continue here'}</span>` : n === cw ? '<span class="cur" style="background:#E3EAF4;color:#5B6789">This week</span>' : '';
      return `<div class="wk ${future || blocked ? 'lk' : ''}" data-w="${n}">
  <div class="th"><img src="assets/w${n}.png" alt="">${tag}${future || blocked ? `<span class="lock">${icon('lock', 36)}</span>` : ''}${blocked ? `<span class="blocktag">Finish Week ${fr} to unlock</span>` : ''}${locked && !future && !blocked ? `<span class="archtag">Review</span>` : ''}${done ? '<span class="donetag">✓ Completed</span>' : ''}</div>
  <div class="wn"><span>Week ${n}</span>${n === 20 ? '<span class="pill info nodot">Project</span>' : ''}</div>
  <div class="dates">📅 ${F.wd(S.weekStart(n))} → due ${F.wd(S.weekEnd(n))}</div>
  <h4>${esc(P.weeks[n - 1])}</h4>
  <div class="desc">${icon('hint', 22)} Description</div>
  <div class="pr"><div class="bar ${future ? '' : cls(pct)}"><i style="width:${pct}%"></i></div>${pct} %</div>
</div>`;
    }).join('')}</div>`;
  }
  function openWeek(n) {
    const cw = S.currentWeek(), m = S.monthOfWeek(n), w = ST.weeks[n - 1] || {}, t = S.now();
    if (n > cw) return toast(`Week ${n} opens on ${F.wdy(S.weekStart(n))}.`);
    if (!S.weekUnlocked(ST, n)) {
      const fr = S.frontierWeek(ST), fw = ST.weeks[fr - 1] || {};
      const left = [!fw.v && 'watch the lesson', !fw.r && 'finish the reading', fw.q == null && 'take the quiz'].filter(Boolean);
      return modal(`<div style="text-align:center"><div class="lockbig">${icon('lock', 38)}</div><h3>Week ${n} is locked</h3>
<p style="color:#3B4775">Weeks open one at a time. Finish <b>Week ${fr} · ${esc(P.weeks[fr - 1])}</b> to unlock Week ${fr + 1}.</p>
<div class="callout info" style="text-align:left"><span class="ci">📝</span><div><b>Still to do in Week ${fr}</b>${left.length ? left.join(' · ') : 'all done'}</div></div>
<button class="btn pri" id="gofr">Go to Week ${fr}</button></div>`).querySelector('#gofr').onclick = function () { this.closest('.modal-bg').remove(); openWeek(fr); };
    }
    const locked = S.monthLock(m) < t;
    const it = (e, title, sub, done, pts) => `<div class="wk-item"><span class="e">${e}</span><div><b>${title}</b><small>${sub}</small></div><span class="pill ${done ? 'great' : 'grey'}">${done ? '+' + pts + ' pts' : 'Not done'}</span></div>`;
    modal(`<h3>Week ${n} · ${esc(P.weeks[n - 1])}</h3>
<p class="muted" style="margin-top:-6px">Released ${F.wdy(S.weekStart(n))} · due ${F.wdy(S.weekEnd(n))}</p>
${locked ? `<div class="callout info"><span class="ci">📚</span><div><b>Review mode</b>You can still watch, read and practise everything. The points deadline for Month ${m} was ${F.dy(S.monthLock(m))}, so new activity here no longer adds points.</div></div>` : ''}
<div class="wk-items">
${it('▶️', 'Recorded lesson', 'Watch to at least 90% · ½ point', w.v, 0.5)}
${it('📖', 'Reading content', 'Open and finish the reading · ½ point', w.r, 0.5)}
${it('✅', 'Weekly quiz', w.q != null ? 'Score ' + w.q + '% · ½ point scaled by score' : '½ point scaled by score', w.q != null, F.n(0.5 * (w.q || 0) / 100, 2))}
</div>
<div style="display:flex;gap:10px;margin-top:16px"><a class="btn pri" href="../selfpaced-student/w1-l1.html" target="_blank">${locked ? 'Review lesson' : 'Open lesson'}</a><button class="btn sec" onclick="this.closest('.modal-bg').remove()">Close</button></div>`);
  }

  /* ---------- 2. LEARNING JOURNEY ---------- */
  function journey(v) {
    const cm = S.currentMonth(), cw = S.currentWeek();
    if (state.month == null) state.month = cm;
    const m = state.month, sc = S.computeScore(ST), ms = S.monthStats(ST, m), t = S.now();
    const bp = S.badgeProgress(ST); const earnedN = S.BADGES.filter(b => bp[b.id].earned).length;
    const monthBtns = [1, 2, 3, 4, 5].map(k => {
      const s = S.monthStats(ST, k); const col = s ? { great: '#12A05C', improve: '#F2B01E', risk: '#E23B3B', pending: '#C9D3E3' }[s.status] : '#C9D3E3';
      const tag = k < cm ? (s ? Math.round(s.score) + '% · done' : '') : k === cm ? 'We are here' : 'Upcoming';
      return `<button class="mbtn ${k === m ? 'on' : ''}" data-m="${k}"><b><span class="st" style="background:${col}"></span>Month ${k}${k === cm ? ' 📍' : ''}</b><span>${S.monthRange(k)} · ${tag}</span></button>`;
    }).join('');
    const strip = [1, 2, 3, 4, 5].map(k => `<div class="ms"><div class="lb"><span>M${k}</span><span>${F.d(S.monthStart(k))}</span></div><div class="dots">${[1, 2, 3, 4].map(j => {
      const n = (k - 1) * 4 + j, p = weekPct(n);
      const fr = S.frontierWeek(ST), c = n > cw ? '' : S.weekComplete(ST, n) ? 'done' : !S.weekUnlocked(ST, n) ? 'lockd' : p > 0 ? 'part' : 'miss';
      return `<i class="${c} ${n === fr ? 'now' : ''}" title="Week ${n}: ${c === 'lockd' ? 'locked until Week ' + fr + ' is finished' : p + '%'}"></i>`;
    }).join('')}</div></div>`).join('');
    const weeks = [1, 2, 3, 4].map(j => (m - 1) * 4 + j);
    // path nodes: the 4 weeks, then this month's webinar and exam as circles of their own
    const [wa, wb] = S.monthWindow(m), frw = S.frontierWeek(ST);
    const evs = [...P.webinars.map((x, i) => ({ k: 'web', x, i })), ...P.exams.map((x, i) => ({ k: 'exam', x, i }))].filter(e => e.x.at >= wa && e.x.at < wb).sort((a, b) => a.x.at - b.x.at);
    const nodes = weeks.map(n => ({ k: 'week', n })).concat(evs);
    let fillIdx = 0, nowIdx = -1;
    const steps = nodes.map((nd, idx) => {
      if (nd.k === 'week') {
        const n = nd.n, p = weekPct(n), fr = frw, dn = S.weekComplete(ST, n), bl = n <= cw && !S.weekUnlocked(ST, n);
        const c = dn ? 'done' : n === fr ? 'now' : bl ? 'blocked' : n < cw ? 'miss' : '';
        if (dn) fillIdx = Math.max(fillIdx, idx); if (c === 'now') nowIdx = idx;
        const ws = S.weekStart(n), we = S.weekEnd(n);
        return `<div class="step ${c}">${n === fr && !dn ? '<span class="here">You are here</span>' : ''}<div class="node">${dn ? '✓' : bl ? '🔒' : 'W' + n}</div>
<h5>Week ${n}</h5><p>${esc(P.weeks[n - 1])}</p>
<span class="cls">📅 ${F.wd(ws)} – ${F.wd(we)}</span>
${bl ? `<div style="font-size:11.5px;color:#C42B2B;margin-top:6px">Locked · finish Week ${fr} first</div>` : n <= cw ? `<div style="font-size:11.5px;color:#5B6789;margin-top:6px">${p}% complete</div>` : ''}</div>`;
      }
      const x = nd.x, held = x.at.getTime() + x.mins * 6e4 < t.getTime();
      if (nd.k === 'web') {
        const st = ST.webinars[nd.i] || 'missed', ok = held && st !== 'missed';
        if (held) fillIdx = Math.max(fillIdx, idx);
        const txt = !held ? (x.at - t <= 15 * 6e4 ? 'Join link is open' : 'Coming up · link opens 15 min before') : { live: 'Attended live · +2', rec: 'Watched recording · +1.5', late: 'Watched recording · +1', missed: 'Missed · watch the recording' }[st];
        return `<div class="step ev web ${held ? (ok ? 'done' : 'miss') : ''}"><div class="node">${held ? (ok ? '✓' : '✕') : '🎥'}</div>
<h5>Webinar ${x.n}</h5><p>${esc(x.title)}</p>
<span class="cls">🎥 ${F.wd(x.at)} · ${F.t(x.at)}</span>
<div style="font-size:11.5px;margin-top:6px;color:${held ? (ok ? '#12804A' : '#C42B2B') : '#5B6789'}">${txt}</div></div>`;
      }
      const v = ST.exams[nd.i], ok = held && typeof v === 'number';
      if (held) fillIdx = Math.max(fillIdx, idx);
      return `<div class="step ev exam ${held ? (ok ? 'done' : 'miss') : ''}"><div class="node">${held ? (ok ? '✓' : '✕') : '📝'}</div>
<h5>${x.title}</h5><p>${x.cover}</p>
<span class="cls">📝 ${F.wd(x.at) + ' · ' + F.t(x.at)}</span>
<div style="font-size:11.5px;margin-top:6px;color:${held ? (ok ? '#12804A' : '#C42B2B') : '#5B6789'}">${held ? (ok ? 'Score ' + v + '%' : 'Absent') : 'Coming up'}</div></div>`;
    }).join('');
    const lockIn = ms ? parts(ms.lock - t) : null;
    let call = '';
    if (ms && !ms.done && ms.status === 'risk') call = `<div class="callout risk"><span class="ci">⚠️</span><div><b>You are at risk this month (${Math.round(ms.score)}%)</b>Finish Week ${cw} by ${F.wd(S.weekEnd(cw))} to get back above 70%. Points for Month ${m} close on ${F.wdy(ms.lock)} — we’ll remind you 7 days and 2 days before. The content stays available after that.</div></div>`;
    else if (ms && !ms.done && ms.status === 'improve') call = `<div class="callout warn"><span class="ci">💡</span><div><b>Almost there</b>You need 90% this month for “Great performance”.</div></div>`;
    else if (ms && ms.empty) call = `<div class="callout info"><span class="ci">🗓</span><div><b>Month ${m} started on ${F.wd(S.monthStart(m))}</b>Your monthly progress is calculated once Week ${(m - 1) * 4 + 1} is due on ${F.wd(S.weekEnd((m - 1) * 4 + 1))}. You can earn points for this month until ${F.wd(ms.lock)}.</div></div>`;
    else if (ms && ms.status === 'great') call = `<div class="callout good"><span class="ci">🎉</span><div><b>Great performance in Month ${m}</b>Keep the weekly rhythm going.</div></div>`;
    else if (ms && ms.done && ms.status === 'risk') call = `<div class="callout risk"><span class="ci">📉</span><div><b>Month ${m} closed at ${Math.round(ms.score)}%</b>${ms.locked ? 'Points closed on ' + F.dy(ms.lock) + '. Unfinished items scored 0, but you can still review all the content.' : 'You can still earn points until ' + F.dy(ms.lock) + ' — finish what you can before then.'}</div></div>`;

    // Future months have a schedule but no progress or released points yet.
    const examsThisMonth = ms ? ms.exs : evs.filter(e => e.k === 'exam').map(e => e.x);
    const examProgress = examsThisMonth.map(e => `<div class="mp ev">
      <div class="h"><span class="icw" style="background:#EFEAFF">📝</span>${e.title}<small>${F.wd(e.at)}</small></div>
      ${e.held ? `<div class="bar ${cls(e.pct)}"><i style="width:${e.pct}%"></i></div><div class="f"><span class="pill ${cls(e.pct)}" style="padding:0;background:none">${e.status === 'missed' ? 'Absent' : S.STATUS_TXT[cls(e.pct)]}</span><b>${e.pct}%</b></div>`
        : `<div class="bar"><i style="width:0"></i></div><div class="f"><span class="pill grey" style="padding:0;background:none">Coming up · ${F.t(e.at)}</span><b>—</b></div>`}
    </div>`).join('');
    const ringPct = sc.total / 70, R = 92, Cc = 2 * Math.PI * R;
    const catIco = { videos: ['▶️', '#E8F3FC'], reading: ['📖', '#EAF7F0'], quizzes: ['✅', '#FFF4DC'], webinars: ['🎥', '#FFF1E0'], exams: ['📝', '#EFEAFF'], project: ['🧩', '#FDEAF3'] };
    const badgeList = S.BADGES.filter(b => state.badgeFilter === 'all' || (state.badgeFilter === 'earned') === bp[b.id].earned);

    v.innerHTML = `<h1 class="pg">Learning Journey</h1>
<div class="card"><h3>Program path <span class="r">${P.cohort} · 20 weeks · 5 months</span></h3>
  <div class="monthbtns" id="mbtns">${monthBtns}</div>
  <div class="prog-strip">${strip}</div>
  <div style="margin-top:34px;border:1.5px solid var(--blue);border-radius:16px;padding:16px 16px 18px">
    <div style="display:flex;align-items:center;gap:10px"><b style="font-size:15px">Month ${m}</b><span class="muted">${S.monthRange(m)} · class dates for each week</span></div>
    <div class="path" style="margin-top:34px;--cols:${nodes.length}"><span class="fill" style="width:${100 * (nowIdx >= 0 ? nowIdx : fillIdx) / nodes.length}%"></span>${steps}</div>
  </div>
</div>

<div class="card"><h3>Month ${m} progress <span class="r">Calculated for this month only — not the whole program</span></h3>
${ms ? `${call}
  <div class="mstatus"><span class="big" style="color:${{ great: '#12804A', improve: '#A86A00', risk: '#C42B2B', pending: '#7A86A8' }[ms.status]}">${ms.empty ? '—' : Math.round(ms.score) + '%'}</span><span class="pill ${ms.status}">${S.STATUS_TXT[ms.status]}</span>
  ${(() => { const mp = S.monthPoints(ST, m); return `<div class="mpts"><span>Points this month</span><b>${F.n(mp.earned, 2)}</b> / ${F.n(mp.avail, 2)} released${mp.bonus ? ` <em>+${F.n(mp.bonus)} bonus</em>` : ''}${!ms.done && S.monthOfWeek(cw) === m ? `<small>Includes Week ${cw}, still open until ${F.wd(S.weekEnd(cw))}. The % on the left counts finished weeks only.</small>` : ''}</div>`; })()}
  <div class="lock">${ms.locked ? 'Points closed on' : 'Points close on'}<b>${F.wdy(ms.lock)}</b>${ms.locked ? '' : `${lockIn.d} days left`}</div></div>
  <div class="mprog">
   ${[['Watched videos', 'videos', '▶️'], ['Completed reading', 'reading', '📖'], ['Quiz average', 'quizzes', '✅']].map(([l, k, e]) => `<div class="mp"><div class="h"><span class="icw">${e}</span>${l}</div>${ms.empty ? `<div class="bar"><i style="width:0"></i></div><div class="f"><span class="pill grey" style="padding:0;background:none">Not due yet</span><b>—</b></div>` : `<div class="bar ${cls(ms[k])}"><i style="width:${ms[k]}%"></i></div><div class="f"><span class="pill ${cls(ms[k])}" style="padding:0;background:none">${S.STATUS_TXT[cls(ms[k])]}</span><b>${Math.round(ms[k])}%</b></div>`}</div>`).join('')}
   ${ms.webs.map(w => { const t = { live: 'Attended live', rec: 'Recording ≤ 7 days', late: 'Recording (late)', missed: 'Missed', upcoming: 'Coming up' }[w.status]; return `<div class="mp ev"><div class="h"><span class="icw" style="background:#FFF1E0">🎥</span>Webinar ${w.n}<small>${F.wd(w.at)}</small></div>${w.held ? `<div class="bar ${cls(w.pct)}"><i style="width:${w.pct}%"></i></div><div class="f"><span class="pill ${cls(w.pct)}" style="padding:0;background:none">${t}</span><b>${w.pct}%</b></div>` : `<div class="bar"><i style="width:0"></i></div><div class="f"><span class="pill grey" style="padding:0;background:none">${t} · ${F.t(w.at)}</span><b>—</b></div>`}</div>`; }).join('')}
   ${examProgress}
  </div>
  <p class="muted" style="font-size:12px;margin:8px 2px 0">Monthly % = average of videos, reading, quizzes${ms.webs.length ? ', the webinar' : ''}${ms.exs.length ? ' and the exam' : ''} of this month (only what is already due counts).</p>
  <div class="legend"><div><span class="great">● Great performance</span><small>90%+ this month</small></div><div><span class="improve">● Needs improvement</span><small>70% – 89% this month</small></div><div><span class="risk">● At risk</span><small>Below 70% this month · warning sent</small></div></div>`
        : `<div class="empty">Month ${m} starts on ${F.wdy(S.monthStart(m))}.</div>
           ${examProgress ? `<div class="mprog">${examProgress}</div>` : ''}`}
</div>

<div class="card"><h3>My score <span class="r">Criteria are a draft and may change</span></h3>
  <div class="scorebox">
    <div class="ring"><svg viewBox="0 0 220 220" width="220" height="220"><circle cx="110" cy="110" r="${R}" fill="none" stroke="#E8EEF7" stroke-width="18"/>
      <circle cx="110" cy="110" r="${R}" fill="none" stroke="url(#rg)" stroke-width="18" stroke-linecap="round" stroke-dasharray="${Cc}" stroke-dashoffset="${Cc * (1 - ringPct)}" transform="rotate(-90 110 110)"/>
      <defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#2D8CFF"/><stop offset="1" stop-color="#FFBB1C"/></linearGradient></defs></svg>
      <div class="c"><div><b>${F.score(sc.total)}</b><span>of 70 points</span><br><em class="pill ${cls(sc.pace * 100)} nodot">${Math.round(sc.pace * 100)}% of released points</em></div></div></div>
    <div>
      ${sc.cats.map(c => `<div class="cat"><span class="ci" style="background:${catIco[c.key][1]}">${catIco[c.key][0]}</span><div class="nm"><b>${c.label}</b><small>${c.rule}</small></div>
        <div class="bar ${c.avail ? cls(100 * c.earned / c.avail) : ''}"><i style="width:${c.earned * 10}%"></i>${c.avail ? `<span class="av" style="left:${c.avail * 10}%" title="Available so far"></span>` : ''}</div>
        <div class="v"><b>${F.n(c.earned, 2)}</b> / 10<br><small>${c.avail ? F.n(c.avail, 2) + ' released so far · ' + Math.round(100 * c.earned / c.avail) + '%' : 'not released yet'}</small></div></div>`).join('')}
      <div class="cat"><span class="ci" style="background:#FFF6D6">⭐</span><div class="nm"><b>Bonus</b><small>Up to 2 a month, 10 in total</small></div><div class="bar great"><i style="width:${sc.bonus * 10}%"></i></div><div class="v"><b>${F.n(sc.bonus, 2)}</b> / 10</div></div>
      <div class="cat tot"><span></span><div class="nm"><b>Total</b><small>Core + bonus</small></div><div class="muted" style="font-size:12.5px">Core ${F.n(sc.core, 2)} of ${F.n(sc.coreAvail, 2)} released (${Math.round(sc.pace * 100)}%) · max 60 core + 10 bonus</div><div class="v"><b>${F.score(sc.total)}</b> / 70</div></div>
    </div>
  </div>
  <div class="grid2" style="margin-top:18px">
    <div><b style="font-size:14px">Bonus points earned</b>${ST.bonus.length ? `<ul class="bonuslog">${ST.bonus.slice().reverse().map(b => `<li><span>${esc(b.label)}<time>${F.d(new Date(b.date))}</time></span><b>+${b.pts}</b></li>`).join('')}</ul>` : '<p class="muted">No bonus points yet — finish a week within 48 hours of release to earn your first one.</p>'}</div>
    <div><b style="font-size:14px">How you earn points</b><ul class="bonuslog"><li><span>Every week: lesson ½ + reading ½ + quiz ½</span><b>1.5</b></li><li><span>Webinar weeks: attend live</span><b>+2</b></li><li><span>Exam weeks: each exam at 100%</span><b>+5</b></li><li><span>End of program: final project rubric</span><b>+10</b></li><li><span>Missed quiz or exam</span><b style="color:var(--risk)">0</b></li></ul></div>
  </div>
</div>

<div class="card"><h3>Badges <span class="pill info nodot">${earnedN} of 16 earned</span>
  <span class="bfilter">${['all', 'earned', 'locked'].map(f => `<button class="chip ${state.badgeFilter === f ? 'on' : ''}" data-bf="${f}" style="font-size:13px">${f[0].toUpperCase() + f.slice(1)}</button>`).join('')}</span></h3>
  <div class="badges">${badgeList.map(b => { const p = bp[b.id]; return `<div class="bdg ${p.earned ? '' : 'locked'}" data-b="${b.id}">${S.badgeSVG(b.id, { size: 62, locked: !p.earned })}<b>${b.name}</b>${p.earned ? `<small>Earned ${F.d(new Date(p.date))}</small>` : `<small>${p.progress} / ${p.goal}</small><div class="bar"><i style="width:${100 * p.progress / p.goal}%"></i></div>`}</div>`; }).join('') || '<p class="muted">Nothing here yet.</p>'}</div>
</div>`;
    $$('#mbtns .mbtn').forEach(b => b.onclick = () => { state.month = +b.dataset.m; journey(v); });
    $$('[data-bf]').forEach(b => b.onclick = () => { state.badgeFilter = b.dataset.bf; journey(v); });
    $$('.bdg').forEach(el => el.onclick = () => {
      const b = S.BADGE[el.dataset.b], p = bp[b.id];
      modal(`<div style="text-align:center">${S.badgeSVG(b.id, { size: 120, locked: !p.earned })}<h3 style="margin-top:12px">${b.name}</h3><p>${b.desc}</p>
${p.earned ? `<span class="pill great">Earned on ${F.dy(new Date(p.date))}</span>` : `<div class="bar" style="max-width:260px;margin:10px auto"><i style="width:${100 * p.progress / p.goal}%"></i></div><p class="muted">${p.progress} of ${p.goal} — keep going!</p>`}</div>`);
    });
  }

  /* ---------- 3. WEBINARS ---------- */
  function webinars(v) {
    const t = S.now(), nx = nextWebinar();
    const stTxt = { live: ['Attended live', 'great', 2], rec: ['Watched recording ≤ 7 days', 'improve', 1.5], late: ['Watched recording late', 'improve', 1], missed: ['Missed', 'risk', 0] };
    const held = P.webinars.filter(w => w.at < t).length;
    const livePts = ST.webinars.reduce((a, s) => a + (S.WEB_PTS[s] || 0), 0);
    v.innerHTML = `<h1 class="pg">Webinars <span class="pill info nodot">${held} of 5 held</span><span class="pill ${held && livePts / (held * 2) >= .9 ? 'great' : 'improve'} nodot">${F.n(livePts)} / ${held * 2} points so far</span></h1>
<div class="callout info"><span class="ci">ℹ️</span><div><b>How webinar points work</b>Attend live for 2 points · watch the recording within 7 days for 1.5 · later for 1. The join link appears 15 minutes before each webinar starts.</div></div>
${nx ? `<div class="presenter" style="margin-bottom:14px">🎬 Presenter: <button id="simweb">Jump to 10 min before Webinar ${nx.n}</button><button id="simreset" style="background:#fff;border:1px solid #F2C14E">Reset clock</button></div>` : ''}
<div class="tl">${P.webinars.map((w, i) => {
      const past = w.at.getTime() + w.mins * 6e4 < t, isNext = nx && nx.n === w.n, s = ST.webinars[i];
      const st = past ? stTxt[s || 'missed'] : null;
      return `<div class="tl-i ${past ? 'past' : ''} ${isNext ? 'next' : ''}"><div class="date"><span>${w.at.toLocaleDateString('en-GB', { weekday: 'short' })}</span><b>${w.at.getDate()}</b><span>${w.at.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</span></div><div class="rail"><i></i></div>
<div class="tl-card"><div class="top"><span class="muted">Webinar ${w.n} · after Month ${w.n}</span>${past ? `<span class="pill ${st[1]}">${st[0]}</span><span class="pill info nodot">+${st[2]} pts</span>` : isNext ? '<span class="pill improve">Next up</span>' : '<span class="pill grey">Scheduled</span>'}</div>
<h4>${esc(w.title)}</h4>
<div class="meta"><span>🕖 ${F.t(w.at)} (GMT+2)</span><span>⏱ ${w.mins} min</span><span>👤 ${esc(w.host)}</span><span>🔗 Zoom webinar</span></div>
<div class="acts">${past ? `<div class="rec"><span class="thumb">▶</span><div><b>Recording · ${w.mins - 4} min</b><small>${s === 'live' || s === 'rec' || s === 'late' ? 'Watched' : 'Not watched yet — watch for +1'}</small></div></div><button class="btn sec sm" data-rec="${w.n}">Watch recording</button>`
          : `<button class="btn pri sm" data-joinfor="${w.n}" disabled>Join webinar</button><span class="note">${isNext ? `Link opens 15 min before · starts in <b data-cd="${w.at.getTime()}" data-style="inline"></b>` : 'Link opens 15 min before the start'}</span><button class="btn ghost sm" data-cal="${w.n}">Add to calendar</button>`}</div>
</div></div>`;
    }).join('')}</div>`;
    $$('[data-rec]').forEach(b => b.onclick = () => modal(`<h3>Webinar ${b.dataset.rec} recording</h3><div style="aspect-ratio:16/9;border-radius:14px;background:linear-gradient(135deg,#16215B,#056FEC);display:grid;place-items:center;color:#fff;font-size:54px">▶</div><p class="muted">Watch at least 90% within 7 days of the webinar to earn 1.5 points (1 point after that).</p>`));
    $$('[data-joinfor]').forEach(b => b.onclick = () => openJoin(P.webinars[+b.dataset.joinfor - 1]));
    $$('[data-cal]').forEach(b => b.onclick = () => toast('Calendar invite downloaded (demo).'));
    const sw = $('#simweb'); if (sw) sw.onclick = () => { S.setOffsetTo(new Date(nx.at.getTime() - 10 * 6e4)); tick(); webinars(v); toast('Clock moved to 10 minutes before Webinar ' + nx.n + ' — the Join button is now active.'); };
    const sr = $('#simreset'); if (sr) sr.onclick = () => location.reload();
    tick();
  }
  function openJoin(w) {
    if (!w) return;
    modal(`<h3>Joining Webinar ${w.n}</h3><p><b>${esc(w.title)}</b><br><span class="muted">${F.wdy(w.at)} · ${F.t(w.at)} · ${esc(w.host)}</span></p><div class="spinner"></div><p class="muted" style="text-align:center">Opening the Zoom webinar… attendance is recorded automatically for your 2 live points.</p>`);
  }

  /* ---------- 4. PROJECTS ---------- */
  function projects(v) {
    const sub = state.project;
    v.innerHTML = `<h1 class="pg">Final Project</h1>
<div class="card"><div class="proj-hero"><div>
  <span class="pill info nodot">Week 20 · Worth 10 points</span>
  <h2 style="margin:10px 0 6px">Build your own mobile app</h2>
  <p style="color:#3B4775;line-height:1.6;margin:0">Use MIT App Inventor to build a small app that solves a real problem at home or school. It should have at least two screens, use buttons and inputs, and include one thing you learned about AI, data or the internet in Months 4–5.</p>
  <p class="muted" style="margin-top:10px">Submit 3 or more days early for the <b>Early drop</b> bonus (+1). Projects chosen for the showcase get <b>Hall of fame</b> (+2) and the <b>Mastermind</b> badge.</p>
</div><div class="duebox"><span>Submission deadline</span><b>${F.wdy(P.projectDue)}, 11:59 PM</b><div class="cd" data-cd="${P.projectDue.getTime()}"></div></div></div></div>

<div class="card"><h3>How to upload your project</h3>
<ol class="steps">
 <li><b>Finish your app</b>Test it on your phone with the MIT AI2 Companion app.</li>
 <li><b>Export the .aia file</b>In App Inventor: <i>Projects → Export selected project (.aia)</i>.</li>
 <li><b>Record a 2-minute video</b>Show the app working and explain your idea. MP4, up to 100 MB.</li>
 <li><b>Upload both files below</b>Add a title and a short description (what problem it solves).</li>
 <li><b>Press Submit</b>You’ll get a confirmation here and by email. You can resubmit until the deadline — the last version is graded.</li>
</ol></div>

<div class="grid2">
 <div class="card"><h3>Upload</h3>
  ${sub ? `<div class="callout good"><span class="ci">✅</span><div><b>Submitted · version ${sub.v}</b>${esc(sub.title)} — ${sub.files} file(s) on ${F.wdy(S.now())}. You can resubmit until the deadline.</div></div>` : ''}
  <div class="form-row"><label>Project title</label><input class="inp" id="ptitle" placeholder="e.g. Smart Water Reminder" value="${sub ? esc(sub.title) : ''}"></div>
  <div class="form-row"><label>Short description</label><textarea class="inp" id="pdesc" rows="3" placeholder="What problem does your app solve?"></textarea></div>
  <div class="drop" id="drop"><div style="font-size:30px">⬆️</div><b>Drag your .aia file and video here</b><div class="muted" style="font-size:12.5px">or click to browse · .aia, .mp4, .pdf · up to 100 MB each</div><div id="flist" style="margin-top:8px;font-size:13px"></div></div>
  <input type="file" id="pfile" multiple hidden>
  <div class="upl-bar" id="upl" hidden><i></i></div>
  <div style="margin-top:14px;display:flex;gap:10px"><button class="btn pri" id="psubmit">${sub ? 'Resubmit' : 'Submit project'}</button><span class="muted" style="align-self:center;font-size:12.5px">Having trouble? <a href="#help">Open a ticket</a></span></div>
 </div>
 <div class="card"><h3>How it’s graded <span class="r">out of 10</span></h3>
  <table class="rubric" style="width:100%;border-collapse:collapse">
   <tr><td>The app works and has at least 2 screens</td><td>3</td></tr>
   <tr><td>Solves a clear, real problem</td><td>2</td></tr>
   <tr><td>Uses what you learned (blocks, data, AI or internet)</td><td>2</td></tr>
   <tr><td>Design and ease of use</td><td>1.5</td></tr>
   <tr><td>2-minute video explanation</td><td>1.5</td></tr>
  </table>
  <div class="callout info" style="margin-top:14px"><span class="ci">📌</span><div>Only the final project is graded on this platform. Weekly activities are part of the lessons.</div></div>
 </div>
</div>`;
    const files = [];
    const drop = $('#drop'), inp = $('#pfile');
    const show = () => $('#flist').innerHTML = files.map(f => `📎 ${esc(f)}`).join('<br>');
    drop.onclick = () => inp.click();
    inp.onchange = () => { Array.from(inp.files).forEach(f => files.push(f.name)); show(); };
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
    drop.ondragleave = () => drop.classList.remove('over');
    drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); Array.from(e.dataTransfer.files).forEach(f => files.push(f.name)); show(); };
    $('#psubmit').onclick = () => {
      const title = $('#ptitle').value.trim();
      if (!title) return toast('Add a project title first.');
      if (!files.length) { files.push('smart_water_reminder.aia', 'demo_video.mp4'); show(); }
      const bar = $('#upl'); bar.hidden = false; let p = 0;
      const it = setInterval(() => { p += 9; bar.firstElementChild.style.width = Math.min(100, p) + '%'; if (p >= 100) { clearInterval(it); state.project = { title, files: files.length, v: (sub ? sub.v : 0) + 1 }; projects(v); toast('Project submitted ✓'); } }, 90);
    };
    tick();
  }

  /* ---------- 5. EXAMS ---------- */
  const QUESTIONS = [
    { q: 'Which component is known as the “brain” of the computer?', a: ['RAM', 'CPU', 'Hard disk', 'Monitor'] },
    { q: 'In MIT App Inventor, where do you arrange buttons and labels?', a: ['Blocks editor', 'Designer view', 'Companion app', 'Gallery'] },
    { q: 'What does an algorithm describe?', a: ['A type of hardware', 'Step-by-step instructions to solve a problem', 'A programming language', 'A computer virus'] },
    { q: 'Which of these is an output device?', a: ['Keyboard', 'Microphone', 'Printer', 'Scanner'] },
    { q: 'A loop in programming is used to…', a: ['Store a single value', 'Repeat a set of instructions', 'Draw a screen', 'Close the app'] }
  ];
  function exams(v) {
    const t = S.now();
    if (state.exam && state.exam.phase !== 'list') return examRoom(v);
    const next = P.exams.find(e => e.at.getTime() + e.mins * 6e4 > t);
    v.innerHTML = `<h1 class="pg">Exams</h1>
<div class="callout info"><span class="ci">🛡️</span><div><b>How online exams work</b>Each exam runs inside a virtual exam room. The link opens 15 minutes before the start. Your tutor checks your camera and admits you, then a countdown timer starts — the exam submits itself when the time is up. One attempt only.</div></div>
${next ? `<div class="card" style="text-align:center"><span class="muted">Next exam</span><h2 style="margin:4px 0">${next.title} · ${next.cover}</h2><p class="muted" style="margin:0">${F.wdy(next.at)} · ${F.t(next.at)} · ${next.mins} minutes · ${next.questions} questions</p>
<div class="bigcd" data-cd="${next.at.getTime()}"></div>
<div style="display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap"><button class="btn pri" id="joinroom" ${next.at - t <= 15 * 6e4 ? '' : 'disabled'}>Join exam room</button><span class="muted" style="font-size:12.5px">Room link opens 15 minutes before</span></div>
<div class="presenter" style="margin-top:14px">🎬 Presenter: <button id="simexam">Jump to exam day (10 min before)</button><button id="simreset" style="background:#fff;border:1px solid #F2C14E">Reset clock</button></div></div>` : ''}
<div class="exam-list">${P.exams.map((e, i) => {
      const done = e.at.getTime() + e.mins * 6e4 < t, val = ST.exams[i], isNext = next && next.n === e.n;
      const res = done ? (typeof val === 'number' ? `<span class="pill ${cls(val)}">Score ${val}% · +${F.n(5 * val / 100, 2)} pts</span>` : '<span class="pill risk">Absent · 0 pts</span>') : isNext ? '<span class="pill improve">Upcoming</span>' : '<span class="pill grey">Scheduled</span>';
      return `<div class="ex ${isNext ? 'next' : ''}"><div class="top"><span class="muted">${e.cover}</span>${res}</div><h4>${e.title}</h4>
<div class="dl"><span>Date</span><b>${F.wdy(e.at)}</b><span>Time</span><b>${F.t(e.at)} (Cairo time)</b><span>Duration</span><b>${e.mins} minutes · ${e.questions} questions</b><span>Where</span><b>Virtual exam room (link on this page)</b><span>Points</span><b>Up to 5 · scaled by score</b></div>
${done && typeof val === 'number' && val >= 85 ? `<div style="display:flex;align-items:center;gap:8px">${S.badgeSVG('bossbreaker', { size: 34 })}<small>Boss Breaker badge earned</small></div>` : ''}
${!done ? `<button class="btn ghost sm" onclick="window.__slpToast('Reminder set for ${F.wd(e.at)}')">Remind me</button>` : ''}</div>`;
    }).join('')}</div>`;
    const j = $('#joinroom'); if (j) j.onclick = () => { state.exam = { phase: 'room', exam: next }; exams(v); };
    const se = $('#simexam'); if (se) se.onclick = () => { S.setOffsetTo(new Date(next.at.getTime() - 10 * 6e4)); exams(v); toast('Clock moved to 10 minutes before ' + next.title + '.'); };
    const sr = $('#simreset'); if (sr) sr.onclick = () => location.reload();
    tick();
  }
  window.__slpToast = toast;
  function examRoom(v) {
    const ex = state.exam.exam;
    if (state.exam.phase === 'room') {
      v.innerHTML = `<div class="card exam-room"><span class="pill info nodot">Virtual exam room</span><h2>${ex.title} · ${ex.cover}</h2><p class="muted">Tutor: Eng. Salma Fathy · ${F.wdy(ex.at)}</p>
<div class="spinner"></div><b id="roommsg">Waiting for your tutor to admit you…</b><p class="muted" style="font-size:13px">Keep your camera on. Do not refresh or close this page.</p>
<ul style="text-align:left;max-width:440px;margin:16px auto;font-size:13.5px;line-height:1.8;color:#3B4775"><li>✅ Camera and microphone detected</li><li>✅ Identity: ${esc(ST.name)} (${ST.id})</li><li id="admit">⏳ Tutor approval</li></ul></div>`;
      setTimeout(() => { if (!state.exam || state.exam.phase !== 'room') return; $('#admit').textContent = '✅ Access granted by your tutor'; $('#roommsg').textContent = 'Access granted — your exam starts now'; setTimeout(() => { state.exam.phase = 'exam'; state.exam.end = Date.now() + ex.mins * 6e4; state.exam.answers = {}; examRoom(v); }, 1300); }, 2600);
      return;
    }
    if (state.exam.phase === 'exam') {
      v.innerHTML = `<div class="exam-bar" id="ebar"><div><b>${ex.title}</b><div style="font-size:12px;opacity:.8">${ex.cover} · showing 5 of ${ex.questions} questions (demo)</div></div><div class="tb"><i id="tbf"></i></div><span class="timer" id="etimer"></span></div>
<div style="display:grid;grid-template-columns:1fr 220px;gap:16px;align-items:start"><div>${QUESTIONS.map((q, i) => `<div class="q"><h4>${i + 1}. ${q.q}</h4>${q.a.map((a, k) => `<label><input type="radio" name="q${i}" value="${k}" data-q="${i}"> ${a}</label>`).join('')}</div>`).join('')}
<button class="btn pri" id="esubmit">Submit exam</button></div>
<div class="card" style="position:sticky;top:220px"><b>Questions</b><div class="qdots" style="margin-top:10px">${Array.from({ length: 5 }, (_, i) => `<i id="qd${i}">${i + 1}</i>`).join('')}</div><p class="muted" style="font-size:12px;margin-top:12px">The exam submits automatically when the timer reaches 00:00. You’ll get a warning at 5 minutes.</p>
<div class="presenter" style="margin-top:6px">🎬 <button id="fast">Skip to last 5 min</button></div></div></div>`;
      $$('input[data-q]').forEach(r => r.onchange = () => { state.exam.answers[r.dataset.q] = r.value; $('#qd' + r.dataset.q).classList.add('a'); });
      $('#esubmit').onclick = () => finishExam(v, false);
      $('#fast').onclick = () => { state.exam.end = Date.now() + 5 * 6e4 + 2000; };
      examTick(); return;
    }
    if (state.exam.phase === 'done') {
      const n = Object.keys(state.exam.answers || {}).length;
      v.innerHTML = `<div class="card exam-room"><div style="font-size:54px">✅</div><h2>${state.exam.auto ? 'Time is up — your exam was submitted automatically' : 'Exam submitted'}</h2><p class="muted">You answered ${n} of 5 demo questions. Results are published after the tutor’s review, usually within 48 hours, and added to your score (up to 5 points).</p><button class="btn sec" id="eback">Back to exams</button></div>`;
      $('#eback').onclick = () => { state.exam = null; exams(v); };
    }
  }
  function examTick() {
    const el = $('#etimer'); if (!el || !state.exam) return;
    const left = state.exam.end - Date.now(), total = state.exam.exam.mins * 6e4;
    if (left <= 0) return finishExam($('#view'), true);
    const q = parts(left); el.textContent = pad(Math.floor(left / 6e4)) + ':' + pad(q.s);
    $('#tbf').style.width = (100 * left / total) + '%';
    const low = left < 5 * 6e4; $('#ebar').classList.toggle('low', low);
    if (low && !state.exam.warned) { state.exam.warned = true; toast('⏰ 5 minutes left — the exam submits automatically at 00:00.'); }
  }
  function finishExam(v, auto) { state.exam.phase = 'done'; state.exam.auto = auto; examRoom(v); }

  /* ---------- 6. HELP DESK ---------- */
  const ISSUES = [
    ['▶️', 'Video won’t play', 'Lesson stuck, buffering or no sound', 'Try another browser, check your connection, or switch video quality to 480p.'],
    ['✅', 'Quiz not submitting', 'Answers not saved or timer problems', 'Don’t refresh during a quiz. If it froze, your answers are saved every 30 seconds.'],
    ['🎥', 'Webinar link not working', 'Can’t join or link not showing', 'The link only appears 15 minutes before the start. Use the Zoom app for best results.'],
    ['📝', 'Exam room access', 'Not admitted, camera or timer issues', 'Join the room at least 10 minutes early with your camera on.'],
    ['🧩', 'Project upload failed', 'File too large or wrong type', 'Use .aia, .mp4 or .pdf files up to 100 MB each.'],
    ['⭐', 'Score or badge looks wrong', 'Missing points or a badge', 'Points update within 1 hour after finishing an activity.'],
    ['🔑', 'Login & password', 'Forgot password or change username', 'You can now log in with your email — set it up in Profile.'],
    ['💬', 'Something else', 'Any other question', '']
  ];
  /* Help desk for active students: same as the current platform (only the revoked student gets the new appeal view) */
  function helpOriginal(v) {
    if (state.help === 'new') return addTicketView(v);
    const tab = state.help === 'faq' ? 'faq' : 'tickets';
    const empty = `<div class="hd-empty">${icon('empty-projects', 110)}<p>No Items Found</p></div>`;
    v.innerHTML = `<div class="hd-head"><h1 class="pg">Help desk</h1><button class="btn pri hd-add" id="newt">${icon('add', 20)} Add Support Ticket</button></div>
${REVOKED ? `<div class="callout risk hd-rev"><span class="ci">⚖️</span><div><b>Your access was revoked on ${F.wdy(REV_DATE)} — you can appeal until ${F.wdy(REV_END)}, 11:59 PM</b>
<ol>${ST.decision.reasons.map(r => `<li>${esc(r)}</li>`).join('')}</ol>
<div class="hd-rev-acts"><button class="btn red sm" id="appeal">Appeal revocation decision</button><a class="btn ghost sm" href="#revoked">View full report</a><span class="muted" style="font-size:12px">After this date your account closes.</span></div></div></div>` : ''}
<div class="chips hd-chips"><button class="chip ${tab === 'tickets' ? 'on' : ''}" data-t="tickets">Support Tickets</button><button class="chip ${tab === 'faq' ? 'on' : ''}" data-t="faq">FAQ</button></div>
<div class="card hd-card">${tab === 'tickets'
      ? (ST.tickets.length ? `<table class="tbl"><thead><tr><th>Ticket</th><th>Subject</th><th>Category</th><th>Created</th><th>Status</th></tr></thead><tbody>${ST.tickets.map(k => `<tr><td><b>${k.no}</b></td><td>${esc(k.subject)}</td><td>${esc(k.cat)}</td><td>${F.dy(new Date(k.date))}</td><td><span class="pill ${k.status === 'Resolved' ? 'great' : k.status === 'Open' ? 'info' : 'improve'}">${k.status}</span></td></tr>`).join('')}</tbody></table>` : empty)
      : empty}</div>`;
    $$('[data-t]', v).forEach(b => b.onclick = () => { state.help = b.dataset.t; helpOriginal(v); });
    $('#newt').onclick = () => { state.help = 'new'; helpOriginal(v); };
    const ap = $('#appeal'); if (ap) ap.onclick = () => { state.help = 'new'; state.helpCat = 'Appeal revocation decision'; helpOriginal(v); };
  }
  function addTicketView(v) {
    v.innerHTML = `<h1 class="pg"><button class="hd-back" id="hdback" aria-label="Back">${icon('arrow-back', 24)}</button>Add Support Ticket</h1>
<div class="card hd-new"><div class="hd-form">
  <div class="form-row"><label>Select</label><select class="inp" id="tcat"><option value="" ${state.helpCat ? '' : 'selected'} disabled>Select</option>${[...(REVOKED ? ['Appeal revocation decision'] : []), ...ISSUES.map(i => i[1])].map(c => `<option ${c === state.helpCat ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
  <div id="tmore" hidden>
    <div class="form-row"><label>Subject</label><input class="inp" id="tsub"></div>
    <div class="form-row"><label>Description</label><textarea class="inp" rows="5" id="tdesc" placeholder="Describe your problem"></textarea></div>
    <div class="form-row"><label>Attachment (optional)</label><input class="inp" type="file"></div>
    <button class="btn pri" id="tsend">Submit</button>
  </div>
</div><img src="assets/contact-us.png" alt="" class="hd-img"></div>`;
    $('#hdback').onclick = () => { state.help = 'tickets'; helpOriginal(v); };
    $('#tcat').onchange = e => { $('#tmore').hidden = false; $('#tsub').value = e.target.value === 'Something else' ? '' : e.target.value; $('#tdesc').placeholder = e.target.value.startsWith('Appeal') ? 'Explain why the decision should be reviewed and attach any evidence' : 'Describe your problem'; };
    if (state.helpCat) { $('#tcat').onchange({ target: $('#tcat') }); state.helpCat = null; }
    $('#tsend').onclick = () => {
      ST.tickets.unshift({ no: 'T-' + (22000 + Math.floor(Math.random() * 900)), subject: $('#tsub').value || $('#tcat').value, cat: $('#tcat').value, status: 'Open', date: S.now().toISOString() });
      state.help = 'tickets'; helpOriginal(v); toast('Ticket sent — we usually reply within 24 hours.');
    };
  }

  function help(v) {
    return helpOriginal(v); // old card-style help desk kept below, unused
    const tab = state.help;
    const issues = REVOKED ? [['⚖️', 'Appeal revocation decision', 'Ask the team to review your case', 'Explain what happened and attach any evidence. Reply within 3 working days.', true], ...ISSUES] : ISSUES;
    v.innerHTML = `<div style="display:flex;align-items:center"><h1 class="pg">Help desk</h1><button class="btn pri" id="newt" style="margin-left:auto">＋ Add Support Ticket</button></div>
<div class="chips"><button class="chip ${tab === 'tickets' ? 'on' : ''}" data-t="tickets">Support Tickets</button><button class="chip ${tab === 'faq' ? 'on' : ''}" data-t="faq">FAQ</button></div>
${tab === 'tickets' ? `
${REVOKED ? `<div class="callout risk"><span class="ci">⚖️</span><div><b>You can appeal until ${F.wdy(REV_END)}</b>After that date your account closes. Your report and the reasons are on the <a href="#revoked">Revocation notice</a> page.</div></div>` : ''}
<div class="sec-title">Most common issues <small>Pick one to open a ticket in one click</small></div>
<div class="issues">${issues.map((x, i) => `<button class="issue ${x[4] ? 'hl' : ''}" data-i="${i}"><span class="e">${x[0]}</span><span><b>${x[1]}</b><small>${x[2]}</small></span></button>`).join('')}</div>
<div class="card" style="margin-top:16px"><h3>My tickets</h3>${ST.tickets.length ? `<table class="tbl"><thead><tr><th>Ticket</th><th>Subject</th><th>Category</th><th>Created</th><th>Status</th></tr></thead><tbody>${ST.tickets.map(k => `<tr><td><b>${k.no}</b></td><td>${esc(k.subject)}</td><td>${esc(k.cat)}</td><td>${F.dy(new Date(k.date))}</td><td><span class="pill ${k.status === 'Resolved' ? 'great' : k.status === 'Open' ? 'info' : 'improve'}">${k.status}</span></td></tr>`).join('')}</tbody></table>` : '<div class="empty">No tickets yet</div>'}</div>`
        : `<div class="callout warn"><span class="ci">⏳</span><div><b>Official FAQs are coming soon</b>The final questions and answers are pending from MCIT. The list below is a placeholder to show the layout.</div></div>
<div class="card">${[
          ['How is my score calculated?', 'You earn up to 60 core points from lessons, reading, quizzes, live webinars, exams and the final project (10 each), plus up to 10 bonus points. See the Learning Journey tab for your breakdown.'],
          ['What does “At risk” mean?', 'Your progress is checked every month, not for the whole program. Below 70% in a month means you are at risk and you will get a warning.'],
          ['When is a month’s content removed?', 'Two weeks after the month ends. You get a reminder 7 days and 2 days before it happens.'],
          ['How do I earn badges?', 'Each of the 16 badges has a clear challenge, like finishing lessons within 24 hours or scoring 100% on quizzes. Open any badge to see your progress.'],
          ['I missed a live webinar. Can I still get points?', 'Yes. Watch the recording within 7 days for 1.5 points, or later for 1 point.'],
          ['What happens if my access is revoked?', 'You keep access to the Help Desk for 7 days, can read the reasons and your full report, and can appeal the decision.'],
          ['Can I log in with my email?', 'Yes. Go to Profile → Login details and turn on “Use my email as username”.'],
          ['How do I submit the final project?', 'Open the Projects tab and follow the 5 upload steps.']
        ].map(([q, a]) => `<details class="faq"><summary>${q} <span class="pill grey nodot" style="font-weight:500">Draft</span></summary><p>${a}</p></details>`).join('')}</div>`}`;
    $$('[data-t]').forEach(b => b.onclick = () => { state.help = b.dataset.t; help(v); });
    $('#newt').onclick = () => ticketForm(issues[issues.length - 1], v);
    $$('.issue').forEach(b => b.onclick = () => ticketForm(issues[+b.dataset.i], v));
  }
  function ticketForm(x, v) {
    const m = modal(`<h3>${x[0]} New support ticket</h3>
${x[3] ? `<div class="callout info"><span class="ci">💡</span><div><b>Quick fix</b>${x[3]}</div></div>` : ''}
<div class="form-row"><label>Category</label><select class="inp" id="tcat">${[...(REVOKED ? ['Appeal revocation decision'] : []), ...ISSUES.map(i => i[1])].map(c => `<option ${c === x[1] ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
<div class="form-row"><label>Subject</label><input class="inp" id="tsub" value="${x[1] === 'Something else' ? '' : esc(x[1])}"></div>
<div class="form-row"><label>Describe the problem</label><textarea class="inp" rows="4" id="tdesc" placeholder="${x[4] ? 'Explain why the decision should be reviewed…' : 'What happened? Which week or lesson?'}"></textarea></div>
<div class="form-row"><label>Attachment (optional)</label><input class="inp" type="file"></div>
<button class="btn pri" id="tsend">Send ticket</button>`);
    $('#tsend', m).onclick = () => {
      ST.tickets.unshift({ no: 'T-' + (22000 + Math.floor(Math.random() * 900)), subject: $('#tsub', m).value || $('#tcat', m).value, cat: $('#tcat', m).value, status: 'Open', date: S.now().toISOString() });
      m.remove(); state.help = 'tickets'; help(v); toast('Ticket sent — we usually reply within 24 hours.');
    };
  }

  /* ---------- 7. PROFILE ---------- */
  function profile(v) {
    const u = state.username;
    v.innerHTML = `<h1 class="pg" style="margin-bottom:2px">${esc(ST.name)}</h1><p class="muted" style="margin:0 0 16px 2px">${ST.email}</p>
<div class="card"><div class="prof"><div class="av"><img src="assets/avatar.png" alt=""><div style="margin-top:8px;color:var(--blue);font-size:13px">⬆ Change</div></div>
<div><h3 style="margin-top:0">Information</h3>
<div class="kv"><div><span>Student ID</span><b>${ST.id}</b></div><div><span>Level</span><b>${P.level} · ${P.name}</b></div><div><span>Birth date</span><b>${ST.birth}</b></div><div><span>Governorate</span><b>${ST.gov}</b></div><div><span>Program</span><b>${P.cohort}</b></div></div>
<div class="form-row" style="max-width:420px"><label>Phone number</label><input class="inp" value="${ST.phone}"></div>
<button class="btn pri" onclick="window.__slpToast('Saved')">Save edits</button>

<h3 style="margin-top:28px">Login details</h3>
<div class="toggle-row" style="max-width:640px"><label class="switch"><input type="checkbox" id="uemail" ${u ? 'checked' : ''}><i></i></label><div><b>Use my email as my username</b><small>Log in with ${ST.email} instead of your student ID.</small></div></div>
<div class="form-row" style="max-width:420px"><label>Username</label><input class="inp" id="uname" value="${u ? ST.email : ST.id}" readonly></div>
<p class="muted" style="font-size:12.5px;max-width:520px;margin-top:-4px">${u ? '✅ You can log in with your email or your student ID.' : 'Right now you log in with your student ID.'}</p>
<button class="btn pri" id="usave">Save login details</button>

<h3 style="margin-top:28px">Change password</h3>
<div class="form-row" style="max-width:420px"><label>New password</label><input class="inp" type="password" placeholder="Enter new password"></div>
<div class="form-row" style="max-width:420px"><label>Confirm new password</label><input class="inp" type="password" placeholder="Enter confirm new password"></div>
<button class="btn pri" onclick="window.__slpToast('Password changed (demo)')">Change password</button>
</div></div></div>`;
    $('#uemail').onchange = e => { state.username = e.target.checked; profile(v); };
    $('#usave').onclick = () => toast(state.username ? 'Done — you can now log in with ' + ST.email : 'Username kept as your student ID');
  }

  /* ---------- revocation notice ---------- */
  function revoked(v) {
    if (!REVOKED) return content(v);
    v.innerHTML = `<div class="rv-hero"><div><h2>Your access to the program has been revoked</h2><p>Decision date: ${F.wdy(REV_DATE)}. You can still use the Help Desk and read your report until ${F.wdy(REV_END)}, 11:59 PM.</p></div><div><div style="font-size:12px;opacity:.85;margin-bottom:6px;text-align:right">Access ends in</div><div class="rv-cd" data-cd="${REV_END.getTime()}"></div></div></div>
<div class="grid2"><div class="card"><h3>Why your access was revoked</h3><ol class="reasons">${ST.decision.reasons.map(r => `<li>${esc(r)}</li>`).join('')}</ol>
${ST.decision.note ? `<p class="muted" style="font-size:13px;margin-top:12px">${esc(ST.decision.note)}</p>` : ''}</div>
<div class="card"><h3>What you can do now</h3>
<div class="callout info"><span class="ci">⚖️</span><div><b>Appeal the decision</b>Open a ticket in the Help Desk and choose “Appeal revocation decision”. Attach any evidence (medical note, technical problem, ticket number). We reply within 3 working days.</div></div>
<div class="callout good"><span class="ci">📄</span><div><b>Your record is kept</b>Your score (${F.score(S.computeScore(ST).total)} points) and activity history stay on file.</div></div>
<div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn pri" href="#help">Go to Help Desk</a><button class="btn sec" id="rpt">View full report</button><button class="btn ghost" id="rptp">Download PDF</button></div></div></div>
<div class="sec-title">Your progress report <small>Also sent to your email on ${F.wd(REV_DATE)}</small></div>
<div id="rptbox">${S.renderReport(ST, 'assets/')}</div>`;
    $('#rpt').onclick = () => $('#rptbox').scrollIntoView({ behavior: 'smooth' });
    $('#rptp').onclick = () => window.print();
    tick();
  }

  shell();
  window.addEventListener('hashchange', route);
  route();
})();
