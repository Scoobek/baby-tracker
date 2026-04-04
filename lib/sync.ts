import {
  getUnsyncedEvents,
  markEventsSynced,
  upsertEventFromServer,
  getLastSyncAt,
  setLastSyncAt,
  BabyEvent,
} from './events';
import { getServerUrl, pingServer } from './network';

async function pushEvents(): Promise<void> {
  const unsynced = getUnsyncedEvents();
  if (unsynced.length === 0) return;

  const url = getServerUrl();
  const res = await fetch(`${url}/events/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(unsynced),
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) throw new Error(`Push failed: ${res.status}`);

  markEventsSynced(unsynced.map((e) => e.id));
}

async function pullEvents(): Promise<void> {
  const since = getLastSyncAt();
  const url = getServerUrl();
  const query = since ? `?since=${encodeURIComponent(since)}` : '';

  const res = await fetch(`${url}/events${query}`, {
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) throw new Error(`Pull failed: ${res.status}`);

  const events: BabyEvent[] = await res.json();
  for (const event of events) {
    upsertEventFromServer(event);
  }

  setLastSyncAt(new Date().toISOString());
}

export async function syncEvents(): Promise<void> {
  const online = await pingServer();
  if (!online) throw new Error('Server unreachable');

  await pushEvents();
  await pullEvents();
}
