// GET    /api/surveys/:id — get survey detail
// PUT    /api/surveys/:id — update survey
// DELETE /api/surveys/:id — delete survey
import type { APIRoute } from 'astro';
import { getSurvey, updateSurvey, deleteSurvey } from '../../../lib/server-storage';
import { seedIfEmpty } from '../../../lib/server-seed';

export const GET: APIRoute = ({ params }) => {
  seedIfEmpty();
  const { id } = params;
  if (!id) return new Response(JSON.stringify({ error: 'Missing id.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  const survey = getSurvey(id);
  if (!survey) return new Response(JSON.stringify({ error: 'Not found.' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify(survey), { status: 200, headers: { 'Content-Type': 'application/json' } });
};

export const PUT: APIRoute = async ({ params, request }) => {
  seedIfEmpty();
  const { id } = params;
  if (!id) return new Response(JSON.stringify({ error: 'Missing id.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  const existing = getSurvey(id);
  if (!existing) return new Response(JSON.stringify({ error: 'Not found.' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  try {
    const body = await request.json();
    const updated = updateSurvey(id, {
      title: body.title !== undefined ? String(body.title).trim() : existing.title,
      description: body.description !== undefined ? String(body.description).trim() : existing.description,
      questions: Array.isArray(body.questions) ? body.questions : existing.questions,
    });
    return new Response(JSON.stringify(updated), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
};

export const DELETE: APIRoute = ({ params }) => {
  seedIfEmpty();
  const { id } = params;
  if (!id) return new Response(JSON.stringify({ error: 'Missing id.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  const ok = deleteSurvey(id);
  if (!ok) return new Response(JSON.stringify({ error: 'Not found.' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
};
