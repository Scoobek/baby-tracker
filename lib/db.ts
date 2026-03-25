import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export function getDb(): SQLite.SQLiteDatabase {
  if (!_db) {
    _db = SQLite.openDatabaseSync('babytracker.db');
  }
  return _db;
}

export function initDb(): void {
  const db = getDb();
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
    CREATE TABLE IF NOT EXISTS meta (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}
