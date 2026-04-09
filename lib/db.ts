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
      id               TEXT PRIMARY KEY,
      timestamp        TEXT NOT NULL,
      category         TEXT NOT NULL,
      raw_text         TEXT,
      data             TEXT NOT NULL,
      synced_at        TEXT,
      device_id        TEXT NOT NULL,
      updated_at       TEXT,
      updated_raw_text TEXT
    );
    CREATE TABLE IF NOT EXISTS meta (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // migrations for existing databases
  const cols = db.getAllSync<{ name: string }>(`PRAGMA table_info(events)`).map(r => r.name);
  if (!cols.includes('updated_at'))
    db.execSync(`ALTER TABLE events ADD COLUMN updated_at TEXT`);
  if (!cols.includes('updated_raw_text'))
    db.execSync(`ALTER TABLE events ADD COLUMN updated_raw_text TEXT`);
  if (!cols.includes('deleted_at'))
    db.execSync(`ALTER TABLE events ADD COLUMN deleted_at TEXT`);
}
