import { View, Text } from 'react-native';

export function HourlyRateInfo() {
  return (
    <View className="gap-8">
      <Text className="font-display text-[28px] font-semibold leading-[36px] text-text-primary">
        Set your hourly rate
      </Text>
      <Text className="font-body text-[16px] leading-[24px] text-text-secondary">
        Choose how much you want to earn on your cleanings. You can change this anytime.
      </Text>
    </View>
  );
}
