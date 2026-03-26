import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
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
  const [recording, setRecording] = useState<Audio.Recording | null>(null);

  const start = useCallback(async () => {
    const { granted } = await Audio.requestPermissionsAsync();
    if (!granted) {
      onError('Aplikacja potrzebuje dostępu do mikrofonu.');
      return;
    }

    if (recording) {
      try { await recording.stopAndUnloadAsync(); } catch {}
      setRecording(null);
    }

    await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
    const { recording: newRecording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY
    );
    setRecording(newRecording);
    setState('recording');
  }, [recording, onError]);

  const stop = useCallback(async () => {
    if (!recording) return;
    setState('processing');

    try {
      await recording.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });

      const uri = recording.getURI();
      if (!uri) throw new Error('Brak URI nagrania');

      const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
      const parsed = await parseVoiceNote(base64, 'audio/m4a');
      insertEvent(parsed.category, parsed.data, parsed.raw_text);
      onSuccess();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Nieznany błąd');
    } finally {
      setRecording(null);
      setState('idle');
    }
  }, [recording, onSuccess, onError]);

  return {
    recordingState: state,
    isRecording: state === 'recording',
    isProcessing: state === 'processing',
    start,
    stop,
  };
}
