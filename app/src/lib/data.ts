import raw from '@/data/gapmap.json';
import type { GapMapData, MapId, Theory } from './types';

export const data = raw as unknown as GapMapData;

export function theoriesForMap(map: MapId): Theory[] {
  return data.theories.filter((t) => t.map === map);
}

export function activeMaps() {
  return data.maps.filter(
    (m) => m.status !== 'skipped' && data.theories.some((t) => t.map === m.id)
  );
}

// Canonical evidence-level palette (from the Causal DAG prototype).
export const EVIDENCE_COLORS: Record<string, string> = {
  Strong: '#2d8a4e',
  Moderate: '#c9a227',
  Speculative: '#d4652a',
  None: '#c0392b',
};
