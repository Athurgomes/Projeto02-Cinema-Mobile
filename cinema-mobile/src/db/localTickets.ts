import * as SQLite from 'expo-sqlite';
import { IPedido } from '../types';

/**
 * Banco LOCAL de ingressos (SQLite via expo-sqlite).
 * Guarda os comprovantes no dispositivo para funcionar OFFLINE.
 * O objeto completo do pedido é serializado na coluna `payload`.
 */

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('cinema_local.db').then(async (db) => {
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS tickets (
          pedidoId       INTEGER PRIMARY KEY NOT NULL,
          userId         INTEGER,
          dataHora       TEXT,
          valorTotal     REAL,
          formaPagamento TEXT,
          status         TEXT,
          payload        TEXT NOT NULL,
          syncedAt       TEXT
        );
      `);
      return db;
    });
  }
  return dbPromise;
}

// Insere ou atualiza um comprovante no banco local.
export async function saveTicketLocal(pedido: IPedido, userId: number): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO tickets
       (pedidoId, userId, dataHora, valorTotal, formaPagamento, status, payload, syncedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    pedido.id,
    userId,
    pedido.dataHora ?? new Date().toISOString(),
    pedido.valorTotal ?? 0,
    pedido.formaPagamento ?? null,
    pedido.status ?? 'PAGO',
    JSON.stringify(pedido),
    new Date().toISOString(),
  );
}

// Lê os comprovantes locais de um usuário (mais recentes primeiro).
export async function getLocalTickets(userId: number): Promise<IPedido[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ payload: string }>(
    `SELECT payload FROM tickets WHERE userId = ? ORDER BY pedidoId DESC`,
    userId,
  );
  return rows.map((r) => JSON.parse(r.payload) as IPedido);
}

export async function countLocalTickets(userId: number): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ c: number }>(
    `SELECT COUNT(*) AS c FROM tickets WHERE userId = ?`,
    userId,
  );
  return row?.c ?? 0;
}

// Quando o backend não estiver acessível, ainda assim mostramos o cache local.
export async function clearLocalTickets(userId: number): Promise<void> {
  const db = await getDb();
  await db.runAsync(`DELETE FROM tickets WHERE userId = ?`, userId);
}
