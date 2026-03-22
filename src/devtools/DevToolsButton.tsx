import { Pressable, Text } from 'react-native';

import { useDevTools } from './DevToolsContext';

export function DevToolsButton() {
  const { setIsOpen } = useDevTools();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open developer tools"
      onPress={() => setIsOpen(true)}
      className="absolute right-4 top-4 z-50 h-24 w-24 items-center justify-center rounded-round bg-surface-emphasis opacity-60"
>
      <Text className="font-display text-[8px] font-semibold text-text-inverse">DEV</Text>
    </Pressable>
  );
}
