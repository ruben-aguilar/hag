import { useEffect, useState } from 'react';

import { fetchOnboardingState } from '~/services/api';
import { trackError } from '~/services/errorTracking';
import type { OnboardingState } from '~/types';

export function useOnboarding(userId: string) {
  const [data, setData] = useState<OnboardingState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const load = () => {
    setIsLoading(true);
    setError(null);
    fetchOnboardingState(userId)
      .then(setData)
      .catch((err) => {
        trackError(err, { hook: 'useOnboarding', userId });
        setError(err);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(load, [userId]);

  return { data, isLoading, error, refetch: load };
}
