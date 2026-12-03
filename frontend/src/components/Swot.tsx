import { useState } from 'react';
import { SWOT } from '../logic/lists';
import { EditableList } from './EditableList';
import { withList, type ViewProps } from './viewProps';

export function Swot({ decision, onChange }: ViewProps) {
  const [selected, setSelected] = useState(0);
  const option = decision.options[selected];

  return (
    <>
      <select aria-label="Option" value={selected} onChange={(e) => setSelected(Number(e.target.value))}>
        {decision.options.map((o, i) => (
          <option key={i} value={i}>{o.name}</option>
        ))}
      </select>
      <div className="two">
        {SWOT.map((info) => (
          <EditableList key={`${selected}-${info.key}`} info={info} items={option[info.key]}
            onChange={(items) => onChange(withList(decision, selected, info.key, items))} />
        ))}
      </div>
    </>
  );
}
