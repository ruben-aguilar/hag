import { Text, Pressable } from 'react-native';

type ContinueButtonProps = {
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
};

export function ContinueButton({
  onPress,
  isLoading = false,
  disabled = false,
}: ContinueButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      className="rounded-12 items-center bg-button-fill-primary py-16"
      style={isDisabled ? { opacity: 0.6 } : undefined}>
      <Text className="font-display text-[16px] font-semibold text-text-primary">
        {isLoading ? 'Saving…' : 'Continue'}
      </Text>
    </Pressable>
  );
}
