import { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, SafeAreaView,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import { BabyEvent, getEventsToday, deleteEvent } from '../../lib/events';
import EventCard from '../../components/EventCard';
import Toast from '../../components/Toast';
import { useRecording } from '../../hooks/useRecording';
import { useToast } from '../../hooks/useToast';

export default function HomeScreen() {
  const [events, setEvents] = useState<BabyEvent[]>([]);
  const toast = useToast();
  const router = useRouter();

  const loadEvents = useCallback(() => setEvents(getEventsToday()), []);

  useFocusEffect(loadEvents);

  const { isRecording, isProcessing, start, stop } = useRecording({
    onSuccess: loadEvents,
    onError: toast.show,
  });

  function handleEdit(id: string) {
    router.push(`/edit-event?id=${id}`);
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

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>
        {new Date().toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })}
      </Text>

      <FlatList
        data={events}
        keyExtractor={e => e.id}
        renderItem={({ item }) => <EventCard event={item} onEdit={handleEdit} onDelete={handleDelete} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>Brak zdarzeń dziś{'\n'}Przytrzymaj mikrofon aby dodać</Text>
        }
      />

      <Toast message={toast.message} />

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.recordButton, isRecording && styles.recordButtonActive]}
          onPressIn={start}
          onPressOut={stop}
          disabled={isProcessing}
          activeOpacity={0.8}
        >
          {isProcessing
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.recordIcon}>🎙</Text>
          }
        </TouchableOpacity>
        {isRecording && <Text style={styles.recordingLabel}>Nagrywanie... puść aby zatrzymać</Text>}
        {isProcessing && <Text style={styles.recordingLabel}>Przetwarzanie...</Text>}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
    padding: 16,
    paddingBottom: 8,
    textTransform: 'capitalize',
  },
  list: { padding: 16, paddingTop: 8 },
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
  recordButtonActive: { backgroundColor: '#E24A4A' },
  recordIcon: { fontSize: 30 },
  recordingLabel: { fontSize: 12, color: '#888' },
});
