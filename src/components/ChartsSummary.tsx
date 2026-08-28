import { useState, useEffect, useRef } from 'preact/hooks';
import { Chart, registerables } from 'chart.js';
import type { SurveySummary } from '../types';
import { getSurveySummary } from '../lib/storage';
import { seedIfEmpty } from '../lib/seed';
import { exportSurveyCsv, exportSurveyJson } from '../lib/export';

// Register all Chart.js components
Chart.register(...registerables);

/* ── Accent palette derived from #c65029 (oklch(0.58 0.16 38)) ── */
const CHART_COLORS = [
  '#c65029', // accent
  '#e87d54', // accent light
  '#f4a68a', // accent lighter
  '#8cbea3', // complementary green
  '#5c9e7b', // green dark
  '#d4a84b', // warm gold
  '#7b8ca8', // cool slate
  '#a089b4', // muted purple
];

interface Props {
  surveyId: string | null;
}

export default function ChartsSummary({ surveyId }: Props) {
  const [summary, setSummary] = useState<SurveySummary | null>(null);
  const [notFound, setNotFound] = useState(false);
  const chartRefs = useRef<Map<string, Chart>>(new Map());

  useEffect(() => {
    seedIfEmpty();
    if (surveyId) {
      const s = getSurveySummary(surveyId);
      if (s) {
        setSummary(s);
      } else {
        setNotFound(true);
      }
    } else {
      setNotFound(true);
    }
    return () => {
      // Destroy all charts on unmount
      chartRefs.current.forEach((c) => c.destroy());
      chartRefs.current.clear();
    };
  }, [surveyId]);

  useEffect(() => {
    if (!summary) return;
    // Destroy old charts
    chartRefs.current.forEach((c) => c.destroy());
    chartRefs.current.clear();

    // Create new charts for each question that has chartable data
    summary.questions.forEach((q) => {
      if (q.choiceCounts && q.choiceCounts.length > 0) {
        createBarChart(q.questionId, q.choiceCounts.map((c) => c.option), q.choiceCounts.map((c) => c.count), q.questionText);
      }
      if (q.ratingDistribution && q.ratingDistribution.length > 0) {
        createBarChart(
          `rating-${q.questionId}`,
          q.ratingDistribution.map((r) => `${r.rating} ★`),
          q.ratingDistribution.map((r) => r.count),
          q.questionText
        );
      }
    });
  }, [summary]);

  function createBarChart(id: string, labels: string[], data: number[], _title: string) {
    const canvas = document.getElementById(`chart-${id}`) as HTMLCanvasElement | null;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Responses',
            data,
            backgroundColor: CHART_COLORS.slice(0, labels.length),
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
              color: '#9c9590',
            },
            grid: {
              color: 'rgba(156,149,144,0.2)',
            },
          },
          x: {
            ticks: {
              color: '#6b6560',
              maxRotation: 45,
            },
            grid: {
              display: false,
            },
          },
        },
      },
    });
    chartRefs.current.set(id, chart);
  }

  if (notFound) {
    return (
      <div class="text-center py-16">
        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-surface-muted">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-fg-subtle">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <h2 class="text-xl font-semibold mb-2">Survey not found</h2>
        <p class="text-fg-muted">This survey may have been deleted or the link is incorrect.</p>
      </div>
    );
  }

  if (!summary) {
    return (
      <div class="space-y-4 animate-pulse">
        <div class="h-6 w-32 bg-surface-muted rounded" />
        <div class="h-4 w-48 bg-surface-muted rounded" />
        {[1, 2].map((i) => (
          <div key={i} class="h-48 w-full bg-surface-muted rounded" />
        ))}
      </div>
    );
  }

  return (
    <div class="max-w-2xl mx-auto">
      <div class="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 class="text-2xl font-bold">{summary.surveyTitle}</h1>
          <p class="text-fg-muted text-sm mt-1">
            {summary.totalResponses} {summary.totalResponses === 1 ? 'response' : 'responses'}
          </p>
        </div>
        <div class="flex gap-2">
          <button class="btn-secondary btn-sm" onClick={() => exportSurveyCsv(summary.surveyId)}>
            Export CSV
          </button>
          <button class="btn-ghost btn-sm" onClick={() => exportSurveyJson(summary.surveyId)}>
            Export JSON
          </button>
        </div>
      </div>

      {summary.questions.map((q) => (
        <div key={q.questionId} class="card mb-6">
          <h3 class="font-semibold text-fg mb-4">{q.questionText}</h3>

          {/* Choice counts — bar chart */}
          {q.choiceCounts && q.choiceCounts.length > 0 && (
            <div class="mb-4">
              <div class="h-64">
                <canvas id={`chart-${q.questionId}`} />
              </div>
            </div>
          )}

          {/* Rating distribution — bar chart + average */}
          {q.ratingDistribution && q.ratingDistribution.length > 0 && (
            <div class="mb-4">
              {q.ratingAverage !== undefined && q.ratingAverage > 0 && (
                <div class="flex items-center gap-2 mb-3">
                  <span class="text-2xl font-bold text-fg">{q.ratingAverage.toFixed(1)}</span>
                  <span class="text-sm text-fg-muted">/ 5 average</span>
                  <div class="flex gap-0.5 ml-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <svg
                        key={s}
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill={s <= Math.round(q.ratingAverage!) ? '#d4a84b' : 'none'}
                        stroke="#d4a84b"
                        stroke-width="1.5"
                      >
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    ))}
                  </div>
                </div>
              )}
              <div class="h-48">
                <canvas id={`chart-rating-${q.questionId}`} />
              </div>
            </div>
          )}

          {/* Text responses */}
          {q.textResponses && q.textResponses.length > 0 && (
            <div>
              <h4 class="text-sm font-medium text-fg-muted mb-2">
                Responses ({q.textResponses.length})
              </h4>
              <ul class="space-y-2">
                {q.textResponses.map((t, i) => (
                  <li
                    key={i}
                    class="rounded-lg border border-border bg-surface-muted/50 px-4 py-3 text-sm text-fg"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* No responses */}
          {!q.choiceCounts?.length && !q.ratingDistribution?.length && !q.textResponses?.length && (
            <p class="text-sm text-fg-subtle italic">No responses yet for this question.</p>
          )}
        </div>
      ))}

      <div class="flex gap-3 pt-2">
        <a href="/" class="btn-secondary btn-sm">Back to Dashboard</a>
        <a href={`/survey?id=${summary.surveyId}`} class="btn-ghost btn-sm" target="_blank" rel="noopener">
          Preview survey
        </a>
      </div>
    </div>
  );
}
