import 'react-native-get-random-values';
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus } from "react-native";
import { Stack } from "expo-router";
import { initDb } from "../lib/db";
import { SyncContext, SyncStatus } from "../hooks/useSyncStatus";
import { syncEvents } from "../lib/sync";
import { setLastSyncAt, getLastSyncAt } from "../lib/events";

if (__DEV__) {
    (global as any).__debug = { setLastSyncAt, getLastSyncAt };
}

function SyncProvider({ children }: { children: React.ReactNode }) {
    const [status, setStatus] = useState<SyncStatus>("offline");
    const appState = useRef(AppState.currentState);

    const sync = useCallback(async () => {
        setStatus("syncing");
        try {
            await syncEvents();
            setStatus("synced");
        } catch (e) {
            console.log("[sync] error", e);
            setStatus("error");
        }
    }, []);

    useEffect(() => {
        sync();
    }, []);

    useEffect(() => {
        const sub = AppState.addEventListener(
            "change",
            (next: AppStateStatus) => {
                if (
                    appState.current.match(/inactive|background/) &&
                    next === "active"
                ) {
                    sync();
                }
                appState.current = next;
            }
        );

        const interval = setInterval(sync, 30_000);

        return () => {
            sub.remove();
            clearInterval(interval);
        };
    }, [sync]);

    return (
        <SyncContext.Provider value={{ status, sync }}>
            {children}
        </SyncContext.Provider>
    );
}

export default function RootLayout() {
    initDb();

    return (
        <SyncProvider>
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen
                    name="edit-event"
                    options={{ presentation: "modal" }}
                />
            </Stack>
        </SyncProvider>
    );
}
