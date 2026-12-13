/* Three demo personas, frozen at Week 9 / Month 3 (Mon 22 Mar 2027) of the MCIT master plan. */
(function () {
  const W = (v, r, q) => ({ v, r, q });
  window.SLP_STUDENTS = {
    good: {
      key: 'good', label: 'Good student',
      name: 'Mariam Hassan', first: 'Mariam', id: 'DECI-SP-S-359301',
      email: 'mariam.hassan@deci-self.ischooltech.com', phone: '+20 115 478 9737', gov: 'Giza', birth: '2014-03-18',
      weeks: [W(1, 1, 100), W(1, 1, 95), W(1, 1, 100), W(1, 1, 90), W(1, 1, 100), W(1, 1, 95), W(1, 1, 100), W(1, 1, 85), W(1, 0, null)],
      webinars: ['live', 'live'], exams: [92], project: null,
      bonus: [
        { label: 'Speedrunner · Week 1 lessons within 48h', pts: .5, month: 1, date: '2027-01-03' },
        { label: 'Bullseye · Week 1 quiz 100% first try', pts: .5, month: 1, date: '2027-01-04' },
        { label: 'Clean sweep · Month 1 done before the next release', pts: 1, month: 1, date: '2027-02-05' },
        { label: 'Mic drop · answered the poll in Webinar 1', pts: .5, month: 2, date: '2027-02-06' },
        { label: 'Encore · rewatched Webinar 1 within 7 days', pts: .5, month: 2, date: '2027-02-09' },
        { label: 'Clean sweep · Month 2 done before the next release', pts: 1, month: 2, date: '2027-03-12' },
        { label: 'Speedrunner · Week 9 lessons within 48h', pts: .5, month: 3, date: '2027-03-21' }
      ],
      badges: [
        { id: 'bullseye', date: '2027-01-29' }, { id: 'speedrunner', date: '2027-01-30' }, { id: 'cleansweep', date: '2027-02-05' },
        { id: 'hattrick', date: '2027-02-05' }, { id: 'deepdiver', date: '2027-03-05' }, { id: 'unstoppable', date: '2027-03-12' },
        { id: 'bossbreaker', date: '2027-03-15' }
      ],
      badgeProgress: { rewind: 6, micdrop: 2, neverafk: 2, carry: 3, encore: 1, completionist: 7, glitch: 0, mastermind: 0, comeback: 0 },
      warnings: [], decision: { type: 'continue' },
      notifications: [
        { type: 'info', title: 'Week 9 is open', body: 'Mobile App Development · due Fri 26 Mar.', when: '20 Mar' },
        { type: 'info', title: 'Month 2 validated: Great performance', body: 'Your Month 2 progress was checked at the Revoke #2 review. Keep going!', when: '18 Mar' },
        { type: 'badge', title: 'New badge: Boss Breaker', body: 'You scored 92% in Exam 1.', when: '15 Mar' },
        { type: 'info', title: 'Webinar 3 is on Sat 17 Apr, 7:00 PM', body: 'The join link opens 15 minutes before it starts.', when: '13 Mar' }
      ],
      tickets: [
        { no: 'T-20431', subject: 'Quiz timer reset after refresh', cat: 'Quiz not submitting', status: 'Resolved', date: '2027-02-02' }
      ]
    },

    bad: {
      key: 'bad', label: 'At-risk student',
      name: 'Youssef Adel', first: 'Youssef', id: 'DECI-SP-S-359318',
      email: 'youssef.adel@deci-self.ischooltech.com', phone: '+20 100 661 3971', gov: 'Alexandria', birth: '2013-09-02',
      weeks: [W(1, 1, 65), W(1, 1, 60), W(1, 1, 55), W(1, 1, 50), W(1, 1, 55), W(1, 0, null), W(0, 0, null), W(0, 0, null), W(0, 0, null)],
      webinars: ['late', 'missed'], exams: [48], project: null,
      bonus: [{ label: 'Rewind · rewatched Week 1 lesson on a later day', pts: .5, month: 1, date: '2027-01-12' }],
      badges: [{ id: 'glitch', date: '2027-02-03' }],
      badgeProgress: { comeback: 0, speedrunner: 1, rewind: 3, deepdiver: 1, completionist: 1 },
      warnings: [{ date: '2027-03-18', title: 'Warning (Revoke #2 review) — Month 2 progress at risk (27%)', detail: 'Videos 50%, reading 25%, quizzes 14%, Webinar 2 missed, Exam 1 48%. Week 6 not finished, so Weeks 7 – 8 stayed locked. Exam 1: 48%.' }],
      decision: { type: 'warning', date: '2027-03-18', reasons: ['Month 2 progress below 70% (27%)', 'Exam 1 score below 50% (48%)', 'Stuck on Week 6 — Weeks 7 to 9 are locked until it is finished'] },
      notifications: [
        { type: 'risk', title: 'You are 3 weeks behind', body: 'Week 6 is not finished, so Weeks 7 – 9 are still locked. Finish the Week 6 reading and quiz to unlock Week 7.', when: 'Today' },
        { type: 'risk', title: 'Warning issued at the Revoke #2 review', body: 'Month 2 progress is below 70%. Finish Week 6 and the next 2 weeks on time to clear it before Revoke #3 on 22 Apr.', when: '18 Mar' },
        { type: 'risk', title: 'Month 2 points are now closed', body: 'The platform freeze started. Unfinished items in Weeks 6 – 8 scored 0. You can still review and finish the content.', when: '16 Mar' },
        { type: 'warn', title: 'Month 2 points close in 2 days', body: '7 items unfinished: W6 reading and quiz, W7 and W8 lessons, readings and quizzes.', when: '14 Mar' },
        { type: 'warn', title: 'Month 2 points close in 7 days', body: 'Finish your unfinished items before the platform freeze on Tue 16 Mar.', when: '9 Mar' }
      ],
      tickets: [
        { no: 'T-21877', subject: 'Video stops at 40% on mobile', cat: 'Video won’t play', status: 'Open', date: '2027-03-10' },
        { no: 'T-20912', subject: 'Found a typo that breaks the Week 5 quiz', cat: 'Score or badge looks wrong', status: 'Resolved', date: '2027-02-03' }
      ]
    },

    revoked: {
      key: 'revoked', label: 'Revoked student',
      name: 'Omar Khaled', first: 'Omar', id: 'DECI-SP-S-359342',
      email: 'omar.khaled@deci-self.ischooltech.com', phone: '+20 114 285 1052', gov: 'Cairo', birth: '2013-12-21',
      weeks: [W(1, 1, 50), W(1, 0, null), W(0, 0, null), W(0, 0, null), W(0, 0, null), W(0, 0, null), W(0, 0, null), W(0, 0, null), W(0, 0, null)],
      webinars: ['missed', 'missed'], exams: ['missed'], project: null,
      bonus: [], badges: [], badgeProgress: { speedrunner: 1 },
      warnings: [
        { date: '2027-02-11', title: 'Warning (Revoke #1 review) — Month 1 progress at risk (22%)', detail: 'Videos 50%, reading 25%, quizzes 13%, Webinar 1 missed. Stopped in Week 2.' },
        { date: '2027-03-12', title: 'Final notice before the Revoke #2 review', detail: 'No activity since 15 Jan. Week 2 still not finished, so no later week could be opened.' }
      ],
      decision: {
        type: 'revoked', date: '2027-03-18',
        reasons: [
          'Monthly progress below 70% for two months in a row (Month 1: 22%, Month 2: 0%).',
          'Absent from Exam 1 (Mon 15 Mar) without an accepted excuse.',
          'Stuck on Week 2 since 15 Jan — Weeks 3 to 8 were never unlocked.',
          'Warning issued at the Revoke #1 review (11 Feb) with no improvement afterwards.'
        ],
        note: 'We tried to reach you by SMS and email on 20 Feb and 8 Mar.'
      },
      notifications: [
        { type: 'risk', title: 'Your access has been revoked (Revoke #2)', body: 'Read the reasons and your full report. Help Desk stays open until Thu 25 Mar.', when: '18 Mar' },
        { type: 'warn', title: 'Final notice before the Revoke #2 review', body: 'No activity since 15 Jan. Your account will be reviewed on 18 Mar.', when: '12 Mar' },
        { type: 'risk', title: 'Warning issued at the Revoke #1 review', body: 'Month 1 progress 22%.', when: '11 Feb' }
      ],
      tickets: []
    }
  };
})();
