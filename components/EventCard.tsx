import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BabyEvent, EventCategory } from '../lib/events';

const CATEGORY_LABEL: Record<EventCategory, string> = {
  feeding: '🍼 Karmienie',
  pumping: '🥛 Odciąganie',
  sleep: '😴 Sen',
  diaper: '👶 Pielucha',
};

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
}

function formatDetails(event: BabyEvent): string {
  const d = event.data;
  switch (event.category) {
    case 'feeding':
      return [
        d.type === 'breast' ? 'pierś' : 'mieszanka',
        d.amount_ml ? `${d.amount_ml} ml` : null,
        d.breast_side ? String(d.breast_side) : null,
      ].filter(Boolean).join(' · ');
    case 'pumping':
      return [
        d.amount_ml ? `${d.amount_ml} ml` : null,
        d.breast_side ? String(d.breast_side) : null,
      ].filter(Boolean).join(' · ');
    case 'sleep':
      return d.action === 'start' ? 'zasnął' : 'obudził się';
    case 'diaper':
      return d.type === 'pee' ? 'siusiu' : d.type === 'poop' ? 'kupka' : 'siusiu + kupka';
  }
}

interface Props {
  event: BabyEvent;
  onDelete: (id: string) => void;
}

export default function EventCard({ event, onDelete }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.left}>
        <Text style={styles.time}>{formatTime(event.timestamp)}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.category}>{CATEGORY_LABEL[event.category]}</Text>
        <Text style={styles.details}>{formatDetails(event)}</Text>
        {event.raw_text ? <Text style={styles.raw}>{event.raw_text}</Text> : null}
      </View>
      <TouchableOpacity onPress={() => onDelete(event.id)} style={styles.delete}>
        <Text style={styles.deleteText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  left: {
    width: 48,
    marginRight: 12,
  },
  time: {
    fontSize: 13,
    color: '#888',
    fontWeight: '600',
  },
  body: {
    flex: 1,
  },
  category: {
    fontSize: 15,
    fontWeight: '700',
    color: '#222',
  },
  details: {
    fontSize: 13,
    color: '#555',
    marginTop: 2,
  },
  raw: {
    fontSize: 11,
    color: '#aaa',
    marginTop: 4,
    fontStyle: 'italic',
  },
  delete: {
    padding: 6,
  },
  deleteText: {
    color: '#ccc',
    fontSize: 16,
  },
});
