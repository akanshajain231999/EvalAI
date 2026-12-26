import { useId, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

/** A small button that opens a list of choices. The browser places and closes it. */
export function Menu({
  label,
  disabled,
  choices,
}: {
  label: ReactNode;
  disabled?: boolean;
  choices: { name: string; choose: () => void }[];
}) {
  const id = useId();
  return (
    <div className="menu">
      <button type="button" className="btn small" popoverTarget={id} disabled={disabled}>
        {label}
        <ChevronDown size={15} aria-hidden />
      </button>
      <div id={id} popover="auto">
        {choices.map(({ name, choose }) => (
          <button
            key={name}
            type="button"
            popoverTarget={id}
            popoverTargetAction="hide"
            onClick={choose}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
