import { api } from './client';
import { IAuthResponse, IUser } from '../types';

export interface ForgotPasswordResponse {
  message: string;
  email: string;
  resetCode: string; // simulado — exibido no app
  expiresAt: string;
}

export const authApi = {
  register: (data: { email: string; name: string; password: string }) =>
    api.post<IAuthResponse>('/auth/register', data).then((r) => r.data),

  login: (data: { email: string; password: string }) =>
    api.post<IAuthResponse>('/auth/login', data).then((r) => r.data),

  forgotPassword: (email: string) =>
    api.post<ForgotPasswordResponse>('/auth/forgot-password', { email }).then((r) => r.data),

  resetPassword: (data: { email: string; code: string; newPassword: string }) =>
    api.post<{ message: string }>('/auth/reset-password', data).then((r) => r.data),

  me: () => api.get<IUser>('/auth/me').then((r) => r.data),
};
