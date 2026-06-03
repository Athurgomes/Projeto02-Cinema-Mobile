import { pedidosApi } from '../api/pedidos.api';
import { saveTicketLocal, getLocalTickets } from './localTickets';
import { IPedido } from '../types';

export interface SyncResult {
  tickets: IPedido[];
  synced: boolean; // true = veio do servidor; false = só cache local (offline)
  error?: string;
}

/**
 * Sincroniza os ingressos: baixa os pedidos do servidor (GET /pedidos/meus) e
 * grava/atualiza no SQLite local. A UI sempre lê do banco local (fonte de
 * verdade), então funciona mesmo offline.
 */
export async function syncTickets(userId: number): Promise<SyncResult> {
  try {
    const doServidor = await pedidosApi.meus();
    for (const pedido of doServidor) {
      await saveTicketLocal(pedido, userId);
    }
    const local = await getLocalTickets(userId);
    return { tickets: local, synced: true };
  } catch (e: any) {
    // Offline ou erro de rede: usa o que já está salvo localmente.
    const local = await getLocalTickets(userId);
    return { tickets: local, synced: false, error: e?.message };
  }
}
