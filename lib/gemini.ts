import { EventCategory, BabyEvent } from './events';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY!;
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 5000;

// --- Types ---

export interface ParsedEvent {
  category: EventCategory;
  data: Record<string, unknown>;
  raw_text: string;
}

export interface WakePrediction {
  predicted_wake: string;
  confidence: 'low' | 'medium' | 'high';
  reason: string;
}

// --- Helpers ---

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithRetry(body: object): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const response = await fetch(`${BASE_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (response.status === 429) {
      lastError = new Error(`Gemini API error: 429`);
      await sleep(RETRY_DELAY_MS * (attempt + 1));
      continue;
    }

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    return response;
  }

  throw lastError ?? new Error('Gemini API error: max retries exceeded');
}

// --- Audio parsing ---

export async function parseVoiceNote(audioBase64: string, mimeType: string): Promise<ParsedEvent> {
  const response = await fetchWithRetry({
    system_instruction: {
      parts: [{
        text: `Jesteś asystentem do śledzenia opieki nad niemowlęciem.
Analizujesz nagrania głosowe i zwracasz dane w JSON.
Możliwe kategorie i ich pola:
- feeding: { type: "breast" | "formula", amount_ml?: number, breast_side?: "left" | "right" | "both" }
  type="breast" + breast_side = karmienie piersią bezpośrednio (np. "pierś lewa", "prawa pierś")
  type="breast" bez breast_side = karmienie butelką z odciągniętym mlekiem matki (np. "butelka mleko matki", "butelka z mlekiem")
  type="formula" = karmienie butelką z mlekiem modyfikowanym (np. "mieszanka", "mleko modyfikowane", "formuła")
- pumping: { amount_ml: number, breast_side?: "left" | "right" | "both" }
- sleep: { action: "start" | "end" }
  Przykłady action="start": "zasnął", "śpi", "zasypia", "położyłam spać", "idzie spać"
  Przykłady action="end": "wstał", "obudził się", "nie śpi", "wstała", "obudziła się", "wstaje", "zbudził się"
- diaper: { type: "pee" | "poop" | "both" }
- vitamin_d3: {}
  Przykłady: "witamina D3", "witamina D", "krople witaminowe", "dawka witaminy"
Odpowiadasz TYLKO czystym JSON: { "category": "...", "raw_text": "transkrypcja", "data": { ... } }`,
      }],
    },
    contents: [{
      parts: [
        { text: 'Przeanalizuj nagranie.' },
        { inline_data: { mime_type: mimeType, data: audioBase64 } },
      ],
    }],
    generationConfig: { response_mime_type: 'application/json' },
  });

  const json = await response.json();
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) throw new Error('Brak odpowiedzi od Gemini');

  return JSON.parse(text) as ParsedEvent;
}

// --- Wake prediction ---

export async function predictWakeTime(history: BabyEvent[]): Promise<WakePrediction> {
  const sleepEvents = history
    .filter(e => e.category === 'sleep')
    .map(e => ({ timestamp: e.timestamp, ...e.data }));

  const response = await fetchWithRetry({
    system_instruction: {
      parts: [{
        text: `Jesteś ekspertem od snu niemowląt. Analizujesz historię snu i przewidujesz godzinę przebudzenia.
Odpowiadasz TYLKO czystym JSON: { "predicted_wake": "HH:MM", "confidence": "low"|"medium"|"high", "reason": "uzasadnienie po polsku" }`,
      }],
    },
    contents: [{
      parts: [{
        text: `Historia snu z ostatnich 48h:\n${JSON.stringify(sleepEvents, null, 2)}`,
      }],
    }],
    generationConfig: { response_mime_type: 'application/json' },
  });

  const json = await response.json();
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) throw new Error('Brak odpowiedzi od Gemini');

  return JSON.parse(text) as WakePrediction;
}
