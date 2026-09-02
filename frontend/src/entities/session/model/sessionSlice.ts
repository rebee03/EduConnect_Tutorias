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

const initialState: SessionState = {
  user: null,
  token: localStorage.getItem('token'),
  tempToken: null,
  isAuthenticated: !!localStorage.getItem('token'),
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
    },
  },
});

export const { setCredentials, setTempToken, logout } = sessionSlice.actions;

export default sessionSlice.reducer;
