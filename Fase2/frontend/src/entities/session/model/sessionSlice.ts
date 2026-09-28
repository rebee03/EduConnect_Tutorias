import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: string | number;
  nombre: string;
  apellido: string;
  correo: string;
  rol: 'estudiante' | 'tutor' | 'administrador';
}

interface SessionState {
  user: User | null;
  token: string | null;
  tempToken: string | null; // Usado para la 2FA de admin
  isAuthenticated: boolean;
}

const getInitialUser = (): User | null => {
  try {
    const rawUser = localStorage.getItem('user');
    return rawUser ? JSON.parse(rawUser) : null;
  } catch {
    return null;
  }
};

const storedToken = localStorage.getItem('token');
const initialUser = getInitialUser();

const initialState: SessionState = {
  user: initialUser,
  token: storedToken,
  tempToken: null,
  isAuthenticated: !!storedToken && !!initialUser,
};

export const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.tempToken = null;
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user));
    },
    setTempToken: (state, action: PayloadAction<string>) => {
      state.tempToken = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.tempToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
  },
});

export const { setCredentials, setTempToken, logout } = sessionSlice.actions;

export default sessionSlice.reducer;
