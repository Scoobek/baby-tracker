import { EventCategory, BabyEvent } from './events';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY!;
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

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

// --- Audio parsing ---

export async function parseVoiceNote(audioBase64: string, mimeType: string): Promise<ParsedEvent> {
  const prompt = `Jesteś asystentem do śledzenia opieki nad niemowlęciem.
Przeanalizuj poniższe nagranie głosowe i zwróć JSON z informacjami o zdarzeniu.

Możliwe kategorie i ich pola:
- feeding: { type: "breast" | "formula", amount_ml?: number, breast_side?: "left" | "right" | "both" }
- pumping: { amount_ml: number, breast_side?: "left" | "right" | "both" }
- sleep: { action: "start" | "end" }
- diaper: { type: "pee" | "poop" | "both" }

Odpowiedz TYLKO czystym JSON bez markdown, w formacie:
{
  "category": "...",
  "raw_text": "transkrypcja nagrania",
  "data": { ... }
}`;

  const response = await fetch(`${BASE_URL}?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: mimeType, data: audioBase64 } },
        ],
      }],
      generationConfig: { response_mime_type: 'application/json' },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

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

  const prompt = `Jesteś ekspertem od snu niemowląt.
Na podstawie poniższej historii snu z ostatnich 48h przewidź godzinę przebudzenia.

Historia zdarzeń snu (JSON):
${JSON.stringify(sleepEvents, null, 2)}

Odpowiedz TYLKO czystym JSON bez markdown:
{
  "predicted_wake": "HH:MM",
  "confidence": "low" | "medium" | "high",
  "reason": "krótkie uzasadnienie po polsku"
}`;

  const response = await fetch(`${BASE_URL}?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { response_mime_type: 'application/json' },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const json = await response.json();
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) throw new Error('Brak odpowiedzi od Gemini');

  return JSON.parse(text) as WakePrediction;
}
