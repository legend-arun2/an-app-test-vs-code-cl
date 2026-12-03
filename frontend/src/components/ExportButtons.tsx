import { useState } from 'react';
import { toMarkdown } from '../logic/markdown';
import type { Decision } from '../types';

export function ExportButtons({ decision }: { decision: Decision }) {
  const [copyLabel, setCopyLabel] = useState('Copy as Markdown');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toMarkdown(decision));
      setCopyLabel('Copied');
    } catch {
      setCopyLabel('Copy blocked: use Download');
    }
    setTimeout(() => setCopyLabel('Copy as Markdown'), 2000);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([toMarkdown(decision)], { type: 'text/markdown' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tiebreaker.md';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="row spaced">
      <button type="button" onClick={copy}>{copyLabel}</button>
      <button type="button" onClick={download}>Download .md</button>
    </div>
  );
}
