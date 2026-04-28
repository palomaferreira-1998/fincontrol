// ============================================================
//  ui.ts – Renderização de cards, tabelas e alertas
//  FinControl · Paloma Ferreira
// ============================================================

import { contas } from './data.js';
import type { Conta } from './types.js';
import { diasParaVencer, statusReal, moeda, fmtData, badgeHtml, diasBadge, rowCls, anexoChip } from './utils.js';

export type FiltroStatus = 'todos' | string;

export const filtros: Record<'pagar' | 'receber', FiltroStatus> = {
  pagar:   'todos',
  receber: 'todos',
};

// ── Cards do Dashboard ────────────────────────────────────────
export function renderCards(): void {
  const tp  = contas.filter(c => c.tipo === 'pagar'   && c.status !== 'Pago').reduce((a, c) => a + c.valor, 0);
  const tr  = contas.filter(c => c.tipo === 'receber' && c.status !== 'Recebido').reduce((a, c) => a + c.valor, 0);
  const sal = tr - tp;
  const crit = contas.filter(c => (['Vencido', 'Em atraso'] as string[]).includes(statusReal(c)));
  const valCrit = crit.reduce((a, c) => a + c.valor, 0);

  const grid = document.getElementById('cards-grid') as HTMLElement;
  grid.innerHTML = `
    <div class="card pagar" data-emoji="💸">
      <div class="card-label">💸 Total a Pagar</div>
      <div class="card-value">${moeda(tp)}</div>
      <div class="card-sub">${contas.filter(c => c.tipo === 'pagar' && c.status !== 'Pago').length} contas em aberto</div>
    </div>
    <div class="card receber" data-emoji="📥">
      <div class="card-label">📥 Total a Receber</div>
      <div class="card-value">${moeda(tr)}</div>
      <div class="card-sub">${contas.filter(c => c.tipo === 'receber' && c.status !== 'Recebido').length} contas em aberto</div>
    </div>
    <div class="card saldo" data-emoji="${sal >= 0 ? '✨' : '⚠️'}">
      <div class="card-label">💰 Saldo Projetado</div>
      <div class="card-value">${moeda(sal)}</div>
      <div class="card-sub">${sal >= 0 ? 'Positivo ✨' : 'Atenção ⚠️'}</div>
    </div>
    <div class="card alerta" data-emoji="⚠️">
      <div class="card-label">⚠️ Vencido / Inadimpl.</div>
      <div class="card-value">${moeda(valCrit)}</div>
      <div class="card-sub">${crit.length} contas críticas</div>
    </div>`;
}

// ── Alertas de vencimento ─────────────────────────────────────
export function renderAlertas(): void {
  const urg: Conta[] = contas
    .filter(c => {
      const s = statusReal(c);
      if (s === 'Pago' || s === 'Recebido') return false;
      const d = diasParaVencer(c.venc);
      return d >= 0 && d <= 7;
    })
    .sort((a, b) => diasParaVencer(a.venc) - diasParaVencer(b.venc));

  const tbody = document.getElementById('alertas-body') as HTMLElement;

  if (!urg.length) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><div class="emoji">🌸</div><p>Nenhum vencimento nos próximos 7 dias</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = urg.map(c => {
    const d = diasParaVencer(c.venc);
    const s = statusReal(c);
    return `<tr class="${rowCls(s, d)}">
      <td><div class="desc">${c.desc}</div><div class="sub">${c.forn}</div></td>
      <td>${c.tipo === 'pagar'
        ? '<span style="color:var(--vermelho);font-weight:700">💸 Pagar</span>'
        : '<span style="color:var(--verde);font-weight:700">📥 Receber</span>'}</td>
      <td>${fmtData(c.venc)}</td>
      <td class="${c.tipo === 'pagar' ? 'valor-pagar' : 'valor-receber'}">${moeda(c.valor)}</td>
      <td>${diasBadge(d, s)}</td>
    </tr>`;
  }).join('');
}

// ── Tabelas ───────────────────────────────────────────────────
export function renderTabela(tipo: 'pagar' | 'receber'): void {
  const filtro = filtros[tipo];
  const lista  = contas.filter(c => c.tipo === tipo && (filtro === 'todos' || statusReal(c) === filtro));
  const tbody  = document.getElementById(`tbody-${tipo}`) as HTMLElement;
  const ip     = tipo === 'pagar';

  if (!lista.length) {
    tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state"><div class="emoji">🌸</div><p>Nenhuma conta encontrada</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = lista.map(c => {
    const s = statusReal(c);
    const d = diasParaVencer(c.venc);
    const podePagar = s !== 'Pago' && s !== 'Recebido';
    return `<tr class="${rowCls(s, d)}">
      <td><div class="desc">${ip ? c.desc : c.forn}</div><div class="sub">${c.obs ?? ''}</div></td>
      ${ip
        ? `<td>${c.cat}</td><td>${c.forn}</td>`
        : `<td>${c.desc}</td><td>${c.cat}</td>`}
      <td>${fmtData(c.venc)}</td>
      <td class="${ip ? 'valor-pagar' : 'valor-receber'}">${moeda(c.valor)}</td>
      <td>${badgeHtml(s)}</td>
      <td>${diasBadge(d, s)}</td>
      <td>${anexoChip(c)}</td>
      <td>
        <div class="acoes">
          ${podePagar ? `<button class="btn btn-sm btn-success" onclick="app.marcarPago(${c.id})" title="${ip ? 'Marcar Pago' : 'Marcar Recebido'}">✓</button>` : ''}
          <button class="btn btn-sm btn-warning" onclick="app.abrirEditar(${c.id})" title="Editar / Prorrogar">✏️</button>
          <button class="btn btn-sm btn-danger"  onclick="app.excluir(${c.id})"     title="Excluir">🗑</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}