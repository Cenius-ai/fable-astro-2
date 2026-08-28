/**
 * Server-side storage — JSON file-based persistence for API routes.
 * Mirrors the client-side localStorage schema so both can coexist.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Survey, Response, SurveySummary, QuestionSummary, ChoiceAggregation, RatingAggregation } from '../types';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const SURVEYS_FILE = path.join(DATA_DIR, 'surveys.json');
const RESPONSES_FILE = path.join(DATA_DIR, 'responses.json');

function ensureDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJson<T>(filepath: string, fallback: T): T {
  ensureDir();
  try {
    if (!fs.existsSync(filepath)) return fallback;
    const raw = fs.readFileSync(filepath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(filepath: string, data: unknown): void {
  ensureDir();
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf-8');
}

/* ── Surveys ── */

export function getAllSurveys(): Survey[] {
  return readJson<Survey[]>(SURVEYS_FILE, []);
}

export function getSurvey(id: string): Survey | undefined {
  return getAllSurveys().find((s) => s.id === id);
}

export function createSurvey(data: Omit<Survey, 'id' | 'createdAt' | 'updatedAt'>): Survey {
  const surveys = getAllSurveys();
  const now = new Date().toISOString();
  const survey: Survey = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  surveys.push(survey);
  writeJson(SURVEYS_FILE, surveys);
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
  writeJson(SURVEYS_FILE, surveys);
  return surveys[idx];
}

export function deleteSurvey(id: string): boolean {
  const surveys = getAllSurveys().filter((s) => s.id !== id);
  if (surveys.length === getAllSurveys().length) return false;
  writeJson(SURVEYS_FILE, surveys);
  const responses = getAllResponses().filter((r) => r.surveyId !== id);
  writeJson(RESPONSES_FILE, responses);
  return true;
}

/* ── Responses ── */

export function getAllResponses(): Response[] {
  return readJson<Response[]>(RESPONSES_FILE, []);
}

export function getResponsesForSurvey(surveyId: string): Response[] {
  return getAllResponses().filter((r) => r.surveyId === surveyId);
}

export function submitResponse(surveyId: string, answers: Response['answers']): Response {
  const responses = getAllResponses();
  const resp: Response = {
    id: crypto.randomUUID(),
    surveyId,
    answers,
    submittedAt: new Date().toISOString(),
  };
  responses.push(resp);
  writeJson(RESPONSES_FILE, responses);
  return resp;
}

/* ── Summary ── */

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
      for (const opt of question.options) counts[opt] = 0;
      for (const a of answers) {
        const val = a!.value as string;
        if (counts[val] !== undefined) counts[val]++;
      }
      base.choiceCounts = Object.entries(counts).map(([option, count]) => ({ option, count }));
      break;
    }
    case 'checkbox': {
      const counts: Record<string, number> = {};
      for (const opt of question.options) counts[opt] = 0;
      for (const a of answers) {
        for (const v of (a!.value as string[])) {
          if (counts[v] !== undefined) counts[v]++;
        }
      }
      base.choiceCounts = Object.entries(counts).map(([option, count]) => ({ option, count }));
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
      base.ratingDistribution = [1, 2, 3, 4, 5].map((r) => ({ rating: r, count: dist[r] || 0 }));
      base.ratingAverage = answers.length > 0 ? total / answers.length : 0;
      break;
    }
    case 'text':
    case 'textarea':
      base.textResponses = answers.map((a) => a!.value as string).filter((v) => v.trim().length > 0);
      break;
  }

  return base;
}

/* ── Seed check ── */

export function isStorageEmpty(): boolean {
  return getAllSurveys().length === 0;
}
