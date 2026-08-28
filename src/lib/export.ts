/**
 * Fable export — CSV download for survey responses.
 */
import { getSurvey, getResponsesForSurvey } from './storage';

function escapeCsvField(field: string): string {
  if (field.includes(',') || field.includes('"') || field.includes('\n')) {
    return '"' + field.replace(/"/g, '""') + '"';
  }
  return field;
}

function formatAnswerValue(value: string | string[]): string {
  if (Array.isArray(value)) return value.join('; ');
  return value;
}

export function exportSurveyCsv(surveyId: string): boolean {
  const survey = getSurvey(surveyId);
  if (!survey) return false;

  const responses = getResponsesForSurvey(surveyId);
  const questions = survey.questions;

  // Header row
  const headers = ['Response #', 'Submitted At', ...questions.map((q) => q.text)];
  const rows: string[] = [headers.map(escapeCsvField).join(',')];

  // Data rows
  responses.forEach((resp, idx) => {
    const cells: string[] = [
      String(idx + 1),
      new Date(resp.submittedAt).toLocaleString(),
    ];
    for (const q of questions) {
      const answer = resp.answers.find((a) => a.questionId === q.id);
      cells.push(answer ? formatAnswerValue(answer.value) : '');
    }
    rows.push(cells.map(escapeCsvField).join(','));
  });

  const csv = rows.join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${survey.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_responses.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
}

export function exportSurveyJson(surveyId: string): boolean {
  const survey = getSurvey(surveyId);
  if (!survey) return false;

  const responses = getResponsesForSurvey(surveyId);
  const data = {
    survey: {
      id: survey.id,
      title: survey.title,
      description: survey.description,
      questions: survey.questions,
    },
    responses: responses.map((r) => ({
      id: r.id,
      submittedAt: r.submittedAt,
      answers: r.answers.map((a) => {
        const q = survey.questions.find((q) => q.id === a.questionId);
        return {
          question: q?.text ?? a.questionId,
          value: a.value,
        };
      }),
    })),
  };

  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${survey.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_data.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
}
