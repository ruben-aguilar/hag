import { View, Text, Pressable } from 'react-native';

type FullScreenMessageProps = {
  message: string;
  onRetry?: () => void;
};

export function FullScreenMessage({ message, onRetry }: FullScreenMessageProps) {
  return (
    <View className="flex-1 items-center justify-center gap-16 bg-surface-primary p-24">
      <Text className="text-center font-body text-[16px] text-text-secondary">{message}</Text>
      {onRetry && (
        <Pressable onPress={onRetry} className="rounded-8 bg-fill-tertiary px-24 py-12">
          <Text className="font-display text-[14px] font-semibold text-text-primary">Retry</Text>
        </Pressable>
      )}
    </View>
  );
}
