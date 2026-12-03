import { useState, type FormEvent } from 'react';
import type { ListInfo } from '../logic/lists';

interface Props {
  info: ListInfo;
  items: string[];
  onChange: (items: string[]) => void;
}

/** A colored box of short entries that can be added to and removed. */
export function EditableList({ info, items, onChange }: Props) {
  const [draft, setDraft] = useState('');

  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onChange([...items, draft.trim()]);
    setDraft('');
  };

  return (
    <div className={`box ${info.tone}`}>
      <h4>{info.title}</h4>
      <ul className="items">
        {items.map((item, i) => (
          <li key={i}>
            <span>{item}</span>
            <button type="button" className="icon" aria-label={`Remove: ${item}`}
              onClick={() => onChange(items.filter((_, n) => n !== i))}>×</button>
          </li>
        ))}
      </ul>
      <form className="row nowrap" onSubmit={add}>
        <input type="text" placeholder="Add..." aria-label={`Add to ${info.title}`} value={draft}
          onChange={(e) => setDraft(e.target.value)} />
        <button type="submit" className="icon" aria-label={`Add ${info.title} entry`}>+</button>
      </form>
    </div>
  );
}
