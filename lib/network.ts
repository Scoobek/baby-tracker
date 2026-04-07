import { getDb } from "./db";

const DEFAULT_SERVER_URL = "http://192.168.1.216:3333";

export function fetchWithTimeout(url: string, options: RequestInit = {}, ms = 10000): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
}

export function getServerUrl(): string {
    const row = getDb().getFirstSync<{ value: string }>(
        `SELECT value FROM meta WHERE key = 'server_url'`
    );
    return row?.value ?? DEFAULT_SERVER_URL;
}

export function setServerUrl(url: string): void {
    getDb().runSync(
        `INSERT INTO meta (key, value) VALUES ('server_url', ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        url
    );
}

export async function pingServer(): Promise<boolean> {
    try {
        const url = getServerUrl();
        const res = await fetchWithTimeout(`${url}/health`, {}, 3000);
        return res.ok;
    } catch {
        return false;
    }
}
