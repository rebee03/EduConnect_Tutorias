import { apiClient } from '../../../shared/api/axios';
import type { User } from '../../../entities/session/model/sessionSlice';

export interface LoginCredentials {
  correo: string;
  contrasena: string;
}

export interface LoginSuccessResponse {
  message: string;
  token: string;
  usuario: User;
  requires2FA?: false;
}

export interface Login2FARequiredResponse {
  requires2FA: true;
  message: string;
  tempToken: string;
}

export type LoginResponse = LoginSuccessResponse | Login2FARequiredResponse;

export const authService = {
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  },

  verify2FA: async (formData: FormData): Promise<LoginSuccessResponse> => {
    const response = await apiClient.post<LoginSuccessResponse>('/auth/login/2fa', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  registerEstudiante: async (formData: FormData): Promise<{ message: string; user: User }> => {
    const response = await apiClient.post<{ message: string; user: User }>('/auth/register/estudiante', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  registerTutor: async (formData: FormData): Promise<{ message: string; usuario_id: number }> => {
    const response = await apiClient.post<{ message: string; usuario_id: number }>('/auth/register/tutor', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
