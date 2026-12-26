import type { ReactNode } from 'react';
import { Check, X } from 'lucide-react';

/** The line under a field that answers while someone types. */
export function FieldNote({
  id,
  state,
  children,
}: {
  id: string;
  state?: 'good' | 'bad' | undefined;
  children: ReactNode;
}) {
  return (
    <small id={id} className={'field-note ' + (state ?? '')} aria-live="polite">
      {state === 'good' && <Check size={14} aria-hidden />}
      {state === 'bad' && <X size={14} aria-hidden />}
      {children}
    </small>
  );
}
