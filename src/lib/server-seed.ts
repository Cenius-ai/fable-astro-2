/**
 * Server-side seed — idempotent demo data for API routes.
 * Mirrors client-side seed but uses file-based storage.
 */
import {
  isStorageEmpty,
  createSurvey,
  submitResponse,
  getAllSurveys,
} from './server-storage';
import type { Answer } from '../types';

function makeId(): string {
  return crypto.randomUUID();
}

export function seedIfEmpty(): void {
  if (!isStorageEmpty()) return;

  const s1 = createSurvey({
    title: 'Product Satisfaction Survey',
    description: 'Help us understand how satisfied you are with our platform so we can keep improving your experience.',
    questions: [
      { id: makeId(), text: 'How satisfied are you with our product overall?', type: 'rating' as const, options: [], required: true },
      { id: makeId(), text: 'Which features do you use the most?', type: 'checkbox' as const, options: ['Dashboard', 'Reports', 'Automation', 'Integrations', 'Mobile App'], required: true },
      { id: makeId(), text: 'What could we do to improve?', type: 'textarea' as const, options: [], required: false },
      { id: makeId(), text: 'How likely are you to recommend us to a colleague?', type: 'rating' as const, options: [], required: true },
    ],
  });

  const s2 = createSurvey({
    title: 'Annual Tech Conference Feedback',
    description: 'Thank you for attending! We want to hear what worked, what did not, and whether you will join us next year.',
    questions: [
      { id: makeId(), text: 'Which sessions did you attend?', type: 'checkbox' as const, options: ['Keynote: Future of AI', 'Workshop: Design Systems', 'Panel: Engineering Culture', 'Lightning Talks', 'Networking Mixer'], required: true },
      { id: makeId(), text: 'How would you rate the overall organization?', type: 'rating' as const, options: [], required: true },
      { id: makeId(), text: 'What was the highlight of the conference for you?', type: 'text' as const, options: [], required: false },
      { id: makeId(), text: 'Will you attend again next year?', type: 'multiple_choice' as const, options: ['Definitely', 'Probably', 'Not sure', 'No'], required: true },
    ],
  });

  const s3 = createSurvey({
    title: 'Weekly Team Pulse Check',
    description: 'A quick weekly check-in to gauge team morale, surface wins, and identify blockers early.',
    questions: [
      { id: makeId(), text: 'How are you feeling about work this week?', type: 'rating' as const, options: [], required: true },
      { id: makeId(), text: "What's one thing that went well?", type: 'text' as const, options: [], required: true },
      { id: makeId(), text: 'Are there any blockers we should address?', type: 'textarea' as const, options: [], required: false },
    ],
  });

  const s1R: Answer[][] = [
    aS1(4, ['Dashboard', 'Reports', 'Automation'], 'Better mobile experience would be great.', 4),
    aS1(5, ['Dashboard', 'Mobile App', 'Integrations'], 'Love the new dark mode!', 5),
    aS1(3, ['Reports'], 'The export feature is clunky. Needs a redesign.', 2),
    aS1(5, ['Dashboard', 'Reports', 'Automation', 'Integrations', 'Mobile App'], '', 5),
    aS1(4, ['Automation', 'Integrations'], 'Faster load times on the reports page.', 3),
    aS1(2, ['Dashboard'], 'Hard to navigate — too many menus.', 1),
    aS1(5, ['Dashboard', 'Reports', 'Automation'], 'Keep up the great work!', 5),
    aS1(4, ['Reports', 'Mobile App'], 'Add a calendar view for scheduled reports.', 4),
  ];
  for (const a of s1R) submitResponse(s1.id, a);

  const s2R: Answer[][] = [
    aS2(['Keynote: Future of AI', 'Workshop: Design Systems', 'Networking Mixer'], 5, 'The keynote was inspiring — really shifted my perspective on AI tooling.', 'Definitely'),
    aS2(['Keynote: Future of AI', 'Lightning Talks'], 4, 'Lightning talks were a blast. Super concise and packed with insights.', 'Probably'),
    aS2(['Panel: Engineering Culture', 'Workshop: Design Systems', 'Networking Mixer'], 4, 'The panel on eng culture was the most honest conversation I have heard all year.', 'Definitely'),
    aS2(['Keynote: Future of AI', 'Panel: Engineering Culture', 'Lightning Talks', 'Networking Mixer'], 5, 'Everything was top-notch. Venue, food, talks — all excellent.', 'Definitely'),
    aS2(['Workshop: Design Systems'], 3, 'Workshop was good but felt rushed. Would have liked more hands-on time.', 'Probably'),
    aS2(['Networking Mixer'], 2, 'Honestly, the mixer was the only part I enjoyed. Sessions felt generic.', 'Not sure'),
    aS2(['Keynote: Future of AI', 'Workshop: Design Systems', 'Panel: Engineering Culture'], 4, 'Great lineup. Would love to see more small-group breakouts next year.', 'Definitely'),
  ];
  for (const a of s2R) submitResponse(s2.id, a);

  const s3R: Answer[][] = [
    aS3(4, 'Shipped the new onboarding flow — early metrics look great.', 'Frontend build times are creeping up. Need to investigate.'),
    aS3(5, 'Closed a big customer deal after months of back-and-forth. Huge win.', ''),
    aS3(3, 'Got positive peer feedback on my code review contributions.', 'Blocked on access to the staging database. DevOps ticket has been open for a week.'),
    aS3(4, 'The team retrospective was productive. Real issues surfaced and we have an action plan.', ''),
    aS3(5, 'Launched the new API version with zero downtime. Smooth deploy!', 'Need more clarity on Q3 priorities — roadmap feels fuzzy.'),
    aS3(2, 'Managed to fix a tricky race condition in the notification service.', 'Feeling a bit burned out. Too many context switches this sprint.'),
  ];
  for (const a of s3R) submitResponse(s3.id, a);
}

function aS1(r1: number, features: string[], impr: string, r2: number): Answer[] {
  const s = getAllSurveys().find((x) => x.title === 'Product Satisfaction Survey')!;
  return [
    { questionId: s.questions[0].id, value: String(r1) },
    { questionId: s.questions[1].id, value: features },
    { questionId: s.questions[2].id, value: impr },
    { questionId: s.questions[3].id, value: String(r2) },
  ];
}

function aS2(sessions: string[], org: number, highlight: string, again: string): Answer[] {
  const s = getAllSurveys().find((x) => x.title === 'Annual Tech Conference Feedback')!;
  return [
    { questionId: s.questions[0].id, value: sessions },
    { questionId: s.questions[1].id, value: String(org) },
    { questionId: s.questions[2].id, value: highlight },
    { questionId: s.questions[3].id, value: again },
  ];
}

function aS3(feeling: number, wentWell: string, blockers: string): Answer[] {
  const s = getAllSurveys().find((x) => x.title === 'Weekly Team Pulse Check')!;
  return [
    { questionId: s.questions[0].id, value: String(feeling) },
    { questionId: s.questions[1].id, value: wentWell },
    { questionId: s.questions[2].id, value: blockers },
  ];
}
