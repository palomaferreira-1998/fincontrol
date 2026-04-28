// ============================================================
//  charts.ts – Gráficos com Chart.js
//  FinControl · Paloma Ferreira
// ============================================================
import { contas } from './data.js';
import { statusReal } from './utils.js';
let _bar = null;
let _donut = null;
export function renderCharts() {
    const tp = contas.filter(c => c.tipo === 'pagar' && c.status !== 'Pago').reduce((a, c) => a + c.valor, 0);
    const tr = contas.filter(c => c.tipo === 'receber' && c.status !== 'Recebido').reduce((a, c) => a + c.valor, 0);
    const qPago = contas.filter(c => c.status === 'Pago' || c.status === 'Recebido').length;
    const qPend = contas.filter(c => statusReal(c) === 'Pendente').length;
    const qVenc = contas.filter(c => ['Vencido', 'Em atraso'].includes(statusReal(c))).length;
    _bar?.destroy();
    _donut?.destroy();
    const barCanvas = document.getElementById('chartBar');
    const donutCanvas = document.getElementById('chartDoughnut');
    if (!barCanvas || !donutCanvas) {
        console.warn('renderCharts: canvas elements not found');
        return;
    }
    _bar = new Chart(barCanvas, {
        type: 'bar',
        data: {
            labels: ['💸 A Pagar', '📥 A Receber'],
            datasets: [{
                    data: [tp, tr],
                    backgroundColor: ['rgba(183,28,28,.75)', 'rgba(27,122,78,.75)'],
                    borderRadius: 10,
                    borderSkipped: false,
                }],
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
            },
            scales: {
                y: {
                    ticks: {
                        callback: (v) => 'R$ ' + Number(v).toLocaleString('pt-BR'),
                    },
                    grid: { color: '#F3D9E4' },
                },
                x: {
                    grid: { display: false },
                },
            },
        },
    });
    _donut = new Chart(donutCanvas, {
        type: 'doughnut',
        data: {
            labels: ['✅ Pago/Recebido', '🟡 Pendente', '🔴 Vencido/Atraso'],
            datasets: [{
                    data: [qPago, qPend, qVenc],
                    backgroundColor: ['#1B7A4E', '#f7f306c5', '#B71C1C'],
                    borderWidth: 0,
                    hoverOffset: 10,
                }],
        },
        options: {
            responsive: true,
            cutout: '65%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: { family: 'Plus Jakarta Sans', size: 12 },
                        padding: 16,
                    },
                },
            },
        },
    });
}
