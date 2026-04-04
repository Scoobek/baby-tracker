import { createContext, useContext } from 'react';

export type SyncStatus = 'offline' | 'syncing' | 'synced' | 'error';

export interface SyncContextValue {
  status: SyncStatus;
  sync: () => Promise<void>;
}

export const SyncContext = createContext<SyncContextValue>({
  status: 'offline',
  sync: async () => {},
});

export function useSyncStatus() {
  return useContext(SyncContext);
}
