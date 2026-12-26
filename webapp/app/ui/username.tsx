import { useEffect, useId, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { request } from '../lib/api';
import { FieldNote } from './note';

const shortest = 3;
/** Checks a new username while it is typed. Signing up checks it again. */
export function NewUsername() {
  const id = useId(),
    input = useRef<HTMLInputElement>(null);
  const [name, type] = useState(''),
    [settled, settle] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => settle(name), 400);
    return () => clearTimeout(timer);
  }, [name]);
  const check = useQuery({
    queryKey: ['username', settled],
    queryFn: ({ signal }) =>
      // The server leaves "available" empty for names that look like an email.
      request<{ available: boolean | null; message: string }>(
        'next/username/',
        'POST',
        { username: settled },
        signal,
      ),
    enabled: settled.length >= shortest,
  });
  const long = name.length >= shortest;
  const answer = long && name === settled ? check.data : undefined;
  const checking = long && (name !== settled || check.isFetching) && !answer;
  const refused = answer?.available === false ? answer.message : '';
  useEffect(() => input.current?.setCustomValidity(refused), [refused]);
  return (
    <div className="field">
      <label htmlFor={id}>Username</label>
      <input
        ref={input}
        id={id}
        required
        name="username"
        minLength={shortest}
        maxLength={150}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        aria-invalid={!!refused}
        aria-describedby={id + 'note'}
        onChange={(e) => type(e.target.value.trim())}
        // Catches a name that was filled in before the page was ready.
        onBlur={(e) => type(e.target.value.trim())}
      />
      <FieldNote id={id + 'note'} state={refused ? 'bad' : answer?.available ? 'good' : undefined}>
        {refused ||
          (answer?.available
            ? 'This username is available.'
            : checking
              ? 'Checking…'
              : 'At least 3 characters: letters, numbers or . _ + -')}
      </FieldNote>
    </div>
  );
}
