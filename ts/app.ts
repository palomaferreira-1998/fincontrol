// ============================================================
//  app.ts – Orquestrador principal
//  FinControl · Paloma Ferreira
// ============================================================

import { removeConta, updateConta, getConta } from './data.js';
import type { StatusConta } from './types.js';
import { showToast } from './utils.js';
import { renderCards, renderAlertas, renderTabela, filtros } from './ui.js';
import { renderCharts } from './charts.js';
import {
  openModal, closeModal, closeModalOutside, setTipo, salvarConta,
  abrirEditar, abrirAnexo, onAnexoTabelaChange, onAnexoFormChange,
  verAnexo, closeAnexoModal, onSaveCallback,
} from './modal.js';

declare global {
  interface Window {
    app: typeof appAPI;
  }
}

// ── Render completo ───────────────────────────────────────────
function renderAll(): void {
  renderCards();
  renderAlertas();
  renderTabela('pagar');
  renderTabela('receber');
  renderCharts();
}

// ── Ações das tabelas ─────────────────────────────────────────
function marcarPago(id: number): void {
  const c = getConta(id);
  if (!c) return;
  const novoStatus: StatusConta = c.tipo === 'pagar' ? 'Pago' : 'Recebido';
  updateConta(id, { status: novoStatus });
  renderAll();
  showToast(`✅ "${c.desc}" marcado como ${novoStatus}!`);
}

function excluir(id: number): void {
  const c = getConta(id);
  if (!c) return;
  removeConta(id);
  renderAll();
  showToast(`🗑 "${c.desc}" removida.`);
}

// ── Filtros ───────────────────────────────────────────────────
function filtrar(tipo: 'pagar' | 'receber', valor: string, btn: HTMLElement): void {
  filtros[tipo] = valor;
  document.querySelectorAll(`#filters-${tipo} .filter-btn`).forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTabela(tipo);
}

// ── Navegação ─────────────────────────────────────────────────
type Pagina = 'dashboard' | 'pagar' | 'receber';

const titulos: Record<Pagina, string> = {
  dashboard: 'Dashboard',
  pagar:     'Contas a Pagar',
  receber:   'Contas a Receber',
};

function goPage(pagina: Pagina, navEl: HTMLElement): void {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  const el = document.getElementById(`page-${pagina}`);
  if (el) {
    el.classList.add('active');
  } else {
    document.getElementById('page-dashboard')?.classList.add('active');
  }

  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  navEl.classList.add('active');

  (document.getElementById('page-title') as HTMLElement).textContent = titulos[pagina];

  if (pagina === 'dashboard') renderCharts();
}

// ── API exposta para o HTML ───────────────────────────────────
const appAPI = {
  // Navegação
  goPage,
  // Modal cadastro/edição
  openModal, closeModal, closeModalOutside, setTipo, salvarConta, abrirEditar,
  // Anexos
  abrirAnexo, onAnexoTabelaChange, onAnexoFormChange, verAnexo, closeAnexoModal,
  // Tabela
  marcarPago, excluir, filtrar,
};

window.app = appAPI;

// ── Init ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  window.app = appAPI;
  onSaveCallback(renderAll);
  renderAll();
});