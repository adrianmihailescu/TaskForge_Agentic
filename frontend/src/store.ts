import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type UserRole = 'organization_admin' | 'project_manager' | 'developer' | 'tester' | 'reporter' | 'viewer';

export interface Session {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    organizationId: string;
  };
}

function isSession(value: unknown): value is Session {
  if (!value || typeof value !== 'object') return false;
  const session = value as Partial<Session>;
  return typeof session.token === 'string'
    && typeof session.user?.id === 'string'
    && typeof session.user?.name === 'string'
    && typeof session.user?.email === 'string'
    && typeof session.user?.role === 'string'
    && typeof session.user?.organizationId === 'string';
}

function loadSession(): Session | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem('taskforge-session') || 'null');
    return isSession(saved) ? saved : null;
  } catch {
    return null;
  }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: { session: loadSession() as Session | null },
  reducers: {
    setSession(state, action: PayloadAction<Session>) {
      state.session = action.payload;
      localStorage.setItem('taskforge-session', JSON.stringify(action.payload));
    },
    clearSession(state) {
      state.session = null;
      localStorage.removeItem('taskforge-session');
    },
  },
});

export const { setSession, clearSession } = authSlice.actions;
export const store = configureStore({ reducer: { auth: authSlice.reducer } });
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
