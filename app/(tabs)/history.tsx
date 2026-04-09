import { useState, useCallback, useEffect } from 'react';
import { View, Text, FlatList, Alert, StyleSheet, SafeAreaView } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { useFocusEffect, useRouter } from 'expo-router';

import { BabyEvent, getEventsByDate, deleteEvent } from '../../lib/events';
import EventCard from '../../components/EventCard';

function toDateString(date: Date): string {
  return date.toISOString().split('T')[0];
}

export default function HistoryScreen() {
  const today = toDateString(new Date());
  const [selectedDate, setSelectedDate] = useState(today);
  const [events, setEvents] = useState<BabyEvent[]>([]);
  const router = useRouter();

  const loadEvents = useCallback(() => {
    setEvents(getEventsByDate(selectedDate));
  }, [selectedDate]);

  useFocusEffect(loadEvents);
  useEffect(loadEvents, [selectedDate]);

  function handleDayPress(day: DateData) {
    setSelectedDate(day.dateString);
  }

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
      <Calendar
        maxDate={today}
        onDayPress={handleDayPress}
        markedDates={{
          [selectedDate]: { selected: true, selectedColor: '#4A90E2' },
        }}
        theme={{
          todayTextColor: '#4A90E2',
          arrowColor: '#4A90E2',
        }}
      />
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <EventCard event={item} onEdit={handleEdit} onDelete={handleDelete} />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Brak zdarzeń</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  list: { padding: 12 },
  empty: { textAlign: 'center', color: '#aaa', marginTop: 24, fontSize: 15 },
});
