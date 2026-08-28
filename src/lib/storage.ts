/**
 * Fable storage service — all localStorage read/write centralized here.
 * Every operation is synchronous; errors are caught and surfaced.
 */
import type { Survey, Response, SurveySummary, QuestionSummary, ChoiceAggregation, RatingAggregation } from '../types';

const SURVEYS_KEY = 'fable_surveys';
const RESPONSES_KEY = 'fable_responses';

/* ── Helpers ── */

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, data: unknown): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function generateId(): string {
  return crypto.randomUUID();
}

/* ── Surveys ── */

export function getAllSurveys(): Survey[] {
  return loadJson<Survey[]>(SURVEYS_KEY, []);
}

export function getSurvey(id: string): Survey | undefined {
  return getAllSurveys().find((s) => s.id === id);
}

export function createSurvey(data: Omit<Survey, 'id' | 'createdAt' | 'updatedAt'>): Survey {
  const surveys = getAllSurveys();
  const now = new Date().toISOString();
  const survey: Survey = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  };
  surveys.push(survey);
  saveJson(SURVEYS_KEY, surveys);
  return survey;
}

export function updateSurvey(id: string, data: Partial<Omit<Survey, 'id' | 'createdAt'>>): Survey | undefined {
  const surveys = getAllSurveys();
  const idx = surveys.findIndex((s) => s.id === id);
  if (idx === -1) return undefined;
  surveys[idx] = {
    ...surveys[idx],
    ...data,
    id,
    updatedAt: new Date().toISOString(),
  };
  saveJson(SURVEYS_KEY, surveys);
  return surveys[idx];
}

export function deleteSurvey(id: string): boolean {
  const surveys = getAllSurveys().filter((s) => s.id !== id);
  if (surveys.length === getAllSurveys().length) return false;
  saveJson(SURVEYS_KEY, surveys);
  // Cascade delete responses
  const responses = getAllResponses().filter((r) => r.surveyId !== id);
  saveJson(RESPONSES_KEY, responses);
  return true;
}

/* ── Responses ── */

export function getAllResponses(): Response[] {
  return loadJson<Response[]>(RESPONSES_KEY, []);
}

export function getResponsesForSurvey(surveyId: string): Response[] {
  return getAllResponses().filter((r) => r.surveyId === surveyId);
}

export function submitResponse(surveyId: string, answers: Response['answers']): Response {
  const responses = getAllResponses();
  const resp: Response = {
    id: generateId(),
    surveyId,
    answers,
    submittedAt: new Date().toISOString(),
  };
  responses.push(resp);
  saveJson(RESPONSES_KEY, responses);
  return resp;
}

/* ── Summary / aggregation ── */

export function getSurveySummary(surveyId: string): SurveySummary | undefined {
  const survey = getSurvey(surveyId);
  if (!survey) return undefined;

  const responses = getResponsesForSurvey(surveyId);
  const questionSummaries: QuestionSummary[] = survey.questions.map((q) => {
    return buildQuestionSummary(q, responses);
  });

  return {
    surveyId: survey.id,
    surveyTitle: survey.title,
    totalResponses: responses.length,
    questions: questionSummaries,
  };
}

function buildQuestionSummary(question: Survey['questions'][number], responses: Response[]): QuestionSummary {
  const base: QuestionSummary = {
    questionId: question.id,
    questionText: question.text,
    type: question.type,
  };

  const answers = responses
    .map((r) => r.answers.find((a) => a.questionId === question.id))
    .filter(Boolean);

  switch (question.type) {
    case 'multiple_choice': {
      const counts: Record<string, number> = {};
      for (const opt of question.options) {
        counts[opt] = 0;
      }
      for (const a of answers) {
        const val = a!.value as string;
        if (counts[val] !== undefined) counts[val]++;
      }
      const choiceCounts: ChoiceAggregation[] = Object.entries(counts).map(([option, count]) => ({
        option,
        count,
      }));
      base.choiceCounts = choiceCounts;
      break;
    }
    case 'checkbox': {
      const counts: Record<string, number> = {};
      for (const opt of question.options) {
        counts[opt] = 0;
      }
      for (const a of answers) {
        const vals = a!.value as string[];
        for (const v of vals) {
          if (counts[v] !== undefined) counts[v]++;
        }
      }
      const choiceCounts: ChoiceAggregation[] = Object.entries(counts).map(([option, count]) => ({
        option,
        count,
      }));
      base.choiceCounts = choiceCounts;
      break;
    }
    case 'rating': {
      const dist: Record<number, number> = {};
      let total = 0;
      for (const a of answers) {
        const val = Number(a!.value);
        dist[val] = (dist[val] || 0) + 1;
        total += val;
      }
      const ratingDistribution: RatingAggregation[] = [1, 2, 3, 4, 5].map((r) => ({
        rating: r,
        count: dist[r] || 0,
      }));
      base.ratingDistribution = ratingDistribution;
      base.ratingAverage = answers.length > 0 ? total / answers.length : 0;
      break;
    }
    case 'text':
    case 'textarea': {
      base.textResponses = answers.map((a) => a!.value as string).filter((v) => v.trim().length > 0);
      break;
    }
  }

  return base;
}

/* ── Seed check ── */

export function isStorageEmpty(): boolean {
  return getAllSurveys().length === 0;
}
