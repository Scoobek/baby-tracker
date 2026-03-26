import { useState, useCallback, useRef } from 'react';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';

import { parseVoiceNote } from '../lib/gemini';
import { insertEvent } from '../lib/events';

type RecordingState = 'idle' | 'recording' | 'processing';

interface UseRecordingOptions {
  onSuccess: () => void;
  onError: (msg: string) => void;
}

export function useRecording({ onSuccess, onError }: UseRecordingOptions) {
  const [state, setState] = useState<RecordingState>('idle');
  const recordingRef = useRef<Audio.Recording | null>(null);

  const start = useCallback(async () => {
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
    setState('recording');
  }, [onError]);

  const stop = useCallback(async () => {
    const current = recordingRef.current;
    if (!current) return;
    setState('processing');

    try {
      await current.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });

      const uri = current.getURI();
      if (!uri) throw new Error('Brak URI nagrania');

      const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
      const parsed = await parseVoiceNote(base64, 'audio/m4a');
      insertEvent(parsed.category, parsed.data, parsed.raw_text);
      onSuccess();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Nieznany błąd');
    } finally {
      recordingRef.current = null;
      setState('idle');
    }
  }, [onSuccess, onError]);

  return {
    recordingState: state,
    isRecording: state === 'recording',
    isProcessing: state === 'processing',
    start,
    stop,
  };
}
