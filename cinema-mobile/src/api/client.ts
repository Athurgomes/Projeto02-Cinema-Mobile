import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';

export const TOKEN_KEY = '@cinema:token';

// Instância única do axios apontando para o backend.
export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Injeta automaticamente o token JWT em todas as requisições autenticadas.
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Extrai uma mensagem de erro amigável vinda do backend (ou de rede).
export function getApiErrorMessage(error: any, fallback = 'Algo deu errado. Tente novamente.'): string {
  const msg = error?.response?.data?.message;
  if (Array.isArray(msg)) return msg.join('\n');
  if (typeof msg === 'string') return msg;
  if (error?.message === 'Network Error') {
    return 'Não foi possível conectar ao servidor.\nVerifique se o backend está rodando e o IP em src/config.ts.';
  }
  return fallback;
}
