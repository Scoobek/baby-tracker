import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from './db';
import { getDeviceId } from './device';

export type EventCategory = 'feeding' | 'pumping' | 'sleep' | 'diaper' | 'vitamin_d3';

export const BreastSide = { Left: 'left', Right: 'right', Both: 'both' } as const;
export type BreastSide = typeof BreastSide[keyof typeof BreastSide];

export const SleepAction = { Start: 'start', End: 'end' } as const;
export type SleepAction = typeof SleepAction[keyof typeof SleepAction];

export const DiaperType = { Pee: 'pee', Poop: 'poop', Both: 'both' } as const;
export type DiaperType = typeof DiaperType[keyof typeof DiaperType];

export interface BabyEvent {
  id: string;
  timestamp: string;
  category: EventCategory;
  raw_text: string | null;
  data: Record<string, unknown>;
  synced_at: string | null;
  device_id: string;
  updated_at: string | null;
  updated_raw_text: string | null;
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
    updated_at: null,
    updated_raw_text: null,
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

export function getEventById(id: string): BabyEvent | null {
  const row = getDb().getFirstSync<RawRow>(`SELECT * FROM events WHERE id = ?`, id);
  return row ? deserialize(row) : null;
}

export function updateEvent(
  id: string,
  category: EventCategory,
  data: Record<string, unknown>,
  rawText?: string
): void {
  getDb().runSync(
    `UPDATE events SET category = ?, data = ?, updated_raw_text = ?, updated_at = ? WHERE id = ?`,
    category,
    JSON.stringify(data),
    rawText ?? null,
    new Date().toISOString(),
    id
  );
}

function deserialize(row: RawRow): BabyEvent {
  return { ...row, data: JSON.parse(row.data) };
}
