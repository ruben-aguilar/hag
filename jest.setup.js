// Mock for import.meta used by Expo's runtime
if (typeof globalThis.__ExpoImportMetaRegistry === 'undefined') {
  globalThis.__ExpoImportMetaRegistry = {
    url: 'file:///test',
  };
}

// Suppress "not wrapped in act(...)" warnings. These are false positives caused
// by async state updates (rejected promises in data-fetching hooks) settling
// outside React's act boundary. waitFor handles the async settlement correctly.
// See: https://github.com/callstack/react-native-testing-library/issues/379
const originalConsoleError = console.error;
jest.spyOn(console, 'error').mockImplementation((...args) => {
  if (typeof args[0] === 'string' && args[0].includes('not wrapped in act')) {
    return;
  }
  originalConsoleError(...args);
});

