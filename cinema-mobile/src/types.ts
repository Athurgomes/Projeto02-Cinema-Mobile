// Tipos espelhando o backend NestJS/Prisma.

export interface IGenero {
  id: number;
  nome: string;
}

export interface IFilme {
  id: number;
  titulo: string;
  generoId: number;
  duracao: number; // minutos
  classificacaoEtaria: string;
  genero?: IGenero;
}

export interface ISala {
  id: number;
  numero: string;
  capacidade: number;
}

export interface ISessao {
  id: number;
  filmeId: number;
  salaId: number;
  dataHorario: string;
  valorIngresso: number;
  filme?: IFilme;
  sala?: ISala;
}

export interface ILancheCombo {
  id: number;
  nome: string;
  descricao?: string | null;
  preco: number;
}

export interface IIngresso {
  id: number;
  sessaoId: number;
  pedidoId?: number | null;
  tipo: string;
  assento?: string | null;
  valorPago: number;
  sessao?: ISessao;
}

export interface IPedido {
  id: number;
  valorTotal: number;
  dataHora: string;
  formaPagamento?: string | null;
  status?: string;
  userId?: number | null;
  ingressos?: IIngresso[];
  lanches?: ILancheCombo[];
}

export interface IAssentosMap {
  sessaoId: number;
  capacidade: number;
  valorIngresso: number;
  vendidos: number;
  ocupados: string[];
}

export interface IUser {
  id: number;
  email: string;
  name: string | null;
}

export interface IAuthResponse {
  access_token: string;
  user: IUser;
}

// Assento selecionado no fluxo de compra (antes de virar Ingresso).
export interface AssentoSelecionado {
  assento: string;
  tipo: 'Inteira' | 'Meia';
}
