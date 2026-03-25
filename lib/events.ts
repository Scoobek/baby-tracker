import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from './db';
import { getDeviceId } from './device';

export type EventCategory = 'feeding' | 'pumping' | 'sleep' | 'diaper';

export interface BabyEvent {
  id: string;
  timestamp: string;
  category: EventCategory;
  raw_text: string | null;
  data: Record<string, unknown>;
  synced_at: string | null;
  device_id: string;
}

type RawRow = Omit<BabyEvent, 'data'> & { data: string };

export function insertEvent(
  category: EventCategory,
  data: Record<string, unknown>,
  rawText?: string
): BabyEvent {
  const event: BabyEvent = {
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    category,
    raw_text: rawText ?? null,
    data,
    synced_at: null,
    device_id: getDeviceId(),
  };

  getDb().runSync(
    `INSERT INTO events (id, timestamp, category, raw_text, data, synced_at, device_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    event.id,
    event.timestamp,
    event.category,
    event.raw_text,
    JSON.stringify(event.data),
    event.synced_at,
    event.device_id
  );

  return event;
}

export function getEventsToday(): BabyEvent[] {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const rows = getDb().getAllSync<RawRow>(
    `SELECT * FROM events WHERE timestamp >= ? ORDER BY timestamp DESC`,
    startOfDay.toISOString()
  );

  return rows.map(deserialize);
}

export function getEventsLast48h(): BabyEvent[] {
  const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

  const rows = getDb().getAllSync<RawRow>(
    `SELECT * FROM events WHERE timestamp >= ? ORDER BY timestamp DESC`,
    cutoff
  );

  return rows.map(deserialize);
}

export function deleteEvent(id: string): void {
  getDb().runSync(`DELETE FROM events WHERE id = ?`, id);
}

function deserialize(row: RawRow): BabyEvent {
  return { ...row, data: JSON.parse(row.data) };
}
