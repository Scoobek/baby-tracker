# BabyTracker

> **Platform:** Android

A private mobile app for tracking infant care. Record voice notes — the app transcribes and categorizes them automatically using AI, then stores everything locally in SQLite with optional sync to a home server.

Built for two users (parents) with a shared server for data sync.

## Features

- **Voice-first input** — hold the mic button, speak naturally in Polish, release to save
- **AI parsing** — Gemini 2.0 Flash transcribes audio and extracts structured event data
- **Offline-first** — all data stored locally in SQLite; works without network
- **Sync** — push/pull sync with a local Fastify server over LAN
- **Event history** — browse past events by date with a calendar picker
- **Daily stats** — summary of feedings, sleep, diapers for the current day
- **Swipe navigation** — PagerView-based tab navigation with swipe gestures
- **Wake time prediction** — AI-powered sleep wake prediction based on 48h history

## Event Categories

| Category | Tracked Data |
|---|---|
| `feeding` | type (breast/formula), amount_ml, breast_side |
| `pumping` | amount_ml, breast_side |
| `sleep` | action (start/end) |
| `diaper` | type (pee/poop/both) |
| `vitamin_d3` | — (deduplication guard: warns if already given today) |

## Tech Stack

- **Expo SDK 54** (Managed Workflow) + Expo Router
- **React Native 0.81** + TypeScript
- **expo-sqlite** — local database with UUID-based events
- **expo-av** — audio recording
- **Gemini 2.0 Flash API** — voice-to-structured-JSON parsing
- **react-native-pager-view** — swipe tab navigation
- **react-native-calendars** — date picker in history screen
- **EAS Build** — APK builds (preview + development client)

## Project Structure

```
app/
  _layout.tsx          # Root layout: initDb, SyncProvider, Stack
  (tabs)/
    _layout.tsx        # Re-exports SwipeableTabs
    index.tsx          # Today's events + mic button
    stats.tsx          # Daily summary stats
    history.tsx        # Event history with date picker
  edit-event.tsx       # Edit event modal

components/
  EventCard.tsx        # Event list item with edit/delete
  StatCard.tsx         # Stats display card
  Toast.tsx            # Auto-dismiss notification
  CalendarModal.tsx    # Slide-up calendar modal
  SyncIndicator.tsx    # Sync status icon (✓/✕/↻) in header
  SwipeableTabs.tsx    # PagerView + custom tab bar + header

hooks/
  useRecording.ts      # Audio recording with 500ms minimum press guard
  useEventActions.ts   # Edit (router.push) + delete (Alert) actions
  useHistoryEvents.ts  # State + loadEvents for history screen
  useDailySummary.ts   # Daily stats with useFocusEffect
  useToast.ts          # Toast with 5s auto-dismiss

lib/
  db.ts                # SQLite singleton + initDb with migrations
  device.ts            # Device ID (lazy, stored in meta table)
  events.ts            # CRUD: insert/get/update/delete + sync helpers
  gemini.ts            # Gemini API: parseVoiceNote, predictWakeTime
  dailySummary.ts      # computeSummary, formatSleep
  dateUtils.ts         # Date formatting (Polish locale)
  network.ts           # getServerUrl, pingServer, fetchWithTimeout
  sync.ts              # syncEvents: push unsynced → pull since lastSync
```

## Setup

### Prerequisites

- Node.js (via NVM recommended)
- Expo CLI: `npm install -g expo-cli`
- EAS CLI: `npm install -g eas-cli`
- Android Studio (for Android development builds)

### Environment Variables

Create `.env.local` in the project root:

```
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

Get a Gemini API key at [Google AI Studio](https://aistudio.google.com/).

### Install Dependencies

```bash
npm install
```

> Note: `.npmrc` has `legacy-peer-deps=true` — required for EAS build compatibility.

### Running on Android

First run (builds native modules):
```bash
npx expo run:android
```

Subsequent runs (after first build):
```bash
npx expo start
```

> Required env for Android builds:
> ```bash
> export JAVA_HOME=/snap/android-studio/209/jbr
> ```

## Sync Server

The app syncs with a local Fastify + SQLite server over LAN.

**Default server:** `http://192.168.1.216:3333` (hardcoded in `lib/network.ts`)

### Server API

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/events?since=<ISO>` | Pull events since timestamp |
| `POST` | `/events/sync` | Push unsynced events |

Sync triggers automatically on:
- App foreground (AppState change)
- Every 5 seconds
- Component mount

Sync status is shown in the tab header via `SyncIndicator`.

### Server Request Format

```json
{
  "events": [
    {
      "id": "uuid",
      "created_at": "ISO timestamp",
      "category": "feeding",
      "raw_text": "transcription",
      "data": "{\"type\":\"breast\"}",
      "device_id": "device-uuid"
    }
  ]
}
```

> `data` must be a JSON string (not an object). Field is `created_at`, not `timestamp`.

## Building APK

### Development build (with dev client):
```bash
eas build --profile development --platform android
```

### Preview APK:
```bash
eas build --profile preview --platform android
```

## Database Schema

Table: `events`

| Column | Type | Description |
|---|---|---|
| `id` | TEXT | UUID v4 |
| `timestamp` | TEXT | ISO 8601 |
| `category` | TEXT | Event category |
| `raw_text` | TEXT | Original voice transcription |
| `data` | TEXT | JSON blob with category-specific fields |
| `synced_at` | TEXT | ISO 8601, null if not synced |
| `device_id` | TEXT | Source device identifier |
| `updated_at` | TEXT | Last modification timestamp |
| `updated_raw_text` | TEXT | Transcription after edit |

## Known Limitations / TODO

- Server URL is hardcoded — settings screen for editable URL not yet implemented
- Delete events are not propagated to the server (only push new/updated)
- iOS: requires dev build + Apple account; free account requires reinstall every 7 days (AltStore)
- `zustand` is installed but unused — can be removed
- `AbortSignal.timeout` doesn't work in Hermes — `fetchWithTimeout` uses `AbortController` + `setTimeout`

## Branches

| Branch | Purpose |
|---|---|
| `main` | Primary development |
| `platform/android` | Android-specific configuration |
| `platform/ios` | iOS configuration (bundle ID, NSAppTransportSecurity, EAS profile) |
