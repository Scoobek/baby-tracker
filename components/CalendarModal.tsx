import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';

type Props = {
    visible: boolean;
    selectedDate: string;
    maxDate: string;
    onDayPress: (day: DateData) => void;
    onClose: () => void;
};

export default function CalendarModal({ visible, selectedDate, maxDate, onDayPress, onClose }: Props) {
    return (
        <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
            <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
            <View style={styles.sheet}>
                <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                    <Text style={styles.closeButtonText}>Zamknij</Text>
                </TouchableOpacity>
                <Calendar
                    maxDate={maxDate}
                    current={selectedDate}
                    onDayPress={onDayPress}
                    markedDates={{
                        [selectedDate]: { selected: true, selectedColor: '#4A90E2' },
                    }}
                    theme={{
                        todayTextColor: '#4A90E2',
                        arrowColor: '#4A90E2',
                    }}
                />
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
    sheet: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        paddingBottom: 24,
    },
    closeButton: { alignItems: 'flex-end', padding: 16 },
    closeButtonText: { fontSize: 16, color: '#4A90E2' },
});
