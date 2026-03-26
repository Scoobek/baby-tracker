import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { getEventsToday, BabyEvent } from '../../lib/events';

interface DailySummary {
  feedingCount: number;
  feedingTotalMl: number;
  pumpingTotalMl: number;
  sleepMinutes: number;
  diaperPee: number;
  diaperPoop: number;
}

function computeSummary(events: BabyEvent[]): DailySummary {
  const summary: DailySummary = {
    feedingCount: 0,
    feedingTotalMl: 0,
    pumpingTotalMl: 0,
    sleepMinutes: 0,
    diaperPee: 0,
    diaperPoop: 0,
  };

  let sleepStart: Date | null = null;

  for (const e of [...events].reverse()) {
    if (e.category === 'feeding') {
      summary.feedingCount++;
      summary.feedingTotalMl += Number(e.data.amount_ml ?? 0);
    } else if (e.category === 'pumping') {
      summary.pumpingTotalMl += Number(e.data.amount_ml ?? 0);
    } else if (e.category === 'sleep') {
      if (e.data.action === 'start') {
        sleepStart = new Date(e.timestamp);
      } else if (e.data.action === 'end' && sleepStart) {
        summary.sleepMinutes += Math.round(
          (new Date(e.timestamp).getTime() - sleepStart.getTime()) / 60000
        );
        sleepStart = null;
      }
    } else if (e.category === 'diaper') {
      if (e.data.type === 'pee') summary.diaperPee++;
      else if (e.data.type === 'poop') summary.diaperPoop++;
      else { summary.diaperPee++; summary.diaperPoop++; }
    }
  }

  return summary;
}

function formatSleep(minutes: number): string {
  if (minutes === 0) return '—';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  sub?: string;
}

function StatCard({ icon, label, value, sub }: StatCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardIcon}>{icon}</Text>
      <Text style={styles.cardLabel}>{label}</Text>
      <Text style={styles.cardValue}>{value}</Text>
      {sub ? <Text style={styles.cardSub}>{sub}</Text> : null}
    </View>
  );
}

export default function StatsScreen() {
  const [summary, setSummary] = useState<DailySummary>({
    feedingCount: 0,
    feedingTotalMl: 0,
    pumpingTotalMl: 0,
    sleepMinutes: 0,
    diaperPee: 0,
    diaperPoop: 0,
  });

  useFocusEffect(useCallback(() => {
    setSummary(computeSummary(getEventsToday()));
  }, []));

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>
        {new Date().toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })}
      </Text>
      <ScrollView contentContainerStyle={styles.grid}>
        <StatCard
          icon="🍼"
          label="Karmienia"
          value={String(summary.feedingCount)}
          sub={summary.feedingTotalMl > 0 ? `${summary.feedingTotalMl} ml łącznie` : undefined}
        />
        <StatCard
          icon="🥛"
          label="Odciąganie"
          value={summary.pumpingTotalMl > 0 ? `${summary.pumpingTotalMl} ml` : '—'}
        />
        <StatCard
          icon="😴"
          label="Sen"
          value={formatSleep(summary.sleepMinutes)}
        />
        <StatCard
          icon="👶"
          label="Pieluchy"
          value={String(summary.diaperPee + summary.diaperPoop)}
          sub={`💧${summary.diaperPee} 💩${summary.diaperPoop}`}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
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
  cardIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  cardLabel: {
    fontSize: 13,
    color: '#888',
    marginBottom: 4,
  },
  cardValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#222',
  },
  cardSub: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 4,
  },
});
