import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { deleteEvent } from '../lib/events';

export function useEventActions(onDeleted: () => void) {
    const router = useRouter();

    function handleEdit(id: string) {
        router.push(`/edit-event?id=${id}`);
    }

    function handleDelete(id: string) {
        Alert.alert('Usuń zdarzenie', 'Na pewno?', [
            { text: 'Anuluj', style: 'cancel' },
            {
                text: 'Usuń', style: 'destructive', onPress: () => {
                    deleteEvent(id);
                    onDeleted();
                },
            },
        ]);
    }

    return { handleEdit, handleDelete };
}
