import { useState, useEffect } from 'preact/hooks';
import { getAllSurveys, deleteSurvey, getResponsesForSurvey } from '../lib/storage';
import { seedIfEmpty } from '../lib/seed';
import type { Survey } from '../types';

export default function SurveyList() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    seedIfEmpty();
    refresh();
  }, []);

  function refresh() {
    setSurveys(getAllSurveys());
    setLoading(false);
  }

  function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete "${title}" and all its responses? This cannot be undone.`)) return;
    deleteSurvey(id);
    refresh();
  }

  if (loading) {
    return (
      <div class="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} class="card animate-pulse">
            <div class="h-5 w-48 bg-surface-muted rounded mb-3" />
            <div class="h-4 w-72 bg-surface-muted rounded mb-2" />
            <div class="h-3 w-24 bg-surface-muted rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (surveys.length === 0) {
    return (
      <div class="text-center py-16">
        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-surface-muted">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-fg-subtle">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        </div>
        <h2 class="text-xl font-semibold mb-2">No surveys yet</h2>
        <p class="text-fg-muted mb-6 max-w-sm mx-auto">
          Create your first survey to start collecting feedback from your team or customers.
        </p>
        <a href="/create" class="btn-primary">Create your first survey</a>
      </div>
    );
  }

  return (
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold">Surveys</h1>
        <a href="/create" class="btn-primary btn-sm">New Survey</a>
      </div>

      {surveys.map((s) => {
        const respCount = getResponsesForSurvey(s.id).length;
        return (
          <div key={s.id} class="card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div class="min-w-0 flex-1">
              <h3 class="font-semibold text-fg truncate">{s.title}</h3>
              <p class="text-sm text-fg-muted mt-1 line-clamp-1">{s.description}</p>
              <div class="flex items-center gap-3 mt-2 text-xs text-fg-subtle">
                <span>{respCount} {respCount === 1 ? 'response' : 'responses'}</span>
                <span>·</span>
                <span>{new Date(s.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0 flex-wrap">
              <a href={`/survey?id=${s.id}`} class="btn-secondary btn-sm" target="_blank" rel="noopener">
                View
              </a>
              <a href={`/results?id=${s.id}`} class="btn-secondary btn-sm">
                Results
              </a>
              <a href={`/edit?id=${s.id}`} class="btn-ghost btn-sm">
                Edit
              </a>
              <a href={`/share?id=${s.id}`} class="btn-ghost btn-sm">
                Share
              </a>
              <button
                class="btn-ghost btn-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                onClick={() => handleDelete(s.id, s.title)}
              >
                Delete
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
