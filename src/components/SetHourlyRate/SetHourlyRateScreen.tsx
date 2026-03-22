import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View, ScrollView } from 'react-native';

import { ContinueButton } from './ContinueButton';
import { HourlyRateInfo } from './HourlyRateInfo';
import { JobsEstimationInfo } from './JobsEstimationInfo';
import { NewClientsRate } from './NewClientsRate';
import { HourlyRateStepper } from './HourlyRateStepper';
import { useDevToolsRefetch } from '~/devtools/DevToolsContext';
import { useJobsEstimate } from '~/hooks/useJobsEstimate';
import { useRateConfig } from '~/hooks/useRateConfig';
import { trackEvent } from '~/services/analytics';
import { submitRate } from '~/services/api';
import { getErrorMessage } from '~/services/errors';
import { trackError } from '~/services/errorTracking';
import { FullScreenMessage } from '~/components/FullScreenMessage';

type SetHourlyRateScreenProps = {
  onStepComplete: () => void;
};

export function SetHourlyRateScreen({ onStepComplete }: SetHourlyRateScreenProps) {
  const { data: config, isLoading, error, refetch } = useRateConfig();
  useDevToolsRefetch('rateConfig', refetch);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !config) {
    return (
      <FullScreenMessage
        message={getErrorMessage(error)}
        onRetry={() => {
          trackEvent('retry_pressed', { source: 'rateConfig' });
          refetch();
        }}
      />
    );
  }

  return <SetHourlyRateContent config={config} onStepComplete={onStepComplete} />;
}

// Separate component so hooks can depend on config being available
function SetHourlyRateContent({
  config,
  onStepComplete,
}: {
  config: NonNullable<ReturnType<typeof useRateConfig>['data']>;
  onStepComplete: () => void;
}) {
  const [hourlyRate, setHourlyRate] = useState(config.defaultRate);
  const [newClientRate, setNewClientRate] = useState(
    config.newClientRate.customRateEnabled ? config.newClientRate.defaultRate : 0
  );
  const [newClientEnabled, setNewClientEnabled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const estimatedJobs = useJobsEstimate(hourlyRate);

  useEffect(() => {
    trackEvent('screen_viewed', { screen: 'set_hourly_rate' });
  }, []);

  const handleRateChange = (newRate: number) => {
    trackEvent('rate_changed', { rate: newRate, previousRate: hourlyRate });
    setHourlyRate(newRate);
  };

  const handleNewClientToggle = (enabled: boolean) => {
    trackEvent('new_client_rate_toggled', { enabled });
    setNewClientEnabled(enabled);
  };

  const handleNewClientRateChange = (rate: number) => {
    trackEvent('new_client_rate_changed', { rate });
    setNewClientRate(rate);
  };

  const handleContinue = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    const payload = {
      hourlyRate,
      newClientRate: config.newClientRate.customRateEnabled ? newClientRate : null,
      newClientEnabled,
    };

    trackEvent('submit_started', payload);

    try {
      await submitRate(payload);
      trackEvent('submit_succeeded', { hourlyRate });
      onStepComplete();
    } catch (err) {
      trackEvent('submit_failed', { hourlyRate });
      trackError(err, { action: 'submitRate', hourlyRate });
      setSubmitError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View className="flex-1">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="gap-24 pt-24">
          <HourlyRateInfo />

          <HourlyRateStepper
            value={hourlyRate}
            recommendedRate={config.recommendedRate}
            minRate={config.minRate}
            maxRate={config.maxRate}
            step={config.rateStep}
            onChange={handleRateChange}
          />

          <View className="gap-12">
            <JobsEstimationInfo estimatedJobs={estimatedJobs} />

            {!config.newClientRate.customRateEnabled && (
              <NewClientsRate
                variant="info"
                hourlyRate={hourlyRate}
                marketingFee={config.newClientRate.marketingFee}
              />
            )}

            {config.newClientRate.customRateEnabled && (
              <NewClientsRate
                variant="toggle"
                enabled={newClientEnabled}
                onToggle={handleNewClientToggle}
                newClientRate={newClientRate}
                onRateChange={handleNewClientRateChange}
                minRate={config.newClientRate.minRate}
                maxRate={config.newClientRate.maxRate}
              />
            )}
          </View>
        </View>
      </ScrollView>

      <View className="gap-8 pb-8 pt-16">
        {submitError && (
          <Text className="text-center font-body text-[14px] text-text-critical">{submitError}</Text>
        )}
        <ContinueButton onPress={handleContinue} isLoading={isSubmitting} />
      </View>
    </View>
  );
}
