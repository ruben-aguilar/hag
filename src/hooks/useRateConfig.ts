import { useEffect, useState } from 'react';

import { fetchRateConfig } from '~/services/api';
import { trackError } from '~/services/errorTracking';
import type { RateConfig } from '~/types';

export function useRateConfig() {
  const [data, setData] = useState<RateConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const load = () => {
    setIsLoading(true);
    setError(null);
    fetchRateConfig()
      .then(setData)
      .catch((err) => {
        trackError(err, { hook: 'useRateConfig' });
        setError(err);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(load, []);

  return { data, isLoading, error, refetch: load };
}
