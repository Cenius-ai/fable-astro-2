// GET /api/surveys/:id/summary — aggregated summary for charts
import type { APIRoute } from 'astro';
import { getSurveySummary, getSurvey } from '../../../lib/server-storage';
import { seedIfEmpty } from '../../../lib/server-seed';

export const GET: APIRoute = ({ params }) => {
  seedIfEmpty();
  const { id } = params;
  if (!id) return new Response(JSON.stringify({ error: 'Missing id.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  const survey = getSurvey(id);
  if (!survey) return new Response(JSON.stringify({ error: 'Not found.' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  const summary = getSurveySummary(id);
  return new Response(JSON.stringify(summary), { status: 200, headers: { 'Content-Type': 'application/json' } });
};
