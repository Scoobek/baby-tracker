import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';

import { getEventsToday } from '../lib/events';
import { DailySummary, EMPTY_SUMMARY, computeSummary } from '../lib/dailySummary';

export function useDailySummary(): DailySummary {
  const [summary, setSummary] = useState<DailySummary>(EMPTY_SUMMARY);

  useFocusEffect(useCallback(() => {
    setSummary(computeSummary(getEventsToday()));
  }, []));

  return summary;
}
