import { createContext, useContext, useState, type PropsWithChildren } from 'react';

import { authenticateDemoAccount, type AgentAccount } from '@/data/demo-accounts';

type AuthSession = {
  user: AgentAccount | null;
  signIn: (username: string, password: string) => boolean;
  signOut: () => void;
};

const AuthContext = createContext<AuthSession | null>(null);

/** In-memory demo session: restarting the app requires signing in again. */
export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AgentAccount | null>(null);

  function signIn(username: string, password: string) {
    const account = authenticateDemoAccount(username, password);
    if (!account) return false;
    setUser(account);
    return true;
  }

  return (
    <AuthContext value={{ user, signIn, signOut: () => setUser(null) }}>
      {children}
    </AuthContext>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth requires AuthProvider');
  return auth;
}
