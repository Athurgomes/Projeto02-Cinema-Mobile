// Segredo e expiração do JWT. Lê do .env, com fallback para que assinatura e
// verificação SEMPRE usem o mesmo valor (evita token inválido se o .env não carregar).
export const JWT_SECRET =
  process.env.JWT_SECRET || 'cinema_puc_prova2_super_secret_change_me';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
