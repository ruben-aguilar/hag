import { ActivityIndicator, Alert, Platform, View } from 'react-native';

import { StepHeader } from './StepHeader';
import { SetHourlyRateScreen } from '~/components/SetHourlyRate/SetHourlyRateScreen';
import { useDevToolsRefetch } from '~/devtools/DevToolsContext';
import { useUserContext } from '~/hooks/UserContext';
import { useOnboarding } from '~/hooks/useOnboarding';
import { trackEvent } from '~/services/analytics';
import { getErrorMessage } from '~/services/errors';
import { FullScreenMessage } from '~/components/FullScreenMessage';

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export function Onboarding() {
  const user = useUserContext();
  const { data: onboarding, isLoading, error, refetch } = useOnboarding(user.id);
  useDevToolsRefetch('onboarding', refetch);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !onboarding) {
    return (
      <FullScreenMessage
        message={getErrorMessage(error)}
        onRetry={() => {
          trackEvent('retry_pressed', { source: 'onboarding' });
          refetch();
        }}
      />
    );
  }

  const handleBack = () => {
    trackEvent('back_pressed', { currentStep: onboarding.currentStep });
    showAlert('Navigation', 'Going back to the previous step is out of scope for this exercise.');
  };

  const handleStepComplete = () => {
    showAlert('Success', 'Your rate has been submitted! Navigation to the next step is out of scope for this exercise.');
  };

  return (
    <View className="flex-1 px-20">
      <StepHeader
        currentStep={onboarding.currentStep}
        totalSteps={onboarding.totalSteps}
        onBack={handleBack}
      />
      <SetHourlyRateScreen onStepComplete={handleStepComplete} />
    </View>
  );
}
