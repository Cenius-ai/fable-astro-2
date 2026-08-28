/**
 * Fable seed — idempotent demo data.
 * Run on first visit; safe to re-run (checks-before-insert).
 */
import {
  isStorageEmpty,
  createSurvey,
  submitResponse,
  getAllSurveys,
} from './storage';
import type { Answer } from '../types';

function makeId(): string {
  return crypto.randomUUID();
}

export function seedIfEmpty(): void {
  if (!isStorageEmpty()) return;

  /* ── Survey 1: Product Satisfaction ── */
  const s1 = createSurvey({
    title: 'Product Satisfaction Survey',
    description:
      'Help us understand how satisfied you are with our platform so we can keep improving your experience.',
    questions: [
      {
        id: makeId(),
        text: 'How satisfied are you with our product overall?',
        type: 'rating' as const,
        options: [],
        required: true,
      },
      {
        id: makeId(),
        text: 'Which features do you use the most?',
        type: 'checkbox' as const,
        options: ['Dashboard', 'Reports', 'Automation', 'Integrations', 'Mobile App'],
        required: true,
      },
      {
        id: makeId(),
        text: 'What could we do to improve?',
        type: 'textarea' as const,
        options: [],
        required: false,
      },
      {
        id: makeId(),
        text: 'How likely are you to recommend us to a colleague?',
        type: 'rating' as const,
        options: [],
        required: true,
      },
    ],
  });

  /* ── Survey 2: Conference Experience ── */
  const s2 = createSurvey({
    title: 'Annual Tech Conference Feedback',
    description:
      'Thank you for attending! We want to hear what worked, what did not, and whether you will join us next year.',
    questions: [
      {
        id: makeId(),
        text: 'Which sessions did you attend?',
        type: 'checkbox' as const,
        options: [
          'Keynote: Future of AI',
          'Workshop: Design Systems',
          'Panel: Engineering Culture',
          'Lightning Talks',
          'Networking Mixer',
        ],
        required: true,
      },
      {
        id: makeId(),
        text: 'How would you rate the overall organization?',
        type: 'rating' as const,
        options: [],
        required: true,
      },
      {
        id: makeId(),
        text: 'What was the highlight of the conference for you?',
        type: 'text' as const,
        options: [],
        required: false,
      },
      {
        id: makeId(),
        text: 'Will you attend again next year?',
        type: 'multiple_choice' as const,
        options: ['Definitely', 'Probably', 'Not sure', 'No'],
        required: true,
      },
    ],
  });

  /* ── Survey 3: Team Pulse ── */
  const s3 = createSurvey({
    title: 'Weekly Team Pulse Check',
    description:
      'A quick weekly check-in to gauge team morale, surface wins, and identify blockers early.',
    questions: [
      {
        id: makeId(),
        text: 'How are you feeling about work this week?',
        type: 'rating' as const,
        options: [],
        required: true,
      },
      {
        id: makeId(),
        text: "What's one thing that went well?",
        type: 'text' as const,
        options: [],
        required: true,
      },
      {
        id: makeId(),
        text: 'Are there any blockers we should address?',
        type: 'textarea' as const,
        options: [],
        required: false,
      },
    ],
  });

  /* ── Seed responses for Survey 1 (8 responses) ── */
  const s1Responses: Answer[][] = [
    answerS1(4, ['Dashboard', 'Reports', 'Automation'], 'Better mobile experience would be great.', 4),
    answerS1(5, ['Dashboard', 'Mobile App', 'Integrations'], 'Love the new dark mode!', 5),
    answerS1(3, ['Reports'], 'The export feature is clunky. Needs a redesign.', 2),
    answerS1(5, ['Dashboard', 'Reports', 'Automation', 'Integrations', 'Mobile App'], '', 5),
    answerS1(4, ['Automation', 'Integrations'], 'Faster load times on the reports page.', 3),
    answerS1(2, ['Dashboard'], 'Hard to navigate — too many menus.', 1),
    answerS1(5, ['Dashboard', 'Reports', 'Automation'], 'Keep up the great work!', 5),
    answerS1(4, ['Reports', 'Mobile App'], 'Add a calendar view for scheduled reports.', 4),
  ];
  for (const answers of s1Responses) {
    submitResponse(s1.id, answers);
  }

  /* ── Seed responses for Survey 2 (7 responses) ── */
  const s2Responses: Answer[][] = [
    answerS2(['Keynote: Future of AI', 'Workshop: Design Systems', 'Networking Mixer'], 5, 'The keynote was inspiring — really shifted my perspective on AI tooling.', 'Definitely'),
    answerS2(['Keynote: Future of AI', 'Lightning Talks'], 4, 'Lightning talks were a blast. Super concise and packed with insights.', 'Probably'),
    answerS2(['Panel: Engineering Culture', 'Workshop: Design Systems', 'Networking Mixer'], 4, 'The panel on eng culture was the most honest conversation I have heard all year.', 'Definitely'),
    answerS2(['Keynote: Future of AI', 'Panel: Engineering Culture', 'Lightning Talks', 'Networking Mixer'], 5, 'Everything was top-notch. Venue, food, talks — all excellent.', 'Definitely'),
    answerS2(['Workshop: Design Systems'], 3, 'Workshop was good but felt rushed. Would have liked more hands-on time.', 'Probably'),
    answerS2(['Networking Mixer'], 2, 'Honestly, the mixer was the only part I enjoyed. Sessions felt generic.', 'Not sure'),
    answerS2(['Keynote: Future of AI', 'Workshop: Design Systems', 'Panel: Engineering Culture'], 4, 'Great lineup. Would love to see more small-group breakouts next year.', 'Definitely'),
  ];
  for (const answers of s2Responses) {
    submitResponse(s2.id, answers);
  }

  /* ── Seed responses for Survey 3 (6 responses) ── */
  const s3Responses: Answer[][] = [
    answerS3(4, 'Shipped the new onboarding flow — early metrics look great.', 'Frontend build times are creeping up. Need to investigate.'),
    answerS3(5, 'Closed a big customer deal after months of back-and-forth. Huge win.', ''),
    answerS3(3, 'Got positive peer feedback on my code review contributions.', 'Blocked on access to the staging database. DevOps ticket has been open for a week.'),
    answerS3(4, 'The team retrospective was productive. Real issues surfaced and we have an action plan.', ''),
    answerS3(5, 'Launched the new API version with zero downtime. Smooth deploy!', 'Need more clarity on Q3 priorities — roadmap feels fuzzy.'),
    answerS3(2, 'Managed to fix a tricky race condition in the notification service.', 'Feeling a bit burned out. Too many context switches this sprint.'),
  ];
  for (const answers of s3Responses) {
    submitResponse(s3.id, answers);
  }
}

/* ── Response builders ── */

function answerS1(rating1: number, features: string[], improvement: string, rating2: number): Answer[] {
  const s = getAllSurveys().find((x) => x.title === 'Product Satisfaction Survey')!;
  return [
    { questionId: s.questions[0].id, value: String(rating1) },
    { questionId: s.questions[1].id, value: features },
    { questionId: s.questions[2].id, value: improvement },
    { questionId: s.questions[3].id, value: String(rating2) },
  ];
}

function answerS2(sessions: string[], orgRating: number, highlight: string, again: string): Answer[] {
  const s = getAllSurveys().find((x) => x.title === 'Annual Tech Conference Feedback')!;
  return [
    { questionId: s.questions[0].id, value: sessions },
    { questionId: s.questions[1].id, value: String(orgRating) },
    { questionId: s.questions[2].id, value: highlight },
    { questionId: s.questions[3].id, value: again },
  ];
}

function answerS3(feeling: number, wentWell: string, blockers: string): Answer[] {
  const s = getAllSurveys().find((x) => x.title === 'Weekly Team Pulse Check')!;
  return [
    { questionId: s.questions[0].id, value: String(feeling) },
    { questionId: s.questions[1].id, value: wentWell },
    { questionId: s.questions[2].id, value: blockers },
  ];
}
