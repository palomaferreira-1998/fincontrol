// ============================================================
//  modal.ts – Modais de cadastro, edição e visualização de anexo
//  FinControl · Paloma Ferreira
// ============================================================
import { today, fmtISO, addConta, nextId, setNextId, getConta, updateConta } from './data.js';
import { showToast } from './utils.js';
let modalTipo = 'pagar';
let editandoId = null;
let onSaveCb = null;
let anexoTemp = null;
let inputAnexoId = null;
export function onSaveCallback(fn) {
    onSaveCb = fn;
}
// ── MODAL CADASTRO / EDIÇÃO ───────────────────────────────────
export function openModal() {
    editandoId = null;
    anexoTemp = null;
    _resetForm();
    document.getElementById('modal-title').textContent = '✨ Nova Conta';
    document.getElementById('btn-salvar').textContent = '✨ Salvar Conta';
    document.getElementById('modal-overlay').classList.add('open');
    setTipo('pagar');
}
export function abrirEditar(id) {
    const c = getConta(id);
    if (!c)
        return;
    editandoId = id;
    anexoTemp = null;
    document.getElementById('modal-title').textContent = '✏️ Editar Conta';
    document.getElementById('btn-salvar').textContent = '✏️ Salvar Alterações';
    document.getElementById('modal-overlay').classList.add('open');
    setTipo(c.tipo);
    document.getElementById('tab-pagar').disabled = true;
    document.getElementById('tab-receber').disabled = true;
    document.getElementById('f-desc').value = c.desc;
    document.getElementById('f-forn').value = c.forn;
    document.getElementById('f-cat').value = c.cat;
    document.getElementById('f-venc').value = c.venc;
    document.getElementById('f-valor').value = String(c.valor);
    document.getElementById('f-obs').value = c.obs ?? '';
    _atualizarPreviewAnexo(c.anexo);
}
export function closeModal() {
    document.getElementById('modal-overlay').classList.remove('open');
    document.getElementById('tab-pagar').disabled = false;
    document.getElementById('tab-receber').disabled = false;
    editandoId = null;
    anexoTemp = null;
    _resetForm();
}
export function closeModalOutside(e) {
    if (e.target === document.getElementById('modal-overlay'))
        closeModal();
}
export function setTipo(t) {
    modalTipo = t;
    document.getElementById('tab-pagar').classList.toggle('active', t === 'pagar');
    document.getElementById('tab-receber').classList.toggle('active', t === 'receber');
    document.getElementById('lbl-forn').textContent = t === 'pagar' ? 'Fornecedor *' : 'Cliente *';
    document.getElementById('f-forn').placeholder = t === 'pagar' ? 'Nome do fornecedor' : 'Nome do cliente';
}
export function salvarConta() {
    const desc = document.getElementById('f-desc').value.trim();
    const forn = document.getElementById('f-forn').value.trim();
    const cat = document.getElementById('f-cat').value;
    const venc = document.getElementById('f-venc').value;
    const valor = parseFloat(document.getElementById('f-valor').value);
    const obs = document.getElementById('f-obs').value.trim();
    if (!desc || !forn || !cat || !venc || !valor || valor <= 0) {
        showToast('⚠️ Preencha todos os campos obrigatórios!');
        return;
    }
    if (editandoId !== null) {
        const c = getConta(editandoId);
        const novoAnexo = anexoTemp !== null ? anexoTemp : c?.anexo ?? null;
        updateConta(editandoId, { desc, forn, cat, venc, valor, obs, anexo: novoAnexo });
        showToast(`✏️ "${desc}" atualizada com sucesso!`);
    }
    else {
        const novaConta = {
            id: nextId,
            tipo: modalTipo,
            desc, forn, cat, venc, valor, obs,
            status: 'Pendente',
            anexo: anexoTemp,
        };
        addConta(novaConta);
        setNextId(nextId + 1);
        showToast(`✨ "${desc}" cadastrada com sucesso!`);
    }
    closeModal();
    onSaveCb?.();
}
// ── ANEXO direto da tabela ────────────────────────────────────
export function abrirAnexo(id) {
    inputAnexoId = id;
    document.getElementById('input-anexo-tabela').click();
}
export function onAnexoTabelaChange(input) {
    if (!input.files?.[0] || inputAnexoId === null)
        return;
    _processarArquivo(input.files[0], (anexo) => {
        updateConta(inputAnexoId, { anexo });
        onSaveCb?.();
        showToast('📎 Arquivo anexado com sucesso!');
    });
    input.value = '';
}
// ── VISUALIZAR ANEXO ─────────────────────────────────────────
export function verAnexo(id) {
    const c = getConta(id);
    if (!c?.anexo)
        return;
    const { nome, tipo, dados } = c.anexo;
    document.getElementById('anexo-modal-titulo').textContent = nome;
    const corpo = document.getElementById('anexo-modal-corpo');
    if (tipo.startsWith('image/')) {
        corpo.innerHTML = `<img src="${dados}" class="preview-img" alt="${nome}">`;
    }
    else if (tipo === 'application/pdf') {
        corpo.innerHTML = `
      <div class="preview-pdf">
        <div class="pdf-icon">📄</div>
        <div>
          <div class="pdf-info">${nome}</div>
          <div class="pdf-size">PDF · clique em Download para abrir</div>
        </div>
      </div>`;
    }
    else {
        corpo.innerHTML = `<p style="padding:16px;color:var(--cinza3)">Tipo de arquivo não suportado para pré-visualização.</p>`;
    }
    document.getElementById('btn-download-anexo').onclick = () => {
        const a = document.createElement('a');
        a.href = dados;
        a.download = nome;
        a.click();
    };
    document.getElementById('modal-anexo-view').classList.add('open');
}
export function closeAnexoModal() {
    document.getElementById('modal-anexo-view').classList.remove('open');
}
// ── Seleção de arquivo no formulário ─────────────────────────
export function onAnexoFormChange(input) {
    if (!input.files?.[0])
        return;
    _processarArquivo(input.files[0], (anexo) => {
        anexoTemp = anexo;
        _atualizarPreviewAnexo(anexo);
    });
}
// ── Helpers privados ──────────────────────────────────────────
function _processarArquivo(file, cb) {
    const reader = new FileReader();
    reader.onload = (e) => {
        cb({ nome: file.name, tipo: file.type, dados: e.target.result });
    };
    reader.readAsDataURL(file);
}
function _atualizarPreviewAnexo(anexo) {
    const area = document.getElementById('anexo-drop-area');
    if (anexo) {
        area.classList.add('tem-arquivo');
        area.innerHTML = `
      <div class="icone">📎</div>
      <div class="nome-arquivo">${anexo.nome}</div>
      <p>Clique para substituir</p>`;
    }
    else {
        area.classList.remove('tem-arquivo');
        area.innerHTML = `
      <div class="icone">📎</div>
      <p>Clique para anexar boleto ou comprovante</p>
      <p style="font-size:10px;margin-top:4px">PDF, JPG ou PNG · máx 5MB</p>`;
    }
}
function _resetForm() {
    ['f-desc', 'f-forn', 'f-cat', 'f-valor', 'f-obs'].forEach(id => {
        document.getElementById(id).value = '';
    });
    document.getElementById('f-venc').value = fmtISO(today);
    _atualizarPreviewAnexo(null);
}
