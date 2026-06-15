import type { MapId } from './types';

export interface MapGroup {
  id: 'impact' | 'science';
  title: string;
  blurb: string;
  maps: MapId[];
  publish: boolean;
}

export const MAP_GROUPS: MapGroup[] = [
  {
    id: 'impact',
    title: 'AI Impact Gap Map',
    blurb:
      'Where AI helps or harms people — one map filterable by geography (Global, California, South Africa), in people-equivalent expected-impact ranges.',
    maps: ['ai-for-good-global', 'south-africa'],
    publish: true,
  },
  {
    id: 'science',
    title: 'AI for Science Gap Map',
    blurb:
      'Whether AI is changing what science can discover — scored on discovery significance, not lives improved.',
    maps: ['ai-for-science'],
    publish: false,
  },
];
