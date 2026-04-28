// ============================================================
//  utils.ts – Funções utilitárias
//  FinControl · Paloma Ferreira
// ============================================================

import { today } from './data.js';
import type { Conta, StatusConta } from './types.js';

export function diasParaVencer(venc: string): number {
  return Math.round((new Date(venc + 'T00:00:00').getTime() - today.getTime()) / 86_400_000);
}

export function statusReal(c: Conta): StatusConta {
  if (c.tipo === 'pagar') {
    if (c.status === 'Pago') return 'Pago';
    return diasParaVencer(c.venc) < 0 ? 'Vencido' : 'Pendente';
  } else {
    if (c.status === 'Recebido') return 'Recebido';
    return diasParaVencer(c.venc) < 0 ? 'Em atraso' : 'Pendente';
  }
}

export function moeda(v: number): string {
  return 'R$ ' + Number(v).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function fmtData(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function badgeHtml(status: StatusConta): string {
  const map: Record<string, [string, string]> = {
    'Pago':      ['badge-pago',     '✅ Pago'],
    'Recebido':  ['badge-pago',     '✅ Recebido'],
    'Vencido':   ['badge-vencido',  '🔴 Vencido'],
    'Em atraso': ['badge-vencido',  '🔴 Em atraso'],
    'Pendente':  ['badge-pendente', '🟡 Pendente'],
  };
  const [cls, lbl] = map[status] ?? ['badge-pendente', status];
  return `<span class="badge ${cls}"><span class="badge-dot"></span>${lbl}</span>`;
}

export function diasBadge(dias: number, status: StatusConta): string {
  if (status === 'Pago' || status === 'Recebido')
    return `<span class="dias-badge dias-pago">—</span>`;
  if (dias < 0)
    return `<span class="dias-badge dias-vencido">${Math.abs(dias)}d atraso</span>`;
  if (dias <= 5)
    return `<span class="dias-badge dias-urgente">${dias}d</span>`;
  return `<span class="dias-badge dias-ok">${dias}d</span>`;
}

export function rowCls(status: StatusConta, dias: number): string {
  if (status === 'Vencido'  || status === 'Em atraso') return 'row-vencido';
  if (status === 'Pendente' && dias <= 5)              return 'row-urgente';
  if (status === 'Pago'     || status === 'Recebido')  return 'row-pago';
  return '';
}

export function showToast(msg: string): void {
  const t = document.getElementById('toast') as HTMLElement;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

export function anexoChip(conta: Conta): string {
  if (conta.anexo) {
    const nome = conta.anexo.nome.length > 12
      ? conta.anexo.nome.slice(0, 12) + '…'
      : conta.anexo.nome;
    return `<span class="anexo-chip" onclick="app.verAnexo(${conta.id})" title="Ver anexo">📎 ${nome}</span>`;
  }
  return `<span class="sem-anexo" onclick="app.abrirAnexo(${conta.id})" title="Anexar arquivo">📎 Anexar</span>`;
}

export function confirmar(msg: string, cb: () => void): void {
  if (window.confirm(msg)) cb();
}