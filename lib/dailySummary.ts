import { BabyEvent, BreastSide, DiaperType, SleepAction } from './events';

export interface DailySummary {
  feedingCount: number;
  feedingTotalMl: number;
  pumpingTotalMl: number;
  pumpingLeftMl: number;
  pumpingRightMl: number;
  sleepMinutes: number;
  diaperPee: number;
  diaperPoop: number;
  vitaminD3Count: number;
}

export const EMPTY_SUMMARY: DailySummary = {
  feedingCount: 0,
  feedingTotalMl: 0,
  pumpingTotalMl: 0,
  pumpingLeftMl: 0,
  pumpingRightMl: 0,
  sleepMinutes: 0,
  diaperPee: 0,
  diaperPoop: 0,
  vitaminD3Count: 0,
};

export function computeSummary(events: BabyEvent[]): DailySummary {
  const summary: DailySummary = { ...EMPTY_SUMMARY };
  let sleepStart: Date | null = null;

  for (const e of [...events].reverse()) {
    switch (e.category) {
      case 'feeding':
        summary.feedingCount++;
        summary.feedingTotalMl += Number(e.data.amount_ml ?? 0);
        break;

      case 'pumping': {
        const ml = Number(e.data.amount_ml ?? 0);
        summary.pumpingTotalMl += ml;
        if (e.data.breast_side === BreastSide.Left) summary.pumpingLeftMl += ml;
        else if (e.data.breast_side === BreastSide.Right) summary.pumpingRightMl += ml;
        else if (e.data.breast_side === BreastSide.Both) {
          summary.pumpingLeftMl += ml / 2;
          summary.pumpingRightMl += ml / 2;
        }
        break;
      }

      case 'sleep':
        if (e.data.action === SleepAction.Start) {
          sleepStart = new Date(e.timestamp);
        } else if (e.data.action === SleepAction.End && sleepStart) {
          summary.sleepMinutes += Math.round(
            (new Date(e.timestamp).getTime() - sleepStart.getTime()) / 60000
          );
          sleepStart = null;
        }
        break;

      case 'diaper':
        if (e.data.type === DiaperType.Pee) summary.diaperPee++;
        else if (e.data.type === DiaperType.Poop) summary.diaperPoop++;
        else {
          summary.diaperPee++;
          summary.diaperPoop++;
        }
        break;

      case 'vitamin_d3':
        summary.vitaminD3Count++;
        break;
    }
  }

  return summary;
}

export function formatSleep(minutes: number): string {
  if (minutes === 0) return '—';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
