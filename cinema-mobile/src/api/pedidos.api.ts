import { api } from './client';
import { IPedido, AssentoSelecionado } from '../types';

export interface CheckoutPayload {
  sessaoId: number;
  assentos: AssentoSelecionado[];
  lanchesIds: number[];
  formaPagamento: string;
}

export const pedidosApi = {
  // Compra completa (protegida por JWT) → devolve o comprovante.
  checkout: (payload: CheckoutPayload) =>
    api.post<IPedido>('/pedidos/checkout', payload).then((r) => r.data),

  // Pedidos do usuário autenticado (usado na sincronização local).
  meus: () => api.get<IPedido[]>('/pedidos/meus').then((r) => r.data),
};
