import { useState } from 'react';
import { Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DateData } from 'react-native-calendars';

import { toDateString, formatDate } from '../../lib/dateUtils';
import { useHistoryEvents } from '../../hooks/useHistoryEvents';
import EventCard from '../../components/EventCard';
import CalendarModal from '../../components/CalendarModal';

export default function HistoryScreen() {
    const today = toDateString(new Date());
    const [selectedDate, setSelectedDate] = useState(today);
    const [calendarVisible, setCalendarVisible] = useState(false);
    const { events, handleEdit, handleDelete } = useHistoryEvents(selectedDate);

    function handleDayPress(day: DateData) {
        setSelectedDate(day.dateString);
        setCalendarVisible(false);
    }

    return (
        <SafeAreaView style={styles.container}>
            <TouchableOpacity style={styles.dateButton} onPress={() => setCalendarVisible(true)}>
                <Text style={styles.dateButtonText}>📅 {formatDate(selectedDate)}</Text>
                <Text style={styles.dateButtonChevron}>▼</Text>
            </TouchableOpacity>

            <FlatList
                data={events}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => (
                    <EventCard event={item} onEdit={handleEdit} onDelete={handleDelete} />
                )}
                ListEmptyComponent={<Text style={styles.empty}>Brak zdarzeń</Text>}
            />

            <CalendarModal
                visible={calendarVisible}
                selectedDate={selectedDate}
                maxDate={today}
                onDayPress={handleDayPress}
                onClose={() => setCalendarVisible(false)}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    dateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        margin: 12,
        padding: 14,
        backgroundColor: '#fff',
        borderRadius: 10,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
    },
    dateButtonText: { fontSize: 16, color: '#333' },
    dateButtonChevron: { fontSize: 12, color: '#aaa' },
    list: { padding: 12 },
    empty: { textAlign: 'center', color: '#aaa', marginTop: 24, fontSize: 15 },
});
