// ============================================================
//  app.ts – Orquestrador principal
//  FinControl · Paloma Ferreira
// ============================================================
import { removeConta, updateConta, getConta } from './data.js';
import { showToast } from './utils.js';
import { renderCards, renderAlertas, renderTabela, filtros } from './ui.js';
import { renderCharts } from './charts.js';
import { openModal, closeModal, closeModalOutside, setTipo, salvarConta, abrirEditar, abrirAnexo, onAnexoTabelaChange, onAnexoFormChange, verAnexo, closeAnexoModal, onSaveCallback, } from './modal.js';
// ── Render completo ───────────────────────────────────────────
function renderAll() {
    renderCards();
    renderAlertas();
    renderTabela('pagar');
    renderTabela('receber');
    renderCharts();
}
// ── Ações das tabelas ─────────────────────────────────────────
function marcarPago(id) {
    const c = getConta(id);
    if (!c)
        return;
    const novoStatus = c.tipo === 'pagar' ? 'Pago' : 'Recebido';
    updateConta(id, { status: novoStatus });
    renderAll();
    showToast(`✅ "${c.desc}" marcado como ${novoStatus}!`);
}
function excluir(id) {
    const c = getConta(id);
    if (!c)
        return;
    removeConta(id);
    renderAll();
    showToast(`🗑 "${c.desc}" removida.`);
}
// ── Filtros ───────────────────────────────────────────────────
function filtrar(tipo, valor, btn) {
    filtros[tipo] = valor;
    document.querySelectorAll(`#filters-${tipo} .filter-btn`).forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderTabela(tipo);
}
const titulos = {
    dashboard: 'Dashboard',
    pagar: 'Contas a Pagar',
    receber: 'Contas a Receber',
};
function goPage(pagina, navEl) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const el = document.getElementById(`page-${pagina}`);
    if (el) {
        el.classList.add('active');
    }
    else {
        document.getElementById('page-dashboard')?.classList.add('active');
    }
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    navEl.classList.add('active');
    document.getElementById('page-title').textContent = titulos[pagina];
    if (pagina === 'dashboard')
        renderCharts();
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
