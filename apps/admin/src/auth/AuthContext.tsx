import React, { createContext, useContext, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AuthLoginBody, AuthSession, TenantId } from '@tezgah/contracts';
import { adminApi } from '../lib/api-client';
import { useAppTheme } from '../theme/ThemeProvider';

interface AuthContextValue {
  session: AuthSession | null;
  isLoading: boolean;
  login: (credentials: AuthLoginBody) => Promise<AuthSession>;
  logout: () => Promise<void>;
  switchTenant: (tenantId: TenantId) => Promise<AuthSession>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  isLoading: true,
  login: () => Promise.reject(new Error('AuthProvider not mounted')),
  logout: () => Promise.resolve(),
  switchTenant: () => Promise.reject(new Error('AuthProvider not mounted')),
});

export const SESSION_QUERY_KEY = ['auth', 'session'] as const;

export function AuthProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const queryClient = useQueryClient();
  const { setTenantAccent } = useAppTheme();

  const sessionQuery = useQuery({
    queryKey: SESSION_QUERY_KEY,
    queryFn: async () => {
      try {
        return await adminApi.getSession();
      } catch {
        return null;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const session = sessionQuery.data ?? null;

  useEffect(() => {
    if (session?.activeTenant.theme.accent) {
      setTenantAccent(session.activeTenant.theme.accent);
    }
  }, [session?.activeTenant.theme.accent, setTenantAccent]);

  const loginMutation = useMutation({
    mutationFn: (body: AuthLoginBody) => adminApi.login(body),
    onSuccess: (nextSession) => {
      queryClient.setQueryData(SESSION_QUERY_KEY, nextSession);
      void queryClient.invalidateQueries({
        predicate: (q) => q.queryKey[0] !== 'auth',
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => adminApi.logout(),
    onSuccess: () => {
      queryClient.setQueryData(SESSION_QUERY_KEY, null);
      queryClient.removeQueries({
        predicate: (q) => q.queryKey[0] !== 'auth',
      });
    },
  });

  const switchTenantMutation = useMutation({
    mutationFn: (tenantId: TenantId) => adminApi.switchTenant({ tenantId }),
    onSuccess: (nextSession) => {
      queryClient.setQueryData(SESSION_QUERY_KEY, nextSession);
      void queryClient.invalidateQueries({
        predicate: (q) => q.queryKey[0] !== 'auth',
      });
    },
  });

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoading: sessionQuery.isLoading,
        login: (creds) => loginMutation.mutateAsync(creds),
        logout: async () => {
          await logoutMutation.mutateAsync();
        },
        switchTenant: (tenantId) => switchTenantMutation.mutateAsync(tenantId),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
