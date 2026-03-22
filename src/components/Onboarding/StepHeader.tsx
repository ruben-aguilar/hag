import { View, Text, Pressable } from 'react-native';

type StepHeaderProps = {
  currentStep: number;
  totalSteps: number;
  onBack: () => void;
};

export function StepHeader({ currentStep, totalSteps, onBack }: StepHeaderProps) {
  const progress = currentStep / totalSteps;

  return (
    <View className="gap-12">
      <View className="flex-row items-center">
        <Pressable onPress={onBack} className="mr-16">
          <Text className="font-display text-[24px] text-text-primary">←</Text>
        </Pressable>
        <Text className="flex-1 text-center font-display text-[14px] font-semibold text-text-primary">
          Step {currentStep} of {totalSteps}
        </Text>
        <View className="mr-16" />
      </View>

      <View className="h-[4px] rounded-round bg-surface-secondary">
        <View
          className="h-[4px] rounded-round bg-button-fill-primary"
          style={{ width: `${progress * 100}%` }}
        />
      </View>
    </View>
  );
}
