export interface Criterion {
  name: string;
  /** How much it matters, 0 to 5. */
  weight: number;
}

export type ListKey = 'pros' | 'cons' | 'strengths' | 'weaknesses' | 'opportunities' | 'threats';

export type Option = Record<ListKey, string[]> & {
  name: string;
  /** One rating (1 to 10) per criterion, in the same order. */
  scores: number[];
};

export interface Analysis {
  summary: string;
  question: string;
  /** Where it came from: the AI model, an example, or typed by hand. */
  source: string;
  criteria: Criterion[];
  options: Option[];
}

export interface Decision extends Analysis {
  id: number;
  decision: string;
  context: string;
}

export interface FormValues {
  decision: string;
  options: string[];
  context: string;
}

export type TabId = 'proscons' | 'table' | 'swot';
