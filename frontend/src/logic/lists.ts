import type { ListKey } from '../types';

export interface ListInfo {
  key: ListKey;
  title: string;
  /** CSS class that colors the box. */
  tone: 'good' | 'bad' | 'info' | 'warn';
}

export const PROS_CONS: ListInfo[] = [
  { key: 'pros', title: 'Pros', tone: 'good' },
  { key: 'cons', title: 'Cons', tone: 'bad' },
];

export const SWOT: ListInfo[] = [
  { key: 'strengths', title: 'Strengths', tone: 'good' },
  { key: 'weaknesses', title: 'Weaknesses', tone: 'bad' },
  { key: 'opportunities', title: 'Opportunities', tone: 'info' },
  { key: 'threats', title: 'Threats', tone: 'warn' },
];
