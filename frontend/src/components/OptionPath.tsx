const MAX_OPTIONS = 5;
const LETTERS = 'ABCDE';

interface Props {
  options: string[];
  onChange: (options: string[]) => void;
}

/** The options as lettered circles joined by a winding line. */
export function OptionPath({ options, onChange }: Props) {
  return (
    <div className="option-path">
      {options.map((option, i) => (
        <div key={i}>
          {i > 0 && (
            <svg className="path-link" viewBox="0 0 1000 28" preserveAspectRatio="none" aria-hidden="true">
              <path d={i % 2 ? 'M 32 0 C 32 28, 968 0, 968 28' : 'M 968 0 C 968 28, 32 0, 32 28'}
                vectorEffect="non-scaling-stroke" />
            </svg>
          )}
          <div className="path-row">
            <span className="path-node" aria-hidden="true">{LETTERS[i]}</span>
            <input type="text" maxLength={200} placeholder="Option" aria-label={`Option ${i + 1}`} value={option}
              onChange={(e) => onChange(options.map((o, n) => (n === i ? e.target.value : o)))} />
            <button type="button" className="round" aria-label={`Remove option ${i + 1}`}
              onClick={() => onChange(options.filter((_, n) => n !== i))}>×</button>
          </div>
        </div>
      ))}
      <button type="button" className="plain link" disabled={options.length >= MAX_OPTIONS}
        onClick={() => onChange([...options, ''])}>+ Add option</button>
    </div>
  );
}
