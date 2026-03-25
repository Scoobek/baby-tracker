# 🤝 Handoff — BabyTracker project

Hej Claude. Użytkownik przychodzi z rozmowy prowadzonej w claude.ai.
Poniżej masz pełny kontekst projektu. Przeczytaj wszystko zanim odpiszesz.

---

## Kim jest użytkownik

- Senior Frontend Developer, 8 lat doświadczenia
- Stack: JavaScript, TypeScript, React (codzienność)
- Pracuje na **Ubuntu**
- Zarządza Node.js przez **NVM**
- Urządzenie testowe: **fizyczny telefon Android**
- Żona ma Android + iPhone

---

## Co budujemy

**BabyTracker** — prywatna aplikacja mobilna (tylko dla autora i żony) do śledzenia opieki nad niemowlęciem.

### Główna funkcja: sterowanie głosowe
Użytkownik nagrywa krótką notatkę głosową (np. *"mały zjadł 90ml mleka modyfikowanego"*), a aplikacja:
1. Wysyła audio do **Gemini 1.5 Flash API**
2. Gemini zwraca strukturalny JSON z kategorią i danymi
3. Dane trafiają do lokalnej bazy **SQLite**
4. UI aktualizuje się automatycznie

### Kategorie zdarzeń

| Kategoria | Dane |
|---|---|
| `feeding` | typ (breast/formula), amount_ml, breast_side |
| `pumping` | amount_ml, breast_side |
| `sleep` | action (start/end) |
| `diaper` | type (pee/poop/both) |

Timestamp tworzony automatycznie (ISO 8601).

### Dodatkowa funkcja: predykcja przebudzenia
Po zarejestrowaniu `sleep_start` → Gemini analizuje historię 48h i przewiduje godzinę przebudzenia.
Prompt zwraca: `{ predicted_wake: 'HH:MM', confidence: 'low|medium|high', reason: '...' }`

---

## Stack technologiczny (już ustalony — nie zmieniamy)

| Warstwa | Technologia |
|---|---|
| Framework | **Expo** (Managed Workflow) |
| Język | **TypeScript** |
| Nawigacja | **Expo Router** (file-based) |
| Baza danych | **expo-sqlite** |
| Audio | **expo-av** |
| LLM | **Gemini 1.5 Flash API** |
| State | **Zustand** |
| UI | React Native Paper lub NativeWind (TBD) |
| Build | **EAS Build** — profil `preview` → `.APK` |
| Dystrybucja | **sideloading APK** na Android (0 kosztów) |

---

## Schemat bazy danych

```sql
CREATE TABLE events (
  id          TEXT PRIMARY KEY,   -- UUID (nie autoincrement!)
  timestamp   TEXT NOT NULL,      -- ISO 8601
  category    TEXT NOT NULL,      -- feeding | pumping | sleep | diaper
  raw_text    TEXT,               -- oryginalna transkrypcja z LLM
  data        TEXT NOT NULL,      -- JSON z detalami
  synced_at   TEXT,               -- NULL = lokalny
  device_id   TEXT NOT NULL       -- identyfikator urządzenia
);
```

> UUID zamiast autoincrement — celowa decyzja pod przyszłą synchronizację.

---

## Struktura projektu

```
BabyTracker/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx        ← Home + nagrywanie + timeline dziś
│   │   ├── history.tsx      ← Archiwalne timeline
│   │   └── stats.tsx        ← Statystyki / wykresy
│   └── _layout.tsx          ← Tab bar
├── components/
│   ├── EventCard.tsx
│   └── PredictionWidget.tsx
├── lib/
│   ├── db.ts                ← SQLite init + CRUD
│   └── gemini.ts            ← Gemini API (audio + predykcja)
├── app.json
├── eas.json
├── package.json
└── tsconfig.json
```

---

## Gdzie jesteśmy teraz

Użytkownik **jeszcze nie zaczął pisać kodu**. Omówiliśmy całą architekturę i jesteśmy na etapie setupu środowiska.

### Co użytkownik ma zrobić (lub już robi):

```bash
# 1. Node przez NVM
nvm install 22 && nvm use 22 && nvm alias default 22

# 2. Watchman
sudo apt update && sudo apt install watchman

# 3. Stworzenie projektu
npx create-expo-app@latest BabyTracker --template blank-typescript
cd BabyTracker

# 4. Zależności
npx expo install expo-router expo-sqlite expo-av

# 5. package.json — zmień "main"
# "main": "expo-router/entry"

# 6. app.json — dodaj scheme, plugins, permissions mikrofonu
# (szczegóły poniżej)

# 7. Odpal
npx expo start
```

### `app.json` — docelowa konfiguracja:

```json
{
  "expo": {
    "name": "BabyTracker",
    "slug": "babytracker",
    "scheme": "babytracker",
    "version": "1.0.0",
    "platforms": ["android"],
    "android": {
      "package": "com.twojnazwisko.babytracker"
    },
    "plugins": [
      "expo-router",
      [
        "expo-av",
        {
          "microphonePermission": "Aplikacja potrzebuje mikrofonu do nagrywania notatek głosowych."
        }
      ]
    ]
  }
}
```

---

## Co dalej po setupie (kolejność prac)

1. **`lib/db.ts`** — inicjalizacja SQLite, tabela `events`, funkcje CRUD
2. **`lib/gemini.ts`** — wysyłanie audio do Gemini, parsowanie JSON
3. **`app/(tabs)/index.tsx`** — przycisk nagrywania + timeline
4. **`components/EventCard.tsx`** — karta zdarzenia
5. **`components/PredictionWidget.tsx`** — widget predykcji
6. **`app/(tabs)/history.tsx`** i **`stats.tsx`** — widoki pomocnicze

---

## Ważne decyzje architektoniczne (nie zmieniamy)

- **UUID** jako primary key w SQLite (nie autoincrement) — pod przyszły sync
- **Gemini obsługuje audio natywnie** — nie potrzeba osobnego speech-to-text
- **Managed Workflow** — brak folderów `android/` i `ios/` lokalnie
- **Dystrybucja przez APK sideloading** — zero kosztów, bez App Store
- Sync między urządzeniami **planowany w przyszłości** (Supabase lub PowerSync)
- iOS **planowany w przyszłości** gdy budżet pozwoli (Apple Developer 99$/rok)

---

## Styl komunikacji

- Rozmawiaj po **polsku**
- Użytkownik zna React/TS bardzo dobrze — nie tłumacz podstaw JS/TS
- Możesz zakładać znajomość hooków, async/await, modułów ES
- Nie znasz React Native / Expo — tłumacz różnice wobec web gdy są istotne
- Bądź konkretny, pokazuj kod, nie lej wody

---

*Handoff wygenerowany z rozmowy w claude.ai, 2026-03-25*
