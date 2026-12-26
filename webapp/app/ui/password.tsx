import { useState, useId, useRef, useEffect } from 'react';
import { FieldNote } from './note';

const shortest = 8;
export function Password({
  name,
  label,
  current = false,
  onType,
  problem = '',
  note,
}: {
  name: string;
  label: string;
  current?: boolean;
  onType?: (value: string) => void;
  /** Stops the form with this message. */
  problem?: string;
  note?: string;
}) {
  const [shown, set] = useState(false),
    id = useId(),
    input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.setCustomValidity(problem), [problem]);
  return (
    <div className="password">
      <label htmlFor={id}>{label}</label>
      <input
        ref={input}
        required
        id={id}
        name={name}
        type={shown ? 'text' : 'password'}
        minLength={current ? 1 : shortest}
        autoComplete={current ? 'current-password' : 'new-password'}
        aria-describedby={note}
        onChange={(e) => onType?.(e.target.value)}
        // Catches what was filled in before the page was ready.
        onBlur={(e) => onType?.(e.target.value)}
      />
      <button
        type="button"
        aria-label={(shown ? 'Hide ' : 'Show ') + label.toLowerCase()}
        onClick={() => set(!shown)}
      >
        {shown ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}
/** A new password, typed twice. Says whether the two match. */
export function NewPassword({
  names,
  label = 'Password',
  confirm = 'Confirm password',
}: {
  names: [string, string];
  label?: string;
  confirm?: string;
}) {
  const note = useId();
  const [first, typeFirst] = useState(''),
    [second, typeSecond] = useState('');
  const problem = !second
    ? ''
    : first !== second
      ? 'The passwords do not match.'
      : first.length < shortest
        ? `Use at least ${shortest} characters.`
        : '';
  // Someone who is still typing the same password has not made a mistake.
  const typing = first !== second && first.startsWith(second);
  return (
    <>
      <Password name={names[0]} label={label} onType={typeFirst} />
      <div className="field">
        <Password
          name={names[1]}
          label={confirm}
          onType={typeSecond}
          problem={problem}
          note={note}
        />
        <FieldNote id={note} state={!second || typing ? undefined : problem ? 'bad' : 'good'}>
          {!second || typing ? 'Type the same password again.' : problem || 'The passwords match.'}
        </FieldNote>
      </div>
    </>
  );
}
