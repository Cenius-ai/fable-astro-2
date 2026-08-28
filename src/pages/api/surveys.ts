// GET /api/surveys  — list all surveys
// POST /api/surveys — create a new survey
import type { APIRoute } from 'astro';
import { getAllSurveys, createSurvey } from '../../../lib/server-storage';
import { seedIfEmpty } from '../../../lib/server-seed';

export const GET: APIRoute = () => {
  seedIfEmpty();
  const surveys = getAllSurveys().map(({ id, title, description, questions, createdAt, updatedAt }) => ({
    id, title, description, questionCount: questions.length, createdAt, updatedAt,
  }));
  return new Response(JSON.stringify(surveys), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};

export const POST: APIRoute = async ({ request }) => {
  seedIfEmpty();
  try {
    const body = await request.json();
    if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
      return new Response(JSON.stringify({ error: 'Title is required.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    const survey = createSurvey({
      title: body.title.trim(),
      description: (body.description || '').trim(),
      questions: Array.isArray(body.questions) ? body.questions : [],
    });
    return new Response(JSON.stringify(survey), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
};
