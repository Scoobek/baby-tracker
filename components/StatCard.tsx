import { View, Text, StyleSheet } from 'react-native';

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  sub?: string;
}

export default function StatCard({ icon, label, value, sub }: StatCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '45%',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  icon: { fontSize: 32, marginBottom: 8 },
  label: { fontSize: 13, color: '#888', marginBottom: 4 },
  value: { fontSize: 28, fontWeight: '700', color: '#222' },
  sub: { fontSize: 12, color: '#aaa', marginTop: 4 },
});
