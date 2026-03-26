import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BabyEvent, EventCategory } from '../lib/events';

const CATEGORY_LABEL: Record<EventCategory, string> = {
  feeding: '🍼 Karmienie',
  pumping: '🥛 Odciąganie',
  sleep: '😴 Sen',
  diaper: '👶 Pielucha',
  vitamin_d3: '☀️ Witamina D3',
};

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
}

const BREAST_SIDE: Record<string, string> = {
  left: 'pierś lewa',
  right: 'pierś prawa',
  both: 'obie piersi',
};

function formatDetails(event: BabyEvent): string {
  const d = event.data;
  switch (event.category) {
    case 'feeding': {
      const feedingType = d.breast_side
        ? BREAST_SIDE[String(d.breast_side)] ?? String(d.breast_side)
        : d.type === 'formula'
          ? 'butelka z mlekiem modyfikowanym'
          : 'butelka z mlekiem matki';
      return [
        d.amount_ml ? `${d.amount_ml} ml` : null,
        feedingType,
      ].filter(Boolean).join(' · ');
    }
    case 'pumping':
      return [
        d.amount_ml ? `${d.amount_ml} ml` : null,
        d.breast_side ? BREAST_SIDE[String(d.breast_side)] ?? String(d.breast_side) : null,
      ].filter(Boolean).join(' · ');
    case 'sleep':
      return d.action === 'start' ? 'zasnął' : 'obudził się';
    case 'diaper':
      return d.type === 'pee' ? 'siusiu' : d.type === 'poop' ? 'kupka' : 'siusiu + kupka';
    case 'vitamin_d3':
      return 'dawka podana';
  }
}

interface Props {
  event: BabyEvent;
  onDelete?: (id: string) => void;
  onEdit?: (id: string) => void;
}

export default function EventCard({ event, onDelete, onEdit }: Props) {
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
      <View style={styles.actions}>
        {onEdit && (
          <TouchableOpacity onPress={() => onEdit(event.id)} style={styles.actionBtn}>
            <Text style={styles.editText}>✎</Text>
          </TouchableOpacity>
        )}
        {onDelete && (
          <TouchableOpacity onPress={() => onDelete(event.id)} style={styles.actionBtn}>
            <Text style={styles.deleteText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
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
  actions: {
    flexDirection: 'column',
    gap: 6,
    alignItems: 'center',
  },
  actionBtn: {
    padding: 6,
  },
  editText: {
    color: '#aaa',
    fontSize: 18,
  },
  deleteText: {
    color: '#ccc',
    fontSize: 16,
  },
});
