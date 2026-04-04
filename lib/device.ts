import * as Crypto from 'expo-crypto';
import { getDb } from './db';

let _deviceId: string | null = null;

export function getDeviceId(): string {
  if (_deviceId) return _deviceId;

  const db = getDb();
  const row = db.getFirstSync<{ value: string }>(
    `SELECT value FROM meta WHERE key = 'device_id'`
  );

  if (row) {
    _deviceId = row.value;
    return _deviceId;
  }

  const newId = Crypto.randomUUID();
  db.runSync(`INSERT INTO meta (key, value) VALUES ('device_id', ?)`, newId);
  _deviceId = newId;
  return newId;
}
