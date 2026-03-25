import { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, SafeAreaView,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';

import { BabyEvent, getEventsToday, deleteEvent } from '../../lib/events';
import { parseVoiceNote } from '../../lib/gemini';
import { insertEvent } from '../../lib/events';
import EventCard from '../../components/EventCard';

type RecordingState = 'idle' | 'recording' | 'processing';

export default function HomeScreen() {
  const [events, setEvents] = useState<BabyEvent[]>([]);
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [recording, setRecording] = useState<Audio.Recording | null>(null);

  const loadEvents = useCallback(() => {
    setEvents(getEventsToday());
  }, []);

  useFocusEffect(loadEvents);

  async function startRecording() {
    const { granted } = await Audio.requestPermissionsAsync();
    if (!granted) {
      Alert.alert('Brak uprawnień', 'Aplikacja potrzebuje dostępu do mikrofonu.');
      return;
    }

    await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
    const { recording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY
    );
    setRecording(recording);
    setRecordingState('recording');
  }

  async function stopAndProcess() {
    if (!recording) return;
    setRecordingState('processing');

    try {
      await recording.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });

      const uri = recording.getURI();
      if (!uri) throw new Error('Brak URI nagrania');

      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const parsed = await parseVoiceNote(base64, 'audio/m4a');
      insertEvent(parsed.category, parsed.data, parsed.raw_text);
      loadEvents();
    } catch (err) {
      Alert.alert('Błąd', err instanceof Error ? err.message : 'Nieznany błąd');
    } finally {
      setRecording(null);
      setRecordingState('idle');
    }
  }

  function handleDelete(id: string) {
    Alert.alert('Usuń zdarzenie', 'Na pewno?', [
      { text: 'Anuluj', style: 'cancel' },
      {
        text: 'Usuń', style: 'destructive', onPress: () => {
          deleteEvent(id);
          loadEvents();
        },
      },
    ]);
  }

  const isRecording = recordingState === 'recording';
  const isProcessing = recordingState === 'processing';

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>
        {new Date().toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })}
      </Text>

      <FlatList
        data={events}
        keyExtractor={e => e.id}
        renderItem={({ item }) => <EventCard event={item} onDelete={handleDelete} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>Brak zdarzeń dziś{'\n'}Naciśnij mikrofon aby dodać</Text>
        }
      />

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.recordButton, isRecording && styles.recordButtonActive]}
          onPress={isRecording ? stopAndProcess : startRecording}
          disabled={isProcessing}
        >
          {isProcessing
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.recordIcon}>{isRecording ? '⏹' : '🎙'}</Text>
          }
        </TouchableOpacity>
        {isRecording && <Text style={styles.recordingLabel}>Nagrywanie... naciśnij aby zatrzymać</Text>}
        {isProcessing && <Text style={styles.recordingLabel}>Przetwarzanie...</Text>}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
    padding: 16,
    paddingBottom: 8,
    textTransform: 'capitalize',
  },
  list: {
    padding: 16,
    paddingTop: 8,
  },
  empty: {
    textAlign: 'center',
    color: '#aaa',
    marginTop: 60,
    fontSize: 15,
    lineHeight: 24,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingBottom: 32,
    gap: 8,
  },
  recordButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  recordButtonActive: {
    backgroundColor: '#E24A4A',
  },
  recordIcon: {
    fontSize: 30,
  },
  recordingLabel: {
    fontSize: 12,
    color: '#888',
  },
});
