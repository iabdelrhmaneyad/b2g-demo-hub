/* Three demo personas, frozen at Week 11 (Sun 13 Dec 2026). */
(function () {
  const W = (v, r, q) => ({ v, r, q });
  window.SLP_STUDENTS = {
    good: {
      key: 'good', label: 'Good student',
      name: 'Mariam Hassan', first: 'Mariam', id: 'DECI-SP-S-359301',
      email: 'mariam.hassan@deci-self.ischooltech.com', phone: '+20 115 478 9737', gov: 'Giza', birth: '2014-03-18',
      weeks: [W(1, 1, 100), W(1, 1, 95), W(1, 1, 100), W(1, 1, 90), W(1, 1, 100), W(1, 1, 95), W(1, 1, 100), W(1, 1, 85), W(1, 1, 100), W(1, 1, 95), W(1, 0, null)],
      webinars: ['live', 'live'], exams: [92], project: null,
      bonus: [
        { label: 'Speedrunner · Week 1 lessons within 48h', pts: .5, month: 1, date: '2026-10-04' },
        { label: 'Bullseye · Week 1 quiz 100% first try', pts: .5, month: 1, date: '2026-10-05' },
        { label: 'Clean sweep · Month 1 done before release', pts: 1, month: 1, date: '2026-10-30' },
        { label: 'Mic drop · answered the poll in Webinar 2', pts: .5, month: 2, date: '2026-11-20' },
        { label: 'Encore · rewatched Webinar 2 within 7 days', pts: .5, month: 2, date: '2026-11-24' },
        { label: 'Clean sweep · Month 2 done before release', pts: 1, month: 2, date: '2026-11-27' },
        { label: 'Speedrunner · Week 9 lessons within 48h', pts: .5, month: 3, date: '2026-11-29' },
        { label: 'Deep dive · Week 10 reading on 3 days', pts: .5, month: 3, date: '2026-12-10' }
      ],
      badges: [
        { id: 'speedrunner', date: '2026-10-24' }, { id: 'cleansweep', date: '2026-10-30' }, { id: 'bullseye', date: '2026-10-31' },
        { id: 'hattrick', date: '2026-10-31' }, { id: 'bossbreaker', date: '2026-11-21' }, { id: 'unstoppable', date: '2026-11-27' },
        { id: 'deepdiver', date: '2026-12-05' }
      ],
      badgeProgress: { rewind: 6, micdrop: 2, neverafk: 2, carry: 3, encore: 1, completionist: 7, glitch: 0, mastermind: 0, comeback: 0 },
      warnings: [], decision: { type: 'continue' },
      notifications: [
        { type: 'badge', title: 'New badge: Deep Diver', body: 'You opened the reading on 3 different days for 6 weeks.', when: '5 Dec' },
        { type: 'info', title: 'Webinar 3 is on Tue 15 Dec, 7:00 PM', body: 'The join link opens 15 minutes before it starts.', when: '12 Dec' },
        { type: 'info', title: 'Week 11 is open', body: 'MIT Game with MIT App Inventor · due Fri 18 Dec.', when: '12 Dec' }
      ],
      tickets: [
        { no: 'T-20431', subject: 'Quiz timer reset after refresh', cat: 'Quiz not submitting', status: 'Resolved', date: '2026-11-03' }
      ]
    },

    bad: {
      key: 'bad', label: 'At-risk student',
      name: 'Youssef Adel', first: 'Youssef', id: 'DECI-SP-S-359318',
      email: 'youssef.adel@deci-self.ischooltech.com', phone: '+20 100 661 3971', gov: 'Alexandria', birth: '2013-09-02',
      weeks: [W(1, 1, 70), W(1, 0, 60), W(1, 0, null), W(0, 0, null), W(1, 1, 55), W(0, 0, null), W(1, 0, 40), W(0, 0, null), W(1, 1, 60), W(1, 0, 55), W(0, 0, null)],
      webinars: ['late', 'missed'], exams: [48], project: null,
      bonus: [{ label: 'Rewind · rewatched Week 1 lesson on a later day', pts: .5, month: 1, date: '2026-10-11' }],
      badges: [{ id: 'glitch', date: '2026-11-04' }],
      badgeProgress: { comeback: 1, speedrunner: 1, rewind: 3, deepdiver: 1, completionist: 1 },
      warnings: [{ date: '2026-11-29', title: 'Warning — Month 2 progress at risk (33%)', detail: 'Videos 50%, reading 25%, quizzes 24%. Exam 1: 48%.' }],
      decision: { type: 'warning', date: '2026-11-29', reasons: ['Month 2 progress below 70% (33%)', 'Exam 1 score below 50% (48%)'] },
      notifications: [
        { type: 'risk', title: 'Month 3 is at risk', body: 'You are at 69% this month. Finish Week 11 by Fri 18 Dec to get back on track.', when: 'Today' },
        { type: 'risk', title: 'Month 2 points are now closed', body: 'Unfinished items in Weeks 6 and 8 scored 0. You can still review the content.', when: '11 Dec' },
        { type: 'warn', title: 'Month 2 points close in 2 days', body: '5 items unfinished: W6 video, W6 reading, W6 quiz, W8 video, W8 reading.', when: '9 Dec' },
        { type: 'warn', title: 'Month 2 points close in 7 days', body: 'Finish your unfinished items before Fri 11 Dec.', when: '4 Dec' },
        { type: 'risk', title: 'Warning issued', body: 'Month 2 progress is below 70%. Finish the next 2 weeks on time to clear it.', when: '29 Nov' }
      ],
      tickets: [
        { no: 'T-21877', subject: 'Video stops at 40% on mobile', cat: 'Video won’t play', status: 'Open', date: '2026-12-08' },
        { no: 'T-20912', subject: 'Found a typo that breaks the Week 5 quiz', cat: 'Score or badge looks wrong', status: 'Resolved', date: '2026-11-04' }
      ]
    },

    revoked: {
      key: 'revoked', label: 'Revoked student',
      name: 'Omar Khaled', first: 'Omar', id: 'DECI-SP-S-359342',
      email: 'omar.khaled@deci-self.ischooltech.com', phone: '+20 114 285 1052', gov: 'Cairo', birth: '2013-12-21',
      weeks: [W(1, 0, 50), W(0, 0, null), W(1, 0, null), W(0, 0, null), W(0, 0, null), W(1, 0, 30), W(0, 0, null), W(0, 0, null), W(0, 0, null), W(0, 0, null), W(0, 0, null)],
      webinars: ['missed', 'missed'], exams: ['missed'], project: null,
      bonus: [], badges: [], badgeProgress: { speedrunner: 1 },
      warnings: [
        { date: '2026-11-01', title: 'Warning 1 — Month 1 progress at risk (21%)', detail: 'Videos 50%, reading 0%, quizzes 13%.' },
        { date: '2026-11-29', title: 'Warning 2 — Month 2 progress at risk (11%) and Exam 1 missed', detail: 'No activity in Weeks 7 and 8.' }
      ],
      decision: {
        type: 'revoked', date: '2026-12-10',
        reasons: [
          'Monthly progress below 70% for two months in a row (Month 1: 21%, Month 2: 11%).',
          'Absent from Exam 1 (Sat 21 Nov) without an accepted excuse.',
          'No lesson or reading activity for 4 weeks in a row (Weeks 7 – 10).',
          'Two warnings issued (1 Nov and 29 Nov) with no improvement afterwards.'
        ],
        note: 'We tried to reach you by SMS and email on 30 Nov and 6 Dec.'
      },
      notifications: [
        { type: 'risk', title: 'Your access has been revoked', body: 'Read the reasons and your full report. Help Desk stays open until Thu 17 Dec.', when: '10 Dec' },
        { type: 'warn', title: 'Final notice before revocation', body: 'No activity for 3 weeks. Your account will be reviewed on 10 Dec.', when: '6 Dec' },
        { type: 'risk', title: 'Warning 2 issued', body: 'Month 2 progress 11% and Exam 1 missed.', when: '29 Nov' }
      ],
      tickets: []
    }
  };
})();
