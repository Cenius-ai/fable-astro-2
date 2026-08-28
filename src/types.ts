/* ── Fable data model ── */

export type QuestionType =
  | 'text'
  | 'textarea'
  | 'multiple_choice'
  | 'checkbox'
  | 'rating';

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  options: string[];     // only for multiple_choice / checkbox
  required: boolean;
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  createdAt: string;
  updatedAt: string;
}

export interface Answer {
  questionId: string;
  value: string | string[];
}

export interface Response {
  id: string;
  surveyId: string;
  answers: Answer[];
  submittedAt: string;
}

/* ── Aggregated summary for charts ── */

export interface ChoiceAggregation {
  option: string;
  count: number;
}

export interface RatingAggregation {
  rating: number;
  count: number;
}

export interface QuestionSummary {
  questionId: string;
  questionText: string;
  type: QuestionType;
  choiceCounts?: ChoiceAggregation[];
  ratingDistribution?: RatingAggregation[];
  ratingAverage?: number;
  textResponses?: string[];
}

export interface SurveySummary {
  surveyId: string;
  surveyTitle: string;
  totalResponses: number;
  questions: QuestionSummary[];
}
