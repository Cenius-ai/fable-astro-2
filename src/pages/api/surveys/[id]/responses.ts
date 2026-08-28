// GET  /api/surveys/:id/responses — list responses
// POST /api/surveys/:id/responses — submit a response
import type { APIRoute } from 'astro';
import { getSurvey, getResponsesForSurvey, submitResponse } from '../../../lib/server-storage';
import { seedIfEmpty } from '../../../lib/server-seed';

export const GET: APIRoute = ({ params }) => {
  seedIfEmpty();
  const { id } = params;
  if (!id) return new Response(JSON.stringify({ error: 'Missing id.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  const survey = getSurvey(id);
  if (!survey) return new Response(JSON.stringify({ error: 'Not found.' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  const responses = getResponsesForSurvey(id);
  return new Response(JSON.stringify(responses), { status: 200, headers: { 'Content-Type': 'application/json' } });
};

export const POST: APIRoute = async ({ params, request }) => {
  seedIfEmpty();
  const { id } = params;
  if (!id) return new Response(JSON.stringify({ error: 'Missing id.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  const survey = getSurvey(id);
  if (!survey) return new Response(JSON.stringify({ error: 'Not found.' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  try {
    const body = await request.json();
    const answers = body.answers;
    if (!Array.isArray(answers)) {
      return new Response(JSON.stringify({ error: 'answers must be an array.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    // Validate required questions
    for (const q of survey.questions) {
      if (!q.required) continue;
      const answer = answers.find((a: { questionId: string }) => a.questionId === q.id);
      if (!answer) {
        return new Response(JSON.stringify({ error: `Question "${q.text}" is required.` }), { status: 400, headers: { 'Content-Type': 'application/json' } });
      }
      const val = answer.value;
      if (val === '' || val === null || val === undefined || (Array.isArray(val) && val.length === 0)) {
        return new Response(JSON.stringify({ error: `Question "${q.text}" is required.` }), { status: 400, headers: { 'Content-Type': 'application/json' } });
      }
    }
    const response = submitResponse(id, answers);
    return new Response(JSON.stringify(response), { status: 201, headers: { 'Content-Type': 'application/json' } });
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
};
