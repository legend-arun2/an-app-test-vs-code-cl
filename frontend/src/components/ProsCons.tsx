import { PROS_CONS } from '../logic/lists';
import { EditableList } from './EditableList';
import { withList, type ViewProps } from './viewProps';

export function ProsCons({ decision, onChange }: ViewProps) {
  return (
    <div className="grid">
      {decision.options.map((option, i) => (
        <div className="stack" key={i}>
          <h3>{option.name}</h3>
          {PROS_CONS.map((info) => (
            <EditableList key={info.key} info={info} items={option[info.key]}
              onChange={(items) => onChange(withList(decision, i, info.key, items))} />
          ))}
        </div>
      ))}
    </div>
  );
}
