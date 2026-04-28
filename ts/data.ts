// ============================================================
//  data.ts – Estado global e dados iniciais
//  FinControl · Paloma Ferreira
// ============================================================

import type { Conta } from './types.js';

export { type Conta } from './types.js';
export { type TipoConta, type StatusConta, type Anexo } from './types.js';

export const today = (() => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
})();

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function fmtISO(d: Date): string {
  return d.toISOString().split('T')[0];
}

export let contas: Conta[] = [
  { id: 1,  tipo: 'pagar',   desc: 'Aluguel Escritório',    forn: 'Imobiliária Central', cat: 'Moradia',     venc: fmtISO(addDays(today, 3)),   valor: 3200, obs: '',                  status: 'Pendente', anexo: null },
  { id: 2,  tipo: 'pagar',   desc: 'Conta de Luz',          forn: 'CPFL',                cat: 'Serviços',    venc: fmtISO(addDays(today, 6)),   valor: 420,  obs: '',                  status: 'Pendente', anexo: null },
  { id: 3,  tipo: 'pagar',   desc: 'Internet Fibra',        forn: 'Vivo',                cat: 'Serviços',    venc: fmtISO(addDays(today, 8)),   valor: 180,  obs: 'Plano empresarial', status: 'Pendente', anexo: null },
  { id: 4,  tipo: 'pagar',   desc: 'Fornecedor TI',         forn: 'InfoTech Ltda',       cat: 'Tecnologia',  venc: fmtISO(addDays(today, -3)),  valor: 850,  obs: 'NF 4521',           status: 'Vencido',  anexo: null },
  { id: 5,  tipo: 'pagar',   desc: 'Seguro Equipamentos',   forn: 'Porto Seguro',        cat: 'Seguros',     venc: fmtISO(addDays(today, 15)),  valor: 1100, obs: 'Renovação anual',   status: 'Pendente', anexo: null },
  { id: 6,  tipo: 'pagar',   desc: 'Material Escritório',   forn: 'Kalunga',             cat: 'Suprimentos', venc: fmtISO(addDays(today, -5)),  valor: 265,  obs: 'Pedido #889',       status: 'Vencido',  anexo: null },
  { id: 7,  tipo: 'pagar',   desc: 'Software ERP',          forn: 'TOTVS',               cat: 'Tecnologia',  venc: fmtISO(addDays(today, -1)),  valor: 1500, obs: 'Licença mensal',    status: 'Pago',     anexo: null },
  { id: 8,  tipo: 'pagar',   desc: 'Publicidade',           forn: 'Agência Nova',        cat: 'Marketing',   venc: fmtISO(addDays(today, 20)),  valor: 2200, obs: 'Campanha maio',     status: 'Pendente', anexo: null },
  { id: 9,  tipo: 'receber', desc: 'Consultoria Financeira',forn: 'Empresa Alpha',       cat: 'Consultoria', venc: fmtISO(addDays(today, -4)),  valor: 4500, obs: '2ª parcela',        status: 'Em atraso',anexo: null },
  { id: 10, tipo: 'receber', desc: 'Planilha Automatizada', forn: 'João Silva',          cat: 'Freelance',   venc: fmtISO(addDays(today, -2)),  valor: 800,  obs: 'Entregue',          status: 'Em atraso',anexo: null },
  { id: 11, tipo: 'receber', desc: 'Apresentação Comercial',forn: 'Loja Beta',           cat: 'Freelance',   venc: fmtISO(addDays(today, 4)),   valor: 1200, obs: '50% na entrega',    status: 'Pendente', anexo: null },
  { id: 12, tipo: 'receber', desc: 'Relatório Mensal',      forn: 'Empresa Gama',        cat: 'Consultoria', venc: fmtISO(addDays(today, 9)),   valor: 2800, obs: 'Fatura #221',       status: 'Pendente', anexo: null },
  { id: 13, tipo: 'receber', desc: 'Dashboard BI',          forn: 'Startup Delta',       cat: 'Freelance',   venc: fmtISO(addDays(today, 14)),  valor: 3500, obs: 'Projeto novo',      status: 'Pendente', anexo: null },
  { id: 14, tipo: 'receber', desc: 'Consultoria Financeira',forn: 'Empresa Zeta',        cat: 'Consultoria', venc: fmtISO(addDays(today, -8)),  valor: 5000, obs: 'Quitado',           status: 'Recebido', anexo: null },
];

export let nextId: number = 15;

export function setNextId(v: number): void {
  nextId = v;
}

export function addConta(c: Conta): void {
  contas.push(c);
}

export function removeConta(id: number): void {
  contas = contas.filter(c => c.id !== id);
}

export function updateConta(id: number, changes: Partial<Conta>): void {
  const i = contas.findIndex(c => c.id === id);
  if (i !== -1) Object.assign(contas[i], changes);
}

export function getConta(id: number): Conta | undefined {
  return contas.find(c => c.id === id);
}