import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, SafeAreaView, ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { getEventById, updateEvent, BabyEvent } from '../lib/events';
import EventCard from '../components/EventCard';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';
import { useRecording } from '../hooks/useRecording';

export default function EditEventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();

  const original = getEventById(id);
  const [pending, setPending] = useState<BabyEvent | null>(null);

  const { isRecording, isProcessing, start, stop } = useRecording({
    onError: toast.show,
    onParsed: useCallback((event: BabyEvent) => setPending(event), []),
  });

  if (!original) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.error}>Nie znaleziono zdarzenia.</Text>
      </SafeAreaView>
    );
  }

  function handleAccept() {
    if (!pending) return;
    updateEvent(id, pending.category, pending.data, pending.raw_text ?? undefined);
    router.back();
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Wróć</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Edytuj zdarzenie</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionLabel}>Aktualne</Text>
        <EventCard event={original} />

        {pending && (
          <>
            <Text style={styles.sectionLabel}>Nowe</Text>
            <EventCard event={pending} />
          </>
        )}

        <Toast message={toast.message} />

        <View style={styles.micRow}>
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
          <Text style={styles.micHint}>
            {isRecording
              ? 'Nagrywanie... puść aby zatrzymać'
              : isProcessing
                ? 'Przetwarzanie...'
                : 'Przytrzymaj aby nagrać nową notatkę'}
          </Text>
        </View>
      </ScrollView>

      {pending && (
        <View style={styles.footer}>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
            <Text style={styles.cancelText}>Anuluj</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.acceptBtn} onPress={handleAccept}>
            <Text style={styles.acceptText}>Akceptuj</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
    gap: 12,
  },
  backBtn: { padding: 4 },
  backText: { fontSize: 15, color: '#4A90E2' },
  title: { fontSize: 18, fontWeight: '700', color: '#222' },
  content: { padding: 16, gap: 4, paddingBottom: 32 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#aaa',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 12,
    marginBottom: 4,
  },
  micRow: {
    alignItems: 'center',
    marginTop: 28,
    gap: 10,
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
  micHint: { fontSize: 12, color: '#888' },
  footer: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  cancelText: { fontSize: 15, color: '#888' },
  acceptBtn: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#4A90E2',
    alignItems: 'center',
  },
  acceptText: { fontSize: 15, color: '#fff', fontWeight: '600' },
  error: { padding: 32, textAlign: 'center', color: '#aaa' },
});
