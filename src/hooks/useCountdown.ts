import { differenceInSeconds } from 'date-fns';
import { useMemo, useState } from 'react';
import { useInterval } from './useInterval';

export function useCountdown(targetIso: string) {
  const [now, setNow] = useState(() => Date.now());
  useInterval(() => setNow(Date.now()), 1000);

  return useMemo(() => {
    const seconds = Math.max(0, differenceInSeconds(new Date(targetIso), new Date(now)));
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    const isExpired = seconds === 0;
    const isUrgent = seconds > 0 && seconds < 60 * 60;
    return {
      seconds,
      isExpired,
      isUrgent,
      hhmmss: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
    };
  }, [now, targetIso]);
}

