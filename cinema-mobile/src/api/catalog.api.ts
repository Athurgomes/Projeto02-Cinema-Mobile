import { api } from './client';
import { IFilme, ISessao, ILancheCombo, IAssentosMap } from '../types';

export const catalogApi = {
  filmes: () => api.get<IFilme[]>('/filmes').then((r) => r.data),

  sessoes: () => api.get<ISessao[]>('/sessoes').then((r) => r.data),

  assentos: (sessaoId: number) =>
    api.get<IAssentosMap>(`/sessoes/${sessaoId}/assentos`).then((r) => r.data),

  lanches: () => api.get<ILancheCombo[]>('/lanches-combos').then((r) => r.data),
};
