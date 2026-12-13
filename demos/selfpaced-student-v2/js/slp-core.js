/* =====================================================================
   DECI Self-Learning Program (SLP) — shared core
   Used by the student demo (selfpaced-student-v2) and the admin demo
   (selfpaced-admin). Plain browser JS, no build step.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------------- Demo clock ----------------
     The demo is frozen to Mon 22 Mar 2027 10:40 (Cairo): Week 9 / Month 3 of the
     MCIT master plan (DECI-SL Master Plan 6-12-2026), right after Revoke #2.
     The clock still ticks from page load so the countdowns move. */
  const DEMO_START = new Date(2027, 2, 22, 10, 40).getTime();
  const LOADED = Date.now();
  let offset = 0; // presenter "time travel" in ms
  function now() { return new Date(DEMO_START + (Date.now() - LOADED) + offset); }
  function setOffsetTo(target) { offset = target.getTime() - (DEMO_START + (Date.now() - LOADED)); }

  /* ---------------- Program calendar (from the MCIT master plan) ---------------- */
  const D = (y, m, d, h, mi) => new Date(y, m - 1, d, h || 0, mi || 0); // local time, month 1-12
  // Self-paced week start dates (Saturday). Weeks run Sat -> Fri. Gaps are "Days off" / webinar / freeze periods.
  const WEEK_STARTS = [
    D(2027, 1, 2), D(2027, 1, 9), D(2027, 1, 23), D(2027, 1, 30),          // Month 1 (days off 16 – 22 Jan)
    D(2027, 2, 13), D(2027, 2, 20), D(2027, 2, 27), D(2027, 3, 6),         // Month 2
    D(2027, 3, 20), D(2027, 3, 27), D(2027, 4, 3), D(2027, 4, 10),         // Month 3
    D(2027, 4, 24), D(2027, 5, 1), D(2027, 5, 8), D(2027, 6, 5),           // Month 4 (days off 15 May – 4 Jun)
    D(2027, 7, 3), D(2027, 7, 10), D(2027, 7, 17), D(2027, 7, 24)          // Month 5 (days off 12 – 25 Jun before Webinar 4)
  ];
  const PROGRAM = {
    name: 'Computer Fundamentals',
    level: 'Level 1',
    cohort: 'DECI Self-Learning 2027 · Batch 1',
    start: WEEK_STARTS[0],
    weeks: [
      'Introduction to Computers and Hardware Basics', 'Inside the Computer',
      'Software Basics and Operating Systems', 'Algorithms and Problem-Solving',
      'Introduction to Programming and Computational Thinking', 'Block-Based Coding pt 1',
      'Block-Based Coding pt 2', 'Text-Based Coding', 'Mobile App Development',
      'Designing Interfaces with MIT App Inventor', 'MIT Game with MIT App Inventor',
      'MIT Calculator App', 'What Is Artificial Intelligence?', 'Machine Learning Basics',
      'Introduction to Computer Vision', 'Natural Language Processing',
      'Networking and Internet', 'Google Sheets Basics', 'Google Docs and Slides',
      'Final Level Project'
    ],
    // Webinar dates from the plan (Saturdays after each month); 7 PM is a demo assumption
    webinars: [
      { n: 1, title: 'Month 1 wrap-up: computers & problem-solving', at: D(2027, 2, 6, 19), host: 'Eng. Nour El-Din', mins: 60 },
      { n: 2, title: 'From blocks to text-based code', at: D(2027, 3, 13, 19), host: 'Eng. Salma Fathy', mins: 60 },
      { n: 3, title: 'Building your first mobile app', at: D(2027, 4, 17, 19), host: 'Eng. Nour El-Din', mins: 60 },
      { n: 4, title: 'AI around us: live Q&A', at: D(2027, 6, 26, 19), host: 'Dr. Hany Mostafa', mins: 60 },
      { n: 5, title: 'Final project clinic', at: D(2027, 7, 31, 19), host: 'Eng. Salma Fathy', mins: 75 }
    ],
    // Exam #1 and #2 are in the plan; the third exam has no date in the plan yet (TBC)
    exams: [
      { n: 1, title: 'Exam 1', cover: 'Weeks 1 – 8', at: D(2027, 3, 15, 11), mins: 45, questions: 30 },
      { n: 2, title: 'Exam 2', cover: 'Weeks 9 – 16', at: D(2027, 6, 28, 11), mins: 45, questions: 30 },
      { n: 3, title: 'Final Exam', cover: 'Weeks 1 – 20', at: D(2027, 8, 7, 11), mins: 60, questions: 40, tbc: true }
    ],
    // "Platform Freeze & Progress Validation" — a month's points close here (content stays available)
    freezes: [D(2027, 2, 7), D(2027, 3, 16), D(2027, 4, 18), D(2027, 6, 29), D(2027, 8, 15)],
    // Revoke decisions (Revoke #1 – #4) and the final graduation status
    revokes: [D(2027, 2, 11), D(2027, 3, 18), D(2027, 4, 22), D(2027, 7, 1), D(2027, 8, 26)],
    events: [
      { at: D(2026, 12, 27), kind: 'info', label: 'Orientation recorded session (Week 0)' },
      { at: D(2027, 1, 16), end: D(2027, 1, 22), kind: 'off', label: 'Days off' },
      { at: D(2027, 5, 15), end: D(2027, 6, 4), kind: 'off', label: 'Days off' },
      { at: D(2027, 6, 12), end: D(2027, 6, 25), kind: 'off', label: 'Days off' },
      { at: D(2027, 8, 14), kind: 'project', label: 'Final project submission' },
      { at: D(2027, 8, 26), kind: 'grad', label: 'MCIT graduation status' }
    ],
    projectDue: D(2027, 8, 14, 23, 59),
    revokeGraceDays: 7      // revoked students keep help-desk access for 7 days
  };

  const DAY = 864e5;
  function weekStart(n) { return WEEK_STARTS[n - 1]; }
  function weekEnd(n) { const s = WEEK_STARTS[n - 1]; return new Date(s.getFullYear(), s.getMonth(), s.getDate() + 6, 23, 59); } // Friday 11:59 PM
  function monthOfWeek(n) { return Math.ceil(n / 4); }
  function monthStart(m) { return weekStart((m - 1) * 4 + 1); }
  function monthEnd(m) { return weekEnd(m * 4); }
  function monthLock(m) { return new Date(PROGRAM.freezes[m - 1].getTime() - 60000); } // points close when the platform freeze starts
  function monthRevoke(m) { return PROGRAM.revokes[m - 1]; }
  function monthEvents(m) { // everything that happens from the month's first week to the next month's first week
    const a = monthStart(m), b = m < 5 ? monthStart(m + 1) : D(2027, 9, 1);
    const ev = [];
    PROGRAM.webinars.forEach(w => { if (w.at >= a && w.at < b) ev.push({ at: w.at, kind: 'web', label: 'Webinar ' + w.n }); });
    PROGRAM.exams.forEach(e => { if (e.at >= a && e.at < b) ev.push({ at: e.at, kind: 'exam', label: e.title + (e.tbc ? ' (date TBC)' : '') }); });
    ev.push({ at: PROGRAM.freezes[m - 1], kind: 'freeze', label: m < 5 ? 'Platform freeze & progress validation' : 'Platform freeze & graduation validation' });
    if (m < 5) ev.push({ at: PROGRAM.revokes[m - 1], kind: 'revoke', label: 'Revoke #' + m + ' decisions' });
    PROGRAM.events.forEach(e => { if ((m === 1 && e.kind === 'info') || (e.at >= a && e.at < b)) ev.push(e); });
    return ev.sort((x, y) => x.at - y.at);
  }
  function currentWeek(d) { d = d || now(); let n = 1; while (n < 20 && weekStart(n + 1) <= d) n++; return n; }
  function currentMonth(d) { return monthOfWeek(currentWeek(d)); }

  const fmt = {
    d: d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    dy: d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    wd: d => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
    wdy: d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    t: d => d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase(),
    n: (x, p = 1) => (Math.round(x * Math.pow(10, p)) / Math.pow(10, p)).toFixed(p).replace(/\.0+$/, '')
  };
  function monthLabel(m) { return 'Month ' + m; }
  function monthRange(m) { return fmt.d(monthStart(m)) + ' – ' + fmt.d(monthEnd(m)); }

  /* ---------------- Badges (16 arcade emblems, from the proposal) ---------------- */
  const C = {
    orange: ['#FF8A1F', '#FFB366'], red: ['#F2611D', '#FF9A5C'], green: ['#2F8F5B', '#5DBB87'],
    blue: ['#1D6FE8', '#5EA0FF'], navy: ['#1E3E9E', '#4C6FD6'], sky: ['#16A3E8', '#6CCBFA'],
    gold: ['#C69214', '#E9C25A']
  };
  const BADGES = [
    { id: 'speedrunner', name: 'Speedrunner', desc: 'Lessons within 24h of release, 5 times.', color: 'orange', icon: 'bolt', goal: 5 },
    { id: 'unstoppable', name: 'Unstoppable', desc: '8 weeks in a row, all on time.', color: 'red', icon: 'flame', goal: 8 },
    { id: 'cleansweep', name: 'Clean Sweep', desc: 'A full month done on time.', color: 'green', icon: 'calendar', goal: 1 },
    { id: 'bullseye', name: 'Bullseye', desc: '100% first try on 3 quizzes.', color: 'blue', icon: 'target', goal: 3 },
    { id: 'bossbreaker', name: 'Boss Breaker', desc: '85%+ in any of the 3 exams.', color: 'navy', icon: 'sword', goal: 1 },
    { id: 'rewind', name: 'Rewind', desc: 'Rewatch 10 lessons on a later day.', color: 'sky', icon: 'rewind', goal: 10 },
    { id: 'deepdiver', name: 'Deep Diver', desc: 'Reading on 3 days, in 6 weeks.', color: 'blue', icon: 'doc', goal: 6 },
    { id: 'micdrop', name: 'Mic Drop', desc: 'Speak or answer polls in 3 webinars.', color: 'orange', icon: 'mic', goal: 3 },
    { id: 'neverafk', name: 'Never AFK', desc: '4 of the 5 webinars live.', color: 'blue', icon: 'gamepad', goal: 4 },
    { id: 'carry', name: 'Carry', desc: '5 helpful answers, mentor-approved.', color: 'green', icon: 'heart', goal: 5 },
    { id: 'encore', name: 'Encore', desc: '3 webinars live, then rewatched.', color: 'navy', icon: 'tv', goal: 3 },
    { id: 'comeback', name: 'Comeback Kid', desc: 'After a warning, 3 weeks on time.', color: 'red', icon: 'turn', goal: 3 },
    { id: 'glitch', name: 'Glitch Hunter', desc: 'Report a confirmed platform bug.', color: 'green', icon: 'bug', goal: 1 },
    { id: 'mastermind', name: 'Mastermind', desc: '90%+ final project, or showcase.', color: 'gold', icon: 'bulb', goal: 1 },
    { id: 'hattrick', name: 'Hat Trick', desc: '3 badges in the same month.', color: 'orange', icon: 'stars', goal: 3 },
    { id: 'completionist', name: 'Completionist', desc: 'Collect 12 of the other badges.', color: 'gold', icon: 'trophy', goal: 12 }
  ];
  const BADGE = Object.fromEntries(BADGES.map(b => [b.id, b]));

  const GLYPH = {
    bolt: '<path d="M13.2 2.5 5 13.6h6.1l-1.2 7.9 8.2-11.2h-6.1z" fill="#fff"/>',
    flame: '<path d="M12 2.6c.6 3.3 5.6 5.4 5.6 10.6a5.6 5.6 0 0 1-11.2 0c0-2.6 1.4-4.3 2.6-5.3-.1 1.9.8 3.1 2 3.4-.4-3.6-.2-6.2 1-8.7z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
    calendar: '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M9 15l2.2 2.2L15.5 13"/></g>',
    target: '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/></g><circle cx="12" cy="12" r="2" fill="#fff"/>',
    sword: '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 4.5 9 15M19.5 4.5l-.6 3.4M19.5 4.5l-3.4.6M6.5 12.5l5 5M8 16l-3.5 3.5"/></g>',
    rewind: '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.6 13.2A7.6 7.6 0 1 1 17.4 6.6"/><path d="M18 2.8v4.4h-4.4"/></g><path d="M10.2 9.2v6.2l5-3.1z" fill="#fff"/>',
    doc: '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5h9.5L19 7v13.5H6z"/><path d="M9 9.5h7M9 13h7M9 16.5h4.5"/></g>',
    mic: '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3.5"/></g>',
    gamepad: '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7.5h10a4.5 4.5 0 0 1 4.5 4.5v.5a3.8 3.8 0 0 1-6.6 2.5H9.1a3.8 3.8 0 0 1-6.6-2.5V12A4.5 4.5 0 0 1 7 7.5z"/><path d="M6.5 12h4M8.5 10v4"/></g><circle cx="15.3" cy="11" r="1.1" fill="#fff"/><circle cx="17.6" cy="13.2" r="1.1" fill="#fff"/>',
    heart: '<path d="M12 20.3s-7.6-4.6-7.6-10.4A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.6 2.7c0 5.8-7.6 10.4-7.6 10.4z" fill="#fff"/><path d="M12 10.3v5.2M9.4 12.9h5.2" stroke="#1B2559" stroke-width="2" stroke-linecap="round"/>',
    tv: '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="15.5" height="11" rx="2"/><path d="M8 21h5.5M10.75 18v3M18.5 5l2.5-2.5M20.5 8h1.5"/></g><path d="M9.2 9.8v5.4l4.4-2.7z" fill="#fff"/>',
    turn: '<g fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 19v-3.2a6.3 6.3 0 0 1 6.3-6.3H19"/><path d="M15 5.5l4 4-4 4"/></g>',
    bug: '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="7.5" y="8" width="9" height="12" rx="4.5"/><path d="M9.5 8a2.5 2.5 0 0 1 5 0M12 11v9M7.5 12H4M7.5 16H4.5M16.5 12H20M16.5 16h3M8.5 5.5 7 4M15.5 5.5 17 4"/></g>',
    bulb: '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0-3.8 10.6c.8.7 1.3 1.6 1.3 2.6V17h5v-.8c0-1 .5-1.9 1.3-2.6A6 6 0 0 0 12 3z"/><path d="M9.8 20.5h4.4M10 10.8l2 2 2-2"/></g>',
    stars: '<g fill="#fff"><path d="m12 3 1.4 2.9 3.1.4-2.3 2.2.6 3.1L12 10.1l-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z"/><path d="m7 12.8 1.2 2.4 2.6.4-1.9 1.8.5 2.6L7 18.8 4.6 20l.5-2.6-1.9-1.8 2.6-.4z"/><path d="m17 12.8 1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z"/></g>',
    trophy: '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 3.5h9v5.5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5.5H4.5a3.2 3.2 0 0 0 3.4 4.4M16.5 5.5h3a3.2 3.2 0 0 1-3.4 4.4M12 13.5v3.5M8 20.5h8M9.5 17h5v3.5h-5z"/></g>'
  };
  let uid = 0;
  function badgeSVG(id, opts) {
    opts = opts || {};
    const b = BADGE[id]; const [c1, c2] = C[b.color]; const k = 'bg' + (++uid);
    const locked = !!opts.locked;
    return `<svg class="slp-badge${locked ? ' is-locked' : ''}" viewBox="0 0 100 116" width="${opts.size || 64}" height="${(opts.size || 64) * 1.16}" role="img" aria-label="${b.name}">
<defs><linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>
<path d="M50 3 93 17v40c0 28-19 46-43 55C26 103 7 85 7 57V17z" fill="url(#${k})"/>
<path d="M50 3 93 17v40c0 28-19 46-43 55C26 103 7 85 7 57V17z" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="1.5"/>
<path d="M50 13 84 24.5V57c0 22-14.6 37-34 44.6C30.6 94 16 79 16 57V24.5z" fill="#1B2559"/>
<path d="M50 13 84 24.5V40C70 34 32 34 16 42V24.5z" fill="#ffffff" opacity=".07"/>
<g transform="translate(29 30) scale(1.75)">${GLYPH[b.icon]}</g>
<rect x="27" y="90" width="46" height="12" rx="3" fill="${c1}" stroke="#1B2559" stroke-width="1"/>
<text x="50" y="98.6" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="6.6" font-weight="700" fill="#1B2559" letter-spacing=".2">DECI 26/27</text>
</svg>`;
  }

  /* ---------------- SLP logo (new, matches DECI / iSchool palette) ---------------- */
  function slpLogo(h) {
    h = h || 46;
    return `<svg class="slp-logo" viewBox="0 0 196 60" height="${h}" role="img" aria-label="SLP · Self-Learning Program">
<defs><linearGradient id="slpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2D8CFF"/><stop offset="1" stop-color="#0057D9"/></linearGradient></defs>
<rect x="2" y="4" width="52" height="52" rx="15" fill="url(#slpg)"/>
<path d="M12 40.5c5-1.8 10-1.8 16 1.5V22.5c-6-3.3-11-3.3-16-1.5z" fill="#fff" opacity=".95"/>
<path d="M44 40.5c-5-1.8-10-1.8-16 1.5V22.5c6-3.3 11-3.3 16-1.5z" fill="#fff" opacity=".75"/>
<path d="M28 13.5l2.2 4.3 4.6.6-3.4 3.2.9 4.7L28 24l-4.3 2.3.9-4.7-3.4-3.2 4.6-.6z" fill="#FFBB1C"/>
<path d="M17.5 46.5c4-2 8-2 10.5 0 2.5-2 6.5-2 10.5 0" fill="none" stroke="#FFBB1C" stroke-width="2.4" stroke-linecap="round"/>
<text x="64" y="33" font-family="'Somar Rounded','Segoe UI',Arial,sans-serif" font-size="27" font-weight="800" fill="#16215B" letter-spacing="1">SLP</text>
<rect x="119" y="13" width="40" height="15" rx="7.5" fill="#FFBB1C"/>
<text x="139" y="24" text-anchor="middle" font-family="'Somar Rounded','Segoe UI',Arial,sans-serif" font-size="9.5" font-weight="700" fill="#16215B">26/27</text>
<text x="64.5" y="49" font-family="'Somar Rounded','Segoe UI',Arial,sans-serif" font-size="10.6" font-weight="600" fill="#056FEC" letter-spacing=".25">Self-Learning Program</text>
</svg>`;
  }

  /* ---------------- Scoring (proposal rules) ----------------
     core 60 = 6 categories × 10, bonus ≤ 2 / month and ≤ 10 total.
     raw student:
       weeks:  [{v:0|1 lesson watched ≥90%, r:0|1 reading finished, q:null|0-100 quiz, ontime:bool}]  (index 0 = week 1)
       webinars: ['live'|'rec'|'late'|'missed'|...]  rec = recording within 7 days
       exams: [null|0-100|'missed']
       project: null|0-10
       bonus: [{key,label,pts,month,date}]
  */
  const CATS = [
    { key: 'videos', label: 'Recorded lessons', short: 'Videos', rule: '½ point per lesson watched to at least 90%' },
    { key: 'reading', label: 'Reading content', short: 'Reading', rule: '½ point per week when the reading is finished' },
    { key: 'quizzes', label: 'Quizzes', short: 'Quizzes', rule: '½ point per lesson quiz, scaled by score' },
    { key: 'webinars', label: 'Live webinars', short: 'Webinars', rule: '2 live · 1.5 recording ≤7 days · 1 later' },
    { key: 'exams', label: 'Exams', short: 'Exams', rule: '3.33 points per exam, scaled by score' },
    { key: 'project', label: 'Final project', short: 'Project', rule: 'Project rubric score out of 10' }
  ];
  const WEB_PTS = { live: 2, rec: 1.5, late: 1, missed: 0 };

  function computeScore(raw, at) {
    at = at || now();
    const cw = currentWeek(at);
    const released = cw; // weeks released so far (current week included, so earned can never exceed available)
    const s = { videos: 0, reading: 0, quizzes: 0, webinars: 0, exams: 0, project: 0 };
    const avail = { videos: 0, reading: 0, quizzes: 0, webinars: 0, exams: 0, project: 0 };
    raw.weeks.forEach((w, i) => {
      if (!w) return;
      s.videos += (w.v || 0) * 0.5; s.reading += (w.r || 0) * 0.5;
      s.quizzes += w.q == null ? 0 : 0.5 * w.q / 100;
    });
    avail.videos = avail.reading = avail.quizzes = released * 0.5;
    PROGRAM.webinars.forEach((wb, i) => {
      const st = raw.webinars[i];
      if (wb.at < at) avail.webinars += 2;
      if (st && WEB_PTS[st] != null) s.webinars += WEB_PTS[st];
    });
    PROGRAM.exams.forEach((ex, i) => {
      const v = raw.exams[i];
      if (ex.at < at) avail.exams += 10 / 3;
      if (typeof v === 'number') s.exams += (10 / 3) * v / 100;
    });
    if (raw.project != null) s.project = raw.project;
    if (PROGRAM.projectDue < at) avail.project = 10;
    // bonus caps
    const perMonth = {}; let bonus = 0;
    (raw.bonus || []).forEach(b => {
      const used = perMonth[b.month] || 0; const add = Math.max(0, Math.min(b.pts, 2 - used, 10 - bonus));
      perMonth[b.month] = used + add; bonus += add;
    });
    const core = Object.values(s).reduce((a, b) => a + b, 0);
    const coreAvail = Object.values(avail).reduce((a, b) => a + b, 0);
    return {
      cats: CATS.map(c => ({ ...c, earned: s[c.key], avail: avail[c.key], max: 10 })),
      core, coreAvail, bonus, total: core + bonus, max: 70,
      pace: coreAvail ? core / coreAvail : 1
    };
  }

  // a month's window runs from its first week to the next month's first week, so it holds that month's webinar, exam and freeze
  function monthWindow(m) { return [monthStart(m), m < 5 ? monthStart(m + 1) : D(2027, 9, 1)]; }
  const WEB_PCT = { live: 100, rec: 75, late: 50, missed: 0 };
  function monthStats(raw, m, at) {
    at = at || now();
    const cw = currentWeek(at);
    const weeks = [1, 2, 3, 4].map(k => (m - 1) * 4 + k).filter(n => n <= cw);
    if (!weeks.length) return null;
    const [a, b] = monthWindow(m);
    // webinars and exams that belong to this month (held or still to come)
    const webs = PROGRAM.webinars.map((w, i) => ({ ...w, i })).filter(w => w.at >= a && w.at < b).map(w => {
      const held = w.at.getTime() + w.mins * 6e4 < at.getTime(), st = raw.webinars[w.i] || 'missed';
      return { n: w.n, at: w.at, held, status: held ? st : 'upcoming', pct: held ? WEB_PCT[st] : null };
    });
    const exs = PROGRAM.exams.map((e, i) => ({ ...e, i })).filter(e => e.at >= a && e.at < b).map(e => {
      const held = e.at.getTime() + e.mins * 6e4 < at.getTime(), v = raw.exams[e.i];
      return { n: e.n, title: e.title, at: e.at, tbc: e.tbc, held, status: held ? (typeof v === 'number' ? 'done' : 'missed') : 'upcoming', pct: held ? (typeof v === 'number' ? v : 0) : null };
    });
    // only weeks whose deadline has passed count
    const counted = weeks.filter(n => n < cw);
    const base = { m, weeks, webs, exs, done: m < currentMonth(at), lock: monthLock(m), locked: monthLock(m) < at };
    if (!counted.length) return { ...base, videos: 0, reading: 0, quizzes: 0, score: 0, status: 'pending', empty: true };
    let v = 0, r = 0, q = 0;
    counted.forEach(n => { const w = raw.weeks[n - 1] || {}; v += w.v || 0; r += w.r || 0; q += w.q == null ? 0 : w.q; });
    const videos = 100 * v / counted.length, reading = 100 * r / counted.length, quizzes = q / counted.length;
    // monthly % = average of every part that is due: videos, reading, quizzes + this month's held webinar and exam
    const parts = [videos, reading, quizzes, ...webs.filter(w => w.held).map(w => w.pct), ...exs.filter(e => e.held).map(e => e.pct)];
    const score = parts.reduce((x, y) => x + y, 0) / parts.length;
    const status = score >= 90 ? 'great' : score >= 70 ? 'improve' : 'risk';
    return { ...base, videos, reading, quizzes, score, status };
  }

  /* points earned / released inside one month (lessons, reading, quizzes + webinars and exams held that month) */
  function monthPoints(raw, m, at) {
    at = at || now();
    const cw = currentWeek(at); const [ms, me] = monthWindow(m);
    let earned = 0, avail = 0;
    for (let n = (m - 1) * 4 + 1; n <= Math.min(m * 4, cw); n++) {
      const w = raw.weeks[n - 1] || {};
      earned += (w.v || 0) * .5 + (w.r || 0) * .5 + (w.q == null ? 0 : .5 * w.q / 100); avail += 1.5;
    }
    PROGRAM.webinars.forEach((wb, i) => { if (wb.at >= ms && wb.at < me && wb.at < at) { avail += 2; earned += WEB_PTS[raw.webinars[i]] || 0; } });
    PROGRAM.exams.forEach((ex, i) => { if (ex.at >= ms && ex.at < me && ex.at < at) { avail += 10 / 3; const v = raw.exams[i]; if (typeof v === 'number') earned += (10 / 3) * v / 100; } });
    const bonus = Math.min(2, (raw.bonus || []).filter(b => b.month === m).reduce((a, b) => a + b.pts, 0));
    return { earned, avail, bonus };
  }

  /* sequential access: a week opens only when it is released AND the previous week is completed */
  function weekComplete(raw, n) { const w = raw.weeks[n - 1]; return !!(w && w.v && w.r && w.q != null); }
  function weekUnlocked(raw, n, at) { return n <= currentWeek(at) && (n === 1 || weekComplete(raw, n - 1)); }
  function frontierWeek(raw, at) { const cw = currentWeek(at); let n = 1; while (n < cw && weekComplete(raw, n)) n++; return n; } // the week the student must finish next
  function weeksCompleted(raw, at) { let k = 0; for (let n = 1; n <= currentWeek(at); n++) if (weekComplete(raw, n)) k++; return k; }

  const STATUS_TXT = { great: 'Great performance', improve: 'Needs improvement', risk: 'At risk', pending: 'First week in progress' };

  function badgeProgress(raw) {
    const out = {};
    BADGES.forEach(b => {
      const earned = (raw.badges || []).find(x => x.id === b.id);
      const p = (raw.badgeProgress || {})[b.id] || 0;
      out[b.id] = { earned: !!earned, date: earned ? earned.date : null, progress: earned ? b.goal : Math.min(p, b.goal), goal: b.goal };
    });
    return out;
  }

  /* ---------------- Report (sent to the student on revoke / downloadable) ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function bar(p, cls) { p = Math.max(0, Math.min(100, p)); return `<span class="rp-bar ${cls || ''}"><i style="width:${p}%"></i></span>`; }
  function statusCls(p) { return p >= 90 ? 'great' : p >= 70 ? 'improve' : 'risk'; }

  function renderReport(st, assetBase) {
    assetBase = assetBase || 'assets/';
    const at = now();
    const sc = computeScore(st, at);
    const months = [1, 2, 3, 4, 5].map(m => monthStats(st, m, at)).filter(Boolean);
    const bp = badgeProgress(st);
    const earned = BADGES.filter(b => bp[b.id].earned);
    const dec = st.decision || { type: 'continue' };
    const decTxt = { continue: 'Active · Continue', warning: 'Active · Warning', revoked: 'Revoked' }[dec.type];
    const cw = currentWeek(at);
    const rows = sc.cats.map(c => `<tr><td>${c.label}<small>${c.rule}</small></td><td class="num">${fmt.n(c.earned, 2)}</td><td class="num">${fmt.n(c.avail, 2)}</td><td class="num">10</td><td>${bar(c.avail ? 100 * c.earned / c.avail : 0, statusCls(c.avail ? 100 * c.earned / c.avail : 100))}</td></tr>`).join('');
    const mrows = months.map(m => `<tr><td><b>${monthLabel(m.m)}</b><small>${monthRange(m.m)}${m.done ? '' : ' · in progress'}</small></td><td class="num">${Math.round(m.videos)}%</td><td class="num">${Math.round(m.reading)}%</td><td class="num">${Math.round(m.quizzes)}%</td><td>${[...m.webs.filter(w => w.held).map(w => 'Webinar ' + w.n + ': ' + w.pct + '%'), ...m.exs.filter(e => e.held).map(e => e.title + ': ' + (e.status === 'missed' ? 'absent' : e.pct + '%'))].join('<br>') || '—'}</td><td><span class="rp-pill ${m.status}">${STATUS_TXT[m.status]} · ${Math.round(m.score)}%</span></td></tr>`).join('');
    const wrows = PROGRAM.webinars.filter(w => w.at < at).map((w, i) => {
      const s = st.webinars[i] || 'missed';
      const t = { live: 'Attended live', rec: 'Recording ≤ 7 days', late: 'Recording (late)', missed: 'Missed' }[s];
      return `<tr><td>Webinar ${w.n} · ${esc(w.title)}</td><td>${fmt.dy(w.at)}</td><td><span class="rp-pill ${s === 'live' ? 'great' : s === 'missed' ? 'risk' : 'improve'}">${t}</span></td><td class="num">${WEB_PTS[s]}</td></tr>`;
    }).join('') || '<tr><td colspan="4" class="muted">No webinars held yet</td></tr>';
    const erows = PROGRAM.exams.filter(e => e.at < at).map((e, i) => {
      const v = st.exams[i];
      return `<tr><td>${e.title} · ${e.cover}</td><td>${fmt.dy(e.at)}</td><td>${typeof v === 'number' ? `<span class="rp-pill ${statusCls(v)}">${v}%</span>` : '<span class="rp-pill risk">Missed / absent</span>'}</td><td class="num">${typeof v === 'number' ? fmt.n(10 / 3 * v / 100, 2) : 0}</td></tr>`;
    }).join('') || '<tr><td colspan="4" class="muted">No exams held yet</td></tr>';
    const warns = (st.warnings || []).map(w => `<li><b>${fmt.dy(new Date(w.date))}</b> — ${esc(w.title)}<small>${esc(w.detail || '')}</small></li>`).join('');
    const missed = st.weeks.slice(0, cw - 1).map((w, i) => (!w || (!w.v && !w.r)) ? i + 1 : null).filter(Boolean);
    let decisionBlock = '';
    if (dec.type === 'revoked') {
      const until = new Date(new Date(dec.date).getTime() + PROGRAM.revokeGraceDays * DAY);
      decisionBlock = `<section class="rp-sec rp-revoke"><h3>Revocation decision</h3>
<div class="rp-grid3"><div><span>Decision date</span><b>${fmt.dy(new Date(dec.date))}</b></div><div><span>Platform access ends</span><b>${fmt.dy(until)} · 11:59 PM</b></div><div><span>Access until then</span><b>Help Desk only</b></div></div>
<h4>Reasons for revocation</h4><ol>${(dec.reasons || []).map(r => `<li>${esc(r)}</li>`).join('')}</ol>
${dec.note ? `<p class="rp-note"><b>Note from the program team:</b> ${esc(dec.note)}</p>` : ''}
<h4>What you can do</h4><ul class="rp-steps"><li>Open the <b>Help Desk</b> and choose <b>“Appeal revocation decision”</b> before ${fmt.dy(until)}.</li><li>Attach any evidence (medical note, technical issue reference, ticket number).</li><li>The program team replies within 3 working days. Your score and badges are kept on record.</li></ul></section>`;
    } else if (dec.type === 'warning') {
      decisionBlock = `<section class="rp-sec rp-warn"><h3>Warning issued</h3><p>${esc((dec.reasons || []).join(' · '))}</p><p>Finish the next 2 weeks on time to clear the warning and earn the <b>Comeback</b> bonus (+1).</p></section>`;
    }
    return `<article class="slp-report">
<header class="rp-head"><div class="rp-logos"><img src="${assetBase}mcit.png" alt="MCIT"><img src="${assetBase}deci.png" alt="DECI">${slpLogo(40)}</div>
<div class="rp-title"><span>Student progress report</span><h2>${esc(st.name)}</h2><p>${esc(st.id)} · ${PROGRAM.name} ${PROGRAM.level} · Generated ${fmt.dy(at)} (Week ${cw})</p></div>
<span class="rp-status ${dec.type}">${decTxt}</span></header>
<section class="rp-sec rp-info"><div><span>Email</span><b>${esc(st.email)}</b></div><div><span>Phone</span><b>${esc(st.phone || '—')}</b></div><div><span>Governorate</span><b>${esc(st.gov || '—')}</b></div><div><span>Joined</span><b>${fmt.dy(PROGRAM.start)}</b></div></section>
<section class="rp-kpis">
<div><span>Total score</span><b>${fmt.n(sc.total)}<small> / 70</small></b><em>${fmt.n(sc.core)} core + ${fmt.n(sc.bonus)} bonus</em></div>
<div><span>Pace</span><b class="${statusCls(sc.pace * 100)}">${Math.round(sc.pace * 100)}%</b><em>of ${fmt.n(sc.coreAvail)} points released so far</em></div>
<div><span>Badges</span><b>${earned.length}<small> / 16</small></b><em>${earned.slice(0, 3).map(b => b.name).join(', ') || 'None yet'}</em></div>
<div><span>Warnings</span><b class="${(st.warnings || []).length ? 'risk' : 'great'}">${(st.warnings || []).length}</b><em>${missed.length} week(s) with no activity</em></div>
</section>
${decisionBlock}
<section class="rp-sec"><h3>Score breakdown</h3><table class="rp-table"><thead><tr><th>Category</th><th class="num">Earned</th><th class="num">Available so far</th><th class="num">Max</th><th>Of available</th></tr></thead><tbody>${rows}
<tr class="tot"><td>Bonus points</td><td class="num">${fmt.n(sc.bonus, 2)}</td><td class="num">—</td><td class="num">10</td><td></td></tr></tbody></table></section>
<section class="rp-sec"><h3>Monthly progress</h3><table class="rp-table"><thead><tr><th>Month</th><th class="num">Videos</th><th class="num">Reading</th><th class="num">Quizzes</th><th>Webinar / exam</th><th>Status</th></tr></thead><tbody>${mrows}</tbody></table></section>
<div class="rp-two"><section class="rp-sec"><h3>Live webinars</h3><table class="rp-table"><tbody>${wrows}</tbody></table></section>
<section class="rp-sec"><h3>Exams</h3><table class="rp-table"><tbody>${erows}</tbody></table></section></div>
<section class="rp-sec"><h3>Badges earned</h3><div class="rp-badges">${earned.map(b => `<figure>${badgeSVG(b.id, { size: 44 })}<figcaption>${b.name}</figcaption></figure>`).join('') || '<p class="muted">No badges earned yet.</p>'}</div></section>
<section class="rp-sec"><h3>Warnings history</h3>${warns ? `<ul class="rp-timeline">${warns}</ul>` : '<p class="muted">No warnings.</p>'}${missed.length ? `<p class="muted">Weeks with no lesson or reading activity: ${missed.map(n => 'W' + n).join(', ')}</p>` : ''}</section>
<footer class="rp-foot">DECI Self-Learning Program 2027 · iSchool for MCIT · This report is generated automatically from platform activity.</footer>
</article>`;
  }

  window.SLP = {
    now, setOffsetTo, DAY, PROGRAM, weekStart, weekEnd, monthOfWeek, monthStart, monthEnd, monthLock,
    currentWeek, currentMonth, monthLabel, monthRange, fmt, BADGES, BADGE, badgeSVG, slpLogo, CATS, WEB_PTS,
    computeScore, monthStats, monthPoints, monthWindow, monthRevoke, monthEvents, weekComplete, weekUnlocked, frontierWeek, weeksCompleted, STATUS_TXT, badgeProgress, renderReport, esc
  };
})();
