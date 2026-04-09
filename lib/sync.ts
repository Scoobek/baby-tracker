import { convertStackToolbarMenuActionPropsToRNHeaderItem } from "expo-router/build/layouts/stack-utils/toolbar/StackToolbarMenu";
import {
    getUnsyncedEvents,
    markEventsSynced,
    upsertEventFromServer,
    getLastSyncAt,
    setLastSyncAt,
    BabyEvent,
} from "./events";
import { getServerUrl, pingServer, fetchWithTimeout } from "./network";

async function pushEvents(): Promise<void> {
    const unsynced = getUnsyncedEvents();
    if (unsynced.length === 0) return;

    const url = getServerUrl();
    const res = await fetchWithTimeout(`${url}/events/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            events: unsynced.map((e) => ({
                ...e,
                created_at: e.timestamp,
                data: JSON.stringify(e.data),
            })),
        }),
    });

    if (!res.ok) throw new Error(`Push failed: ${res.status}`);

    markEventsSynced(unsynced.map((e) => e.id));
}

async function pullEvents(): Promise<void> {
    const since = getLastSyncAt();
    const url = getServerUrl();
    const query = since ? `?since=${encodeURIComponent(since)}` : "";

    const res = await fetchWithTimeout(`${url}/events${query}`);

    if (!res.ok) throw new Error(`Pull failed: ${res.status}`);

    const raw: (Omit<BabyEvent, "timestamp"> & { created_at?: string })[] =
        await res.json();
    for (const event of raw) {
        upsertEventFromServer({
            ...event,
            timestamp: event.timestamp ?? event.created_at ?? "",
        });
    }

    setLastSyncAt(new Date().toISOString());
}

export async function syncEvents(): Promise<void> {
    const online = await pingServer();
    if (!online) throw new Error("Server unreachable");

    await pushEvents();
    await pullEvents();
}
