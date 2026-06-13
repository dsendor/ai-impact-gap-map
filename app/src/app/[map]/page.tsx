import { notFound } from 'next/navigation';
import { data } from '@/lib/data';
import {
  computeForMap,
  mapSummary,
} from '@/lib/compute';
import type { MapId } from '@/lib/types';
import { MapPageClient } from '@/components/MapPageClient';

export function generateStaticParams() {
  return data.maps.map((m) => ({ map: m.id }));
}

export default async function MapPage({ params }: { params: Promise<{ map: string }> }) {
  const { map } = await params;
  const mapMeta = data.maps.find((m) => m.id === map);
  if (!mapMeta) notFound();
  const mapId = map as MapId;

  const items = computeForMap(mapId).filter(
    (c) => !['EXCLUDED-RISK'].includes(c.theory.status)
  );
  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-10">
        <h1 className="text-2xl font-semibold">{mapMeta.name}</h1>
        <p className="mt-3 text-muted">
          No theories of change have been researched for this map yet.
        </p>
      </main>
    );
  }

  const summary = mapSummary(mapId);
  const baselineCount = items.filter(
    (c) => c.theory.provenance.modelUsed === 'imported-baseline'
  ).length;

  return (
    <MapPageClient
      mapMeta={mapMeta}
      mapId={mapId}
      allItems={items}
      summary={summary}
      baselineCount={baselineCount}
    />
  );
}
