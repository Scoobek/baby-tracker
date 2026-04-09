import { useState, useCallback, useEffect } from 'react';
import { useFocusEffect } from 'expo-router';
import { BabyEvent, getEventsByDate } from '../lib/events';
import { useEventActions } from './useEventActions';

export function useHistoryEvents(selectedDate: string) {
    const [events, setEvents] = useState<BabyEvent[]>([]);

    const loadEvents = useCallback(() => {
        setEvents(getEventsByDate(selectedDate));
    }, [selectedDate]);

    useFocusEffect(loadEvents);
    useEffect(loadEvents, [selectedDate]);

    const { handleEdit, handleDelete } = useEventActions(loadEvents);

    return { events, handleEdit, handleDelete };
}
