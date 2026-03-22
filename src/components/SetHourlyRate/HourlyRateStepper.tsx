import { View, Text } from 'react-native';

import { StepperControl } from '~/components/StepperControl';

type HourlyRateStepperProps = {
  value: number;
  recommendedRate: number;
  minRate: number;
  maxRate: number;
  step: number;
  onChange: (value: number) => void;
};

export function HourlyRateStepper({
  value,
  recommendedRate,
  minRate,
  maxRate,
  step,
  onChange,
}: HourlyRateStepperProps) {
  return (
    <View className="items-center gap-12 py-32">
      <StepperControl
        value={value}
        minValue={minRate}
        maxValue={maxRate}
        step={step}
        size="lg"
        formatValue={(v) => `$${v}`}
        onChange={onChange}
        testID="hourly-rate"
      />

      {/* Recommended rate label */}
      <View className="flex-row items-center gap-4">
        <Text className="font-body text-[14px] text-text-secondary">
          Recommended rate: ${recommendedRate}/hr
        </Text>
        <Text className="text-[14px] text-text-secondary">ⓘ</Text>
      </View>
    </View>
  );
}
