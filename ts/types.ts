// ============================================================
//  types.ts – Tipos compartilhados
//  FinControl · Paloma Ferreira
// ============================================================

export type TipoConta = 'pagar' | 'receber';

export type StatusConta =
  | 'Pendente'
  | 'Pago'
  | 'Recebido'
  | 'Vencido'
  | 'Em atraso';

export interface Anexo {
  nome:  string;
  tipo:  string;
  dados: string;
}

export interface Conta {
  id:     number;
  tipo:   TipoConta;
  desc:   string;
  forn:   string;
  cat:    string;
  venc:   string;
  valor:  number;
  obs:    string;
  status: StatusConta;
  anexo:  Anexo | null;
}