/**
 * Fable validators — form validation logic.
 */
import type { Answer, Question } from '../types';

export interface ValidationError {
  questionId: string;
  message: string;
}

/**
 * Validate a single answer against its question definition.
 * Returns null if valid, or an error object.
 */
export function validateAnswer(question: Question, value: Answer['value']): ValidationError | null {
  // Required check
  if (question.required) {
    if (value === '' || value === null || value === undefined) {
      return { questionId: question.id, message: 'This question is required.' };
    }
    if (Array.isArray(value) && value.length === 0) {
      return { questionId: question.id, message: 'Please select at least one option.' };
    }
  }

  // Skip further checks if empty and not required
  if (value === '' || value === null || value === undefined) {
    return null;
  }

  switch (question.type) {
    case 'rating': {
      const n = Number(value);
      if (!Number.isFinite(n) || n < 1 || n > 5) {
        return { questionId: question.id, message: 'Please select a rating between 1 and 5.' };
      }
      break;
    }
    case 'multiple_choice': {
      if (typeof value !== 'string') {
        return { questionId: question.id, message: 'Please select one option.' };
      }
      if (!question.options.includes(value)) {
        return { questionId: question.id, message: 'Invalid selection.' };
      }
      break;
    }
    case 'checkbox': {
      if (!Array.isArray(value)) {
        return { questionId: question.id, message: 'Invalid selection.' };
      }
      for (const v of value) {
        if (!question.options.includes(v)) {
          return { questionId: question.id, message: `"${v}" is not a valid option.` };
        }
      }
      break;
    }
    case 'text':
    case 'textarea': {
      if (typeof value !== 'string') {
        return { questionId: question.id, message: 'Invalid input.' };
      }
      break;
    }
  }

  return null;
}

/**
 * Validate all answers for a survey. Returns an array of errors (empty = all valid).
 */
export function validateAllAnswers(
  questions: Question[],
  answers: Answer[]
): ValidationError[] {
  const errors: ValidationError[] = [];
  for (const q of questions) {
    const answer = answers.find((a) => a.questionId === q.id);
    const err = validateAnswer(q, answer?.value ?? (q.type === 'checkbox' ? [] : ''));
    if (err) errors.push(err);
  }
  return errors;
}
