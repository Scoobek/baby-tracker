import { View, Text, StyleSheet } from 'react-native';

interface ToastProps {
  message: string | null;
}

export default function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 120,
    left: 16,
    right: 16,
    backgroundColor: '#333',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  text: {
    color: '#fff',
    fontSize: 13,
  },
});
