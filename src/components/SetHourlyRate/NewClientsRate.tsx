import { View, Text, Switch } from 'react-native';

import { StepperControl } from '~/components/StepperControl';
import { semantic } from '~/ui/colors';

type NewClientsRateInfoProps = {
  variant: 'info';
  hourlyRate: number;
  marketingFee: number;
};

type NewClientsRateToggleProps = {
  variant: 'toggle';
  enabled: boolean;
  onToggle: (value: boolean) => void;
  newClientRate: number;
  onRateChange: (value: number) => void;
  minRate: number;
  maxRate: number;
};

type NewClientsRateProps = NewClientsRateInfoProps | NewClientsRateToggleProps;

export function NewClientsRate(props: NewClientsRateProps) {
  if (props.variant === 'info') {
    return <InfoVariant {...props} />;
  }

  return <ToggleVariant {...props} />;
}

function InfoVariant({
  hourlyRate,
  marketingFee,
}: {
  hourlyRate: number;
  marketingFee: number;
}) {
  const newRate = hourlyRate - marketingFee;

  return (
    <View className="rounded-12 border border-border-primary px-16 py-16">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 gap-4">
          <Text className="font-display text-[16px] font-semibold text-text-primary">
            New client rate
          </Text>
          <Text className="font-body text-[14px] leading-[20px] text-text-secondary">
            A ${marketingFee}/hr marketing fee will apply to your rate for new clients.
          </Text>
        </View>
        <Text className="font-display text-[16px] font-semibold text-text-primary">
          ${newRate}/hr
        </Text>
      </View>
    </View>
  );
}

function ToggleVariant({
  enabled,
  onToggle,
  newClientRate,
  onRateChange,
  minRate,
  maxRate,
}: NewClientsRateToggleProps) {
  return (
    <View className="rounded-12 border border-border-primary">
      {/* Toggle section */}
      <View className="flex-row items-center gap-12 px-16 py-16">
        <View className="flex-1 gap-4">
          <Text className="font-display text-[16px] font-semibold text-text-primary">
            Set new client rate
          </Text>
          <Text className="font-body text-[14px] leading-[20px] text-text-secondary">
            Choose a custom hourly rate for new clients.
          </Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={onToggle}
          trackColor={{ false: semantic.border.primary, true: semantic.surface.emphasis }}
          thumbColor={semantic.surface.primary}
          testID="new-client-rate-toggle"
        />
      </View>

      {/* Stepper section - only when enabled */}
      {enabled && (
        <View className="flex-row items-center justify-between border-t border-border-primary px-16 py-12">
          <Text className="font-body text-[14px] font-semibold text-text-primary">New clients</Text>
          <StepperControl
            value={newClientRate}
            minValue={minRate}
            maxValue={maxRate}
            size="sm"
            onChange={onRateChange}
            testID="new-client-rate"
          />
        </View>
      )}
    </View>
  );
}
