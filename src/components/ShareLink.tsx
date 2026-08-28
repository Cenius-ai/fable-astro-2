import { useState, useEffect } from 'preact/hooks';
import type { Survey } from '../types';
import { getSurvey } from '../lib/storage';
import { seedIfEmpty } from '../lib/seed';

interface Props {
  surveyId: string | null;
}

export default function ShareLink({ surveyId }: Props) {
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    seedIfEmpty();
    if (surveyId) {
      const s = getSurvey(surveyId);
      if (s) {
        setSurvey(s);
      } else {
        setNotFound(true);
      }
    } else {
      setNotFound(true);
    }
  }, [surveyId]);

  if (notFound) {
    return (
      <div class="text-center py-16">
        <h2 class="text-xl font-semibold mb-2">Survey not found</h2>
        <p class="text-fg-muted">This survey may have been deleted or the link is incorrect.</p>
      </div>
    );
  }

  if (!survey) {
    return (
      <div class="space-y-4 animate-pulse">
        <div class="h-6 w-32 bg-surface-muted rounded" />
        <div class="h-10 w-full bg-surface-muted rounded" />
      </div>
    );
  }

  const shareUrl = `${window.location.origin}/survey?id=${survey.id}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div class="max-w-lg mx-auto text-center py-8">
      <h1 class="text-2xl font-bold mb-2">Share Survey</h1>
      <p class="text-fg-muted mb-6">
        Share this link to collect responses for <strong>{survey.title}</strong>.
      </p>

      <div class="card mb-4">
        <div class="flex items-center gap-2">
          <input
            type="text"
            class="input flex-1 font-mono text-xs"
            value={shareUrl}
            readOnly
            onFocus={(e) => (e.target as HTMLInputElement).select()}
          />
          <button class="btn-primary btn-sm flex-shrink-0" onClick={handleCopy}>
            {copied ? (
              <span class="flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Copied
              </span>
            ) : (
              <span class="flex items-center gap-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Copy
              </span>
            )}
          </button>
        </div>
      </div>

      <div class="flex gap-3 justify-center">
        <a href={`/survey?id=${survey.id}`} class="btn-secondary btn-sm" target="_blank" rel="noopener">
          Preview survey
        </a>
        <a href="/" class="btn-ghost btn-sm">Back to Dashboard</a>
      </div>
    </div>
  );
}
