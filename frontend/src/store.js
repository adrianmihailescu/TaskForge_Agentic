import { configureStore, createSlice } from '@reduxjs/toolkit';

const savedSession = (() => {
  try {
    return JSON.parse(localStorage.getItem('taskforge-session') || 'null');
  } catch {
    return null;
  }
})();

const authSlice = createSlice({
  name: 'auth',
  initialState: { session: savedSession },
  reducers: {
    setSession(state, action) {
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
