import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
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

  const newId = uuidv4();
  db.runSync(`INSERT INTO meta (key, value) VALUES ('device_id', ?)`, newId);
  _deviceId = newId;
  return newId;
}
