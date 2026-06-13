import type { TocType, ValueIfWeStopHere } from './types';

// David review 2026-06-12 (feedback #4): harm chains must say "harm", not
// "value", at each stop point. Display-level mapping only — the DB enum is
// unchanged.
export function stopHereLabel(type: TocType): string {
  return type === 'Harm' ? 'Harm if we stop here' : 'Value if we stop here';
}

export function stopHereShort(type: TocType): string {
  return type === 'Harm' ? 'Harm if stopped' : 'Value if stopped';
}

export function stopHereValue(v: ValueIfWeStopHere | null, type: TocType): string {
  if (v == null) return '—';
  if (type === 'Harm' && v === 'No Value') return 'No Harm';
  return v;
}
