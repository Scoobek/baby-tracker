import { Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import StatCard from '../../components/StatCard';
import { useDailySummary } from '../../hooks/useDailySummary';
import { formatSleep } from '../../lib/dailySummary';
import { formatDayHeader } from '../../lib/dateUtils';

export default function StatsScreen() {
  const s = useDailySummary();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>
        {formatDayHeader(new Date())}
      </Text>
      <ScrollView contentContainerStyle={styles.grid}>
        <StatCard
          icon="🍼"
          label="Karmienia"
          value={String(s.feedingCount)}
          sub={s.feedingTotalMl > 0 ? `${s.feedingTotalMl} ml łącznie` : undefined}
        />
        <StatCard
          icon="🥛"
          label="Odciąganie"
          value={s.pumpingTotalMl > 0 ? `${s.pumpingTotalMl} ml` : '—'}
          sub={s.pumpingTotalMl > 0
            ? `L: ${Math.round(s.pumpingLeftMl)} ml · P: ${Math.round(s.pumpingRightMl)} ml`
            : undefined}
        />
        <StatCard
          icon="😴"
          label="Sen"
          value={formatSleep(s.sleepMinutes)}
        />
        <StatCard
          icon="👶"
          label="Pieluchy"
          value={String(s.diaperPee + s.diaperPoop)}
          sub={`💧${s.diaperPee} 💩${s.diaperPoop}`}
        />
        <StatCard
          icon="☀️"
          label="Witamina D3"
          value={`${Math.min(s.vitaminD3Count, 1)}/1`}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
    padding: 16,
    paddingBottom: 8,
    textTransform: 'capitalize',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    gap: 12,
    justifyContent: 'center',
  },
});
