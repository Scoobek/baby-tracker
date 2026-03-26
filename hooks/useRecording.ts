import { useState, useCallback, useRef } from 'react';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';

import { parseVoiceNote } from '../lib/gemini';
import { insertEvent, BabyEvent } from '../lib/events';

type RecordingState = 'idle' | 'recording' | 'processing';

interface UseRecordingOptions {
  onSuccess?: () => void;
  onError: (msg: string) => void;
  /** When provided, skips insertEvent and hands the parsed result to the caller instead. */
  onParsed?: (event: BabyEvent) => void;
}

const MIN_PRESS_MS = 500;

export function useRecording({ onSuccess, onError, onParsed }: UseRecordingOptions) {
  const [state, setState] = useState<RecordingState>('idle');
  const recordingRef = useRef<Audio.Recording | null>(null);
  const startingPromiseRef = useRef<Promise<void> | null>(null);
  const startedAtRef = useRef<number>(0);

  const start = useCallback(async () => {
    if (startingPromiseRef.current) return;

    const promise = (async () => {
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) {
        onError('Aplikacja potrzebuje dostępu do mikrofonu.');
        return;
      }

      if (recordingRef.current) {
        try { await recordingRef.current.stopAndUnloadAsync(); } catch {}
        recordingRef.current = null;
      }

      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      recordingRef.current = newRecording;
      startedAtRef.current = Date.now();
      setState('recording');
    })();

    startingPromiseRef.current = promise;
    try { await promise; } finally { startingPromiseRef.current = null; }
  }, [onError]);

  const stop = useCallback(async () => {
    if (startingPromiseRef.current) await startingPromiseRef.current;

    const current = recordingRef.current;
    if (!current) return;

    if (Date.now() - startedAtRef.current < MIN_PRESS_MS) {
      try { await current.stopAndUnloadAsync(); } catch {}
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });
      recordingRef.current = null;
      setState('idle');
      return;
    }

    setState('processing');

    try {
      await current.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });

      const uri = current.getURI();
      if (!uri) throw new Error('Brak URI nagrania');

      const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
      const parsed = await parseVoiceNote(base64, 'audio/m4a');

      if (onParsed) {
        const previewEvent: BabyEvent = {
          id: '__preview__',
          timestamp: new Date().toISOString(),
          category: parsed.category,
          data: parsed.data,
          raw_text: parsed.raw_text,
          synced_at: null,
          device_id: '',
          updated_at: null,
          updated_raw_text: null,
        };
        onParsed(previewEvent);
      } else {
        insertEvent(parsed.category, parsed.data, parsed.raw_text);
        onSuccess?.();
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Nieznany błąd');
    } finally {
      recordingRef.current = null;
      setState('idle');
    }
  }, [onSuccess, onError, onParsed]);

  return {
    recordingState: state,
    isRecording: state === 'recording',
    isProcessing: state === 'processing',
    start,
    stop,
  };
}
