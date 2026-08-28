import { useState, useEffect } from 'preact/hooks';
import type { Question, QuestionType } from '../types';
import { createSurvey, updateSurvey, getSurvey } from '../lib/storage';
import { seedIfEmpty } from '../lib/seed';
import QuestionEditor from './QuestionEditor';

interface Props {
  editId?: string | null;
}

function makeQuestion(): Question {
  return {
    id: crypto.randomUUID(),
    text: '',
    type: 'text' as QuestionType,
    options: [],
    required: false,
  };
}

export default function SurveyForm({ editId }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<Question[]>([makeQuestion()]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const isEdit = !!editId;

  useEffect(() => {
    seedIfEmpty();
    if (editId) {
      const s = getSurvey(editId);
      if (s) {
        setTitle(s.title);
        setDescription(s.description);
        setQuestions(s.questions.length > 0 ? s.questions : [makeQuestion()]);
      }
    }
    setLoaded(true);
  }, [editId]);

  function addQuestion() {
    setQuestions([...questions, makeQuestion()]);
  }

  function updateQuestion(idx: number, q: Question) {
    const next = [...questions];
    next[idx] = q;
    setQuestions(next);
  }

  function removeQuestion(idx: number) {
    if (questions.length <= 1) return;
    setQuestions(questions.filter((_, i) => i !== idx));
  }

  function handleSubmit(e: Event) {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please enter a survey title.');
      return;
    }

    const validQuestions = questions.filter((q) => q.text.trim());
    if (validQuestions.length === 0) {
      setError('Add at least one question with text.');
      return;
    }

    // Validate choice questions have options
    for (const q of validQuestions) {
      if ((q.type === 'multiple_choice' || q.type === 'checkbox') && q.options.filter((o) => o.trim()).length < 2) {
        setError(`"${q.text || 'Untitled question'}" needs at least 2 options.`);
        return;
      }
    }

    setSaving(true);

    const data = {
      title: title.trim(),
      description: description.trim(),
      questions: validQuestions.map((q) => ({
        ...q,
        options: q.type === 'multiple_choice' || q.type === 'checkbox'
          ? q.options.filter((o) => o.trim())
          : [],
      })),
    };

    if (isEdit && editId) {
      updateSurvey(editId, data);
    } else {
      createSurvey(data);
    }

    // Navigate to dashboard
    window.location.href = '/';
  }

  if (!loaded) {
    return (
      <div class="space-y-4 animate-pulse">
        <div class="h-6 w-32 bg-surface-muted rounded" />
        <div class="h-10 w-full bg-surface-muted rounded" />
        <div class="h-24 w-full bg-surface-muted rounded" />
      </div>
    );
  }

  return (
    <div class="max-w-2xl mx-auto">
      <h1 class="text-2xl font-bold mb-6">{isEdit ? 'Edit Survey' : 'Create Survey'}</h1>

      <form onSubmit={handleSubmit} class="space-y-6">
        {/* Title */}
        <div>
          <label class="label" for="survey-title">Title</label>
          <input
            id="survey-title"
            type="text"
            class="input"
            value={title}
            onInput={(e) => setTitle((e.target as HTMLInputElement).value)}
            placeholder="e.g. Product Satisfaction Survey"
          />
        </div>

        {/* Description */}
        <div>
          <label class="label" for="survey-desc">Description</label>
          <textarea
            id="survey-desc"
            class="input min-h-[80px] resize-y"
            value={description}
            onInput={(e) => setDescription((e.target as HTMLTextAreaElement).value)}
            placeholder="Help respondents understand what this survey is about..."
          />
        </div>

        {/* Questions */}
        <div>
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-lg font-semibold">Questions</h2>
            <button type="button" class="btn-secondary btn-sm" onClick={addQuestion}>
              + Add question
            </button>
          </div>

          <div class="space-y-4">
            {questions.map((q, i) => (
              <QuestionEditor
                key={q.id}
                question={q}
                index={i}
                onChange={(updated) => updateQuestion(i, updated)}
                onRemove={() => removeQuestion(i)}
              />
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div class="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Actions */}
        <div class="flex items-center gap-3 pt-2">
          <button type="submit" class="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Survey'}
          </button>
          <a href="/" class="btn-ghost">Cancel</a>
        </div>
      </form>
    </div>
  );
}
