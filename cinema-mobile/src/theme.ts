// Paleta e espaçamentos do tema (visual de cinema, dark).

export const colors = {
  bg: '#0B0B12',
  surface: '#15151F',
  surface2: '#1E1E2B',
  primary: '#E50914',
  primaryDark: '#B00610',
  gold: '#F5C518',
  text: '#FFFFFF',
  textMuted: '#9AA0B0',
  border: '#2A2A3A',
  success: '#2ECC71',
  danger: '#FF5A5F',
  seatFree: '#2E2E3E',
  seatSelected: '#E50914',
  seatTaken: '#451018',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
};

// Formata um número como moeda brasileira (sem depender de Intl/Hermes).
export function formatBRL(value: number): string {
  const v = (Math.round((value || 0) * 100) / 100).toFixed(2); // "57.00"
  const [inteiro, decimal] = v.split('.');
  const comMilhar = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `R$ ${comMilhar},${decimal}`;
}

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

// Formata uma data ISO como "qua, 04/06 às 19:30" (sem depender de Intl/Hermes).
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const dia = DIAS[d.getDay()];
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${dia}, ${dd}/${mm} às ${hh}:${mi}`;
}
