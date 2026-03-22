import { createContext, useContext } from 'react';

import type { User } from '~/types';

const UserContext = createContext<User | null>(null);

export const UserProvider = UserContext.Provider;

export function useUserContext(): User {
  const user = useContext(UserContext);
  if (!user) {
    throw new Error('useUserContext must be used within a UserProvider');
  }
  return user;
}
