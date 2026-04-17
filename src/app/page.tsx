'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { OpsReviewDashboard } from '@/components/ops-review-dashboard';
import { TriageBrief } from '@/components/triage-brief';
import { getTimeBasedGreeting } from '@/lib/helpers';
import { Separator } from '@/components/ui/separator';
import type { ActionCluster, EscalationEvent, EscalationReason } from '@/lib/types';
import {
  buildActionClusters,
  buildReasonSummaries,
  buildTriageBrief,
} from '@/lib/analysis';

// ---------------------------------------------------------------------------
// Data fetching (thin client-side service layer)
// ---------------------------------------------------------------------------

async function fetchEscalations(): Promise<EscalationEvent[]> {
  const res = await fetch('/api/escalations');
  if (!res.ok) throw new Error(`Failed to fetch escalations: ${res.status}`);
  const data: unknown = await res.json();
  return (data as { escalations: EscalationEvent[] }).escalations;
}

async function seedDataApi(): Promise<number> {
  const res = await fetch('/api/seed', { method: 'POST' });
  if (!res.ok) throw new Error(`Failed to seed data: ${res.status}`);
  const data: unknown = await res.json();
  return (data as { seeded: number }).seeded;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function Home() {
  const { greeting, emoji } = getTimeBasedGreeting();

  // Data state — lifted here so both the sidebar and dashboard can access it
  const [escalations, setEscalations] = useState<EscalationEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Selection state — lifted so both TriageBrief and Dashboard can share it
  const [selectedReason, setSelectedReason] = useState<EscalationReason | null>(null);
  const [selectedCluster, setSelectedCluster] = useState<ActionCluster | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Derived data
  const clusters = useMemo(
    () => buildActionClusters(escalations),
    [escalations]
  );
  const reasonSummaries = useMemo(
    () => buildReasonSummaries(escalations),
    [escalations]
  );
  const brief = useMemo(
    () => buildTriageBrief(clusters, reasonSummaries),
    [clusters, reasonSummaries]
  );

  // Data actions
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchEscalations();
      setEscalations(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to load escalations';
      setError(message);
      console.error('[page] loadData failed', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectCluster = useCallback(
    (cluster: ActionCluster) => {
      setSelectedCluster(cluster);
      setSheetOpen(true);
    },
    []
  );

  const handleSelectClusterByKey = useCallback(
    (key: string) => {
      const cluster = clusters.find((c) => c.key === key);
      if (cluster) handleSelectCluster(cluster);
    },
    [clusters, handleSelectCluster]
  );

  const handleSeed = useCallback(async () => {
    try {
      setSeeding(true);
      setError(null);
      await seedDataApi();
      await loadData();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to seed data';
      setError(message);
      console.error('[page] seed failed', err);
    } finally {
      setSeeding(false);
    }
  }, [loadData]);

  return (
    <SidebarProvider>
      <AppSidebar
        onRefresh={loadData}
        onSeed={handleSeed}
        seeding={seeding}
      />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mx-2 h-4!" />
          <h1 className="text-sm font-semibold">Ops Review</h1>
        </header>
        <main className="flex flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              {emoji} {greeting}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Here's what's going on with agent escalations this week.
            </p>
          </div>

          {!loading && (
            <TriageBrief
              brief={brief}
              onSelectReason={setSelectedReason}
              onSelectCluster={handleSelectClusterByKey}
            />
          )}

          <OpsReviewDashboard
            escalations={escalations}
            clusters={clusters}
            reasonSummaries={reasonSummaries}
            loading={loading}
            error={error}
            selectedReason={selectedReason}
            onSelectReason={setSelectedReason}
            selectedCluster={selectedCluster}
            sheetOpen={sheetOpen}
            onSelectCluster={handleSelectCluster}
            onSheetOpenChange={setSheetOpen}
          />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
