import { useState, useEffect } from 'preact/hooks';
import type { Survey, Answer } from '../types';
import { getSurvey, submitResponse } from '../lib/storage';
import { seedIfEmpty } from '../lib/seed';
import { validateAllAnswers, type ValidationError } from '../lib/validators';

interface Props {
  surveyId: string | null;
}

export default function SurveyRespondent({ surveyId }: Props) {
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    seedIfEmpty();
    if (surveyId) {
      const s = getSurvey(surveyId);
      if (s) {
        setSurvey(s);
        // Initialize answers
        const initial: Answer[] = s.questions.map((q) => ({
          questionId: q.id,
          value: q.type === 'checkbox' ? [] : '',
        }));
        setAnswers(initial);
      } else {
        setNotFound(true);
      }
    } else {
      setNotFound(true);
    }
  }, [surveyId]);

  function updateAnswer(questionId: string, value: string | string[]) {
    setAnswers((prev) =>
      prev.map((a) => (a.questionId === questionId ? { ...a, value } : a))
    );
    // Clear error for this question on change
    setErrors((prev) => prev.filter((e) => e.questionId !== questionId));
  }

  function handleCheckboxToggle(questionId: string, option: string, checked: boolean) {
    const current = answers.find((a) => a.questionId === questionId);
    const vals = (Array.isArray(current?.value) ? current.value : []) as string[];
    const next = checked ? [...vals, option] : vals.filter((v) => v !== option);
    updateAnswer(questionId, next);
  }

  function handleSubmit(e: Event) {
    e.preventDefault();
    if (!survey) return;

    const errs = validateAllAnswers(survey.questions, answers);
    setErrors(errs);

    if (errs.length > 0) {
      // Scroll to first error
      const firstErr = document.getElementById(`q-${errs[0].questionId}`);
      firstErr?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    submitResponse(survey.id, answers);
    setSubmitted(true);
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

  if (!survey) {
    return (
      <div class="space-y-4 animate-pulse">
        <div class="h-6 w-48 bg-surface-muted rounded" />
        <div class="h-4 w-72 bg-surface-muted rounded" />
        {[1, 2, 3].map((i) => (
          <div key={i} class="h-24 w-full bg-surface-muted rounded" />
        ))}
      </div>
    );
  }

  if (submitted) {
    return (
      <div class="text-center py-16 max-w-md mx-auto">
        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-green-100 dark:bg-green-900">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-green-600 dark:text-green-400">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h2 class="text-xl font-semibold mb-2">Thank you!</h2>
        <p class="text-fg-muted mb-6">Your response has been recorded. We appreciate your feedback.</p>
        <a href="/" class="btn-secondary">Back to Fable</a>
      </div>
    );
  }

  return (
    <div class="max-w-2xl mx-auto">
      <div class="mb-8">
        <h1 class="text-2xl font-bold mb-2">{survey.title}</h1>
        {survey.description && (
          <p class="text-fg-muted">{survey.description}</p>
        )}
      </div>

      <form onSubmit={handleSubmit} class="space-y-6">
        {survey.questions.map((q) => {
          const error = errors.find((e) => e.questionId === q.id);
          const answer = answers.find((a) => a.questionId === q.id);
          return (
            <div key={q.id} id={`q-${q.id}`} class="card space-y-3">
              <label class="font-medium text-fg">
                {q.text}
                {q.required && <span class="text-accent ml-1">*</span>}
              </label>

              {/* Text */}
              {q.type === 'text' && (
                <input
                  type="text"
                  class="input"
                  value={(answer?.value as string) || ''}
                  onInput={(e) => updateAnswer(q.id, (e.target as HTMLInputElement).value)}
                  placeholder="Your answer..."
                />
              )}

              {/* Textarea */}
              {q.type === 'textarea' && (
                <textarea
                  class="input min-h-[100px] resize-y"
                  value={(answer?.value as string) || ''}
                  onInput={(e) => updateAnswer(q.id, (e.target as HTMLTextAreaElement).value)}
                  placeholder="Your answer..."
                />
              )}

              {/* Rating */}
              {q.type === 'rating' && (
                <div class="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      class={`flex h-10 w-10 items-center justify-center rounded-lg border text-sm font-semibold transition-colors
                        ${String(r) === (answer?.value as string)
                          ? 'border-accent bg-accent text-accent-fg'
                          : 'border-border bg-surface-muted/50 text-fg-muted hover:border-fg-subtle'
                        }`}
                      onClick={() => updateAnswer(q.id, String(r))}
                    >
                      {r}
                    </button>
                  ))}
                  {answer?.value && (
                    <span class="text-xs text-fg-subtle ml-2">
                      {answer.value === '5' ? 'Excellent' : answer.value === '4' ? 'Good' : answer.value === '3' ? 'Okay' : answer.value === '2' ? 'Poor' : 'Terrible'}
                    </span>
                  )}
                </div>
              )}

              {/* Multiple choice (radio) */}
              {q.type === 'multiple_choice' && (
                <div class="space-y-2">
                  {q.options.map((opt) => (
                    <label
                      key={opt}
                      class={`flex items-center gap-3 rounded-lg border px-4 py-3 cursor-pointer transition-colors
                        ${answer?.value === opt
                          ? 'border-accent bg-accent/5'
                          : 'border-border hover:border-fg-subtle'
                        }`}
                    >
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        value={opt}
                        checked={answer?.value === opt}
                        onChange={() => updateAnswer(q.id, opt)}
                        class="h-4 w-4 text-accent focus:ring-accent"
                      />
                      <span class="text-sm">{opt}</span>
                    </label>
                  ))}
                </div>
              )}

              {/* Checkbox */}
              {q.type === 'checkbox' && (
                <div class="space-y-2">
                  {q.options.map((opt) => {
                    const vals = (Array.isArray(answer?.value) ? answer.value : []) as string[];
                    const checked = vals.includes(opt);
                    return (
                      <label
                        key={opt}
                        class={`flex items-center gap-3 rounded-lg border px-4 py-3 cursor-pointer transition-colors
                          ${checked ? 'border-accent bg-accent/5' : 'border-border hover:border-fg-subtle'}`}
                      >
                        <input
                          type="checkbox"
                          value={opt}
                          checked={checked}
                          onChange={(e) =>
                            handleCheckboxToggle(q.id, opt, (e.target as HTMLInputElement).checked)
                          }
                          class="h-4 w-4 rounded text-accent focus:ring-accent"
                        />
                        <span class="text-sm">{opt}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {/* Error */}
              {error && (
                <p class="text-sm text-red-600 dark:text-red-400">{error.message}</p>
              )}
            </div>
          );
        })}

        <button type="submit" class="btn-primary w-full sm:w-auto">
          Submit responses
        </button>
      </form>
    </div>
  );
}
