import { useEffect, useRef, useState } from 'react';

import { fetchJobsEstimate } from '~/services/api';
import { trackError } from '~/services/errorTracking';

const DEBOUNCE_MS = 500;

export function useJobsEstimate(rate: number) {
  const [estimate, setEstimate] = useState<number | null>(null);
  const cache = useRef<Map<number, number>>(new Map());

  useEffect(() => {
    if (cache.current.has(rate)) {
      setEstimate(cache.current.get(rate)!);
      return;
    }

    const timeout = setTimeout(() => {
      fetchJobsEstimate(rate)
        .then((result) => {
          cache.current.set(rate, result.estimatedJobsPerWeek);
          setEstimate(result.estimatedJobsPerWeek);
        })
        .catch((err) => {
          // Silent fail — keep showing last known estimate
          trackError(err, { hook: 'useJobsEstimate', rate });
        });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timeout);
  }, [rate]);

  return estimate;
}
