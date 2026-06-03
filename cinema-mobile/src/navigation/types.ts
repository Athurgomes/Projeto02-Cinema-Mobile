import { ISessao, IFilme, IPedido, AssentoSelecionado, ILancheCombo } from '../types';

// Pilha principal (após login): abas + fluxo de compra.
export type RootStackParamList = {
  Tabs: undefined;
  SessoesFilme: { filme: IFilme };
  Assentos: { sessao: ISessao };
  Lanches: { sessao: ISessao; assentos: AssentoSelecionado[] };
  Pagamento: { sessao: ISessao; assentos: AssentoSelecionado[]; lanchesSelecionados: ILancheCombo[] };
  Comprovante: { pedido: IPedido; novaCompra?: boolean };
};

// Abas inferiores.
export type TabParamList = {
  Filmes: undefined;
  Sessoes: undefined;
  MeusIngressos: undefined;
  Perfil: undefined;
};

// Pilha de autenticação (antes de logar).
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};
