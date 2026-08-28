import type { Question, QuestionType } from '../types';

interface Props {
  question: Question;
  index: number;
  onChange: (q: Question) => void;
  onRemove: () => void;
}

const TYPE_LABELS: Record<QuestionType, string> = {
  text: 'Short text',
  textarea: 'Long text',
  multiple_choice: 'Single choice',
  checkbox: 'Multi-select',
  rating: 'Rating (1–5)',
};

export default function QuestionEditor({ question, index, onChange, onRemove }: Props) {
  function update(fields: Partial<Question>) {
    onChange({ ...question, ...fields });
  }

  function addOption() {
    const opts = [...question.options, ''];
    update({ options: opts });
  }

  function updateOption(optIdx: number, value: string) {
    const opts = [...question.options];
    opts[optIdx] = value;
    update({ options: opts });
  }

  function removeOption(optIdx: number) {
    const opts = question.options.filter((_, i) => i !== optIdx);
    update({ options: opts });
  }

  const showOptions = question.type === 'multiple_choice' || question.type === 'checkbox';

  return (
    <div class="card space-y-3">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-semibold text-fg-subtle uppercase tracking-wider">Question {index + 1}</span>
        <button
          class="btn-ghost btn-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
          onClick={onRemove}
          aria-label="Remove question"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>

      {/* Question text */}
      <div>
        <label class="label">Question</label>
        <input
          type="text"
          class="input"
          value={question.text}
          onInput={(e) => update({ text: (e.target as HTMLInputElement).value })}
          placeholder="e.g. How satisfied are you with our service?"
        />
      </div>

      {/* Type selector */}
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {(Object.keys(TYPE_LABELS) as QuestionType[]).map((t) => (
          <button
            key={t}
            class={`btn-sm rounded-lg border text-xs font-medium transition-colors
              ${question.type === t
                ? 'border-accent bg-accent/10 text-accent'
                : 'border-border bg-surface-muted/50 text-fg-muted hover:border-fg-subtle'
              }`}
            onClick={() => update({ type: t, options: showOptions ? question.options : [] })}
          >
            {TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      {/* Options for choice types */}
      {showOptions && (
        <div class="space-y-2">
          <label class="label">Options</label>
          {question.options.map((opt, oi) => (
            <div key={oi} class="flex items-center gap-2">
              <input
                type="text"
                class="input flex-1"
                value={opt}
                onInput={(e) => updateOption(oi, (e.target as HTMLInputElement).value)}
                placeholder={`Option ${oi + 1}`}
              />
              <button
                class="btn-ghost btn-sm text-red-500 flex-shrink-0"
                onClick={() => removeOption(oi)}
                aria-label="Remove option"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}
          <button class="btn-ghost btn-sm text-sm" onClick={addOption}>
            + Add option
          </button>
        </div>
      )}

      {/* Required toggle */}
      <label class="flex items-center gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={question.required}
          onChange={(e) => update({ required: (e.target as HTMLInputElement).checked })}
          class="h-4 w-4 rounded border-border text-accent focus:ring-accent cursor-pointer"
        />
        <span class="text-sm text-fg-muted">Required</span>
      </label>
    </div>
  );
}
