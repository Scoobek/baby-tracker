import * as SQLite from 'expo-sqlite';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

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

const db = SQLite.openDatabaseSync('babytracker.db');

export function initDb(): void {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS events (
      id        TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      category  TEXT NOT NULL,
      raw_text  TEXT,
      data      TEXT NOT NULL,
      synced_at TEXT,
      device_id TEXT NOT NULL
    );
  `);
}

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

  db.runSync(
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

  const rows = db.getAllSync<Omit<BabyEvent, 'data'> & { data: string }>(
    `SELECT * FROM events WHERE timestamp >= ? ORDER BY timestamp DESC`,
    startOfDay.toISOString()
  );

  return rows.map(deserializeEvent);
}

export function getEventsLast48h(): BabyEvent[] {
  const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

  const rows = db.getAllSync<Omit<BabyEvent, 'data'> & { data: string }>(
    `SELECT * FROM events WHERE timestamp >= ? ORDER BY timestamp DESC`,
    cutoff
  );

  return rows.map(deserializeEvent);
}

export function deleteEvent(id: string): void {
  db.runSync(`DELETE FROM events WHERE id = ?`, id);
}

function deserializeEvent(row: Omit<BabyEvent, 'data'> & { data: string }): BabyEvent {
  return { ...row, data: JSON.parse(row.data) };
}

let _deviceId: string | null = null;

function getDeviceId(): string {
  if (_deviceId) return _deviceId;

  const row = db.getFirstSync<{ value: string }>(
    `SELECT value FROM meta WHERE key = 'device_id'`
  );

  if (row) {
    _deviceId = row.value;
    return _deviceId;
  }

  db.execSync(`
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  `);

  const newId = uuidv4();
  db.runSync(`INSERT INTO meta (key, value) VALUES ('device_id', ?)`, newId);
  _deviceId = newId;
  return newId;
}
