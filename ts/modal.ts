// ============================================================
//  modal.ts – Modais de cadastro, edição e visualização de anexo
//  FinControl · Paloma Ferreira
// ============================================================

import { today, fmtISO, addConta, nextId, setNextId, getConta, updateConta } from './data.js';
import type { TipoConta, Conta } from './data.js';
import { showToast } from './utils.js';

export interface Anexo {
  nome:  string;
  tipo:  string;
  dados: string;
}

let modalTipo:   TipoConta       = 'pagar';
let editandoId:  number | null   = null;
let onSaveCb:    (() => void) | null = null;
let anexoTemp:   Anexo | null    = null;
let inputAnexoId: number | null  = null;

export function onSaveCallback(fn: () => void): void {
  onSaveCb = fn;
}

// ── MODAL CADASTRO / EDIÇÃO ───────────────────────────────────
export function openModal(): void {
  editandoId = null;
  anexoTemp  = null;
  _resetForm();
  (document.getElementById('modal-title') as HTMLElement).textContent = '✨ Nova Conta';
  (document.getElementById('btn-salvar')  as HTMLElement).textContent = '✨ Salvar Conta';
  document.getElementById('modal-overlay')!.classList.add('open');
  setTipo('pagar');
}

export function abrirEditar(id: number): void {
  const c = getConta(id);
  if (!c) return;
  editandoId = id;
  anexoTemp  = null;

  (document.getElementById('modal-title') as HTMLElement).textContent = '✏️ Editar Conta';
  (document.getElementById('btn-salvar')  as HTMLElement).textContent = '✏️ Salvar Alterações';
  document.getElementById('modal-overlay')!.classList.add('open');

  setTipo(c.tipo);
  (document.getElementById('tab-pagar')   as HTMLButtonElement).disabled = true;
  (document.getElementById('tab-receber') as HTMLButtonElement).disabled = true;

  (document.getElementById('f-desc')  as HTMLInputElement).value  = c.desc;
  (document.getElementById('f-forn')  as HTMLInputElement).value  = c.forn;
  (document.getElementById('f-cat')   as HTMLInputElement).value  = c.cat;
  (document.getElementById('f-venc')  as HTMLInputElement).value  = c.venc;
  (document.getElementById('f-valor') as HTMLInputElement).value  = String(c.valor);
  (document.getElementById('f-obs')   as HTMLInputElement).value  = c.obs ?? '';

  _atualizarPreviewAnexo(c.anexo);
}

export function closeModal(): void {
  document.getElementById('modal-overlay')!.classList.remove('open');
  (document.getElementById('tab-pagar')   as HTMLButtonElement).disabled = false;
  (document.getElementById('tab-receber') as HTMLButtonElement).disabled = false;
  editandoId = null;
  anexoTemp  = null;
  _resetForm();
}

export function closeModalOutside(e: MouseEvent): void {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
}

export function setTipo(t: TipoConta): void {
  modalTipo = t;
  document.getElementById('tab-pagar')!.classList.toggle('active',   t === 'pagar');
  document.getElementById('tab-receber')!.classList.toggle('active', t === 'receber');
  (document.getElementById('lbl-forn') as HTMLElement).textContent       = t === 'pagar' ? 'Fornecedor *' : 'Cliente *';
  (document.getElementById('f-forn')   as HTMLInputElement).placeholder  = t === 'pagar' ? 'Nome do fornecedor' : 'Nome do cliente';
}

export function salvarConta(): void {
  const desc  = (document.getElementById('f-desc')  as HTMLInputElement).value.trim();
  const forn  = (document.getElementById('f-forn')  as HTMLInputElement).value.trim();
  const cat   = (document.getElementById('f-cat')   as HTMLInputElement).value;
  const venc  = (document.getElementById('f-venc')  as HTMLInputElement).value;
  const valor = parseFloat((document.getElementById('f-valor') as HTMLInputElement).value);
  const obs   = (document.getElementById('f-obs')   as HTMLInputElement).value.trim();

  if (!desc || !forn || !cat || !venc || !valor || valor <= 0) {
    showToast('⚠️ Preencha todos os campos obrigatórios!');
    return;
  }

  if (editandoId !== null) {
    const c = getConta(editandoId);
    const novoAnexo = anexoTemp !== null ? anexoTemp : c?.anexo ?? null;
    updateConta(editandoId, { desc, forn, cat, venc, valor, obs, anexo: novoAnexo });
    showToast(`✏️ "${desc}" atualizada com sucesso!`);
  } else {
    const novaConta: Conta = {
      id:     nextId,
      tipo:   modalTipo,
      desc, forn, cat, venc, valor, obs,
      status: 'Pendente',
      anexo:  anexoTemp,
    };
    addConta(novaConta);
    setNextId(nextId + 1);
    showToast(`✨ "${desc}" cadastrada com sucesso!`);
  }

  closeModal();
  onSaveCb?.();
}

// ── ANEXO direto da tabela ────────────────────────────────────
export function abrirAnexo(id: number): void {
  inputAnexoId = id;
  (document.getElementById('input-anexo-tabela') as HTMLInputElement).click();
}

export function onAnexoTabelaChange(input: HTMLInputElement): void {
  if (!input.files?.[0] || inputAnexoId === null) return;
  _processarArquivo(input.files[0], (anexo) => {
    updateConta(inputAnexoId!, { anexo });
    onSaveCb?.();
    showToast('📎 Arquivo anexado com sucesso!');
  });
  input.value = '';
}

// ── VISUALIZAR ANEXO ─────────────────────────────────────────
export function verAnexo(id: number): void {
  const c = getConta(id);
  if (!c?.anexo) return;
  const { nome, tipo, dados } = c.anexo as Anexo;

  (document.getElementById('anexo-modal-titulo') as HTMLElement).textContent = nome;
  const corpo = document.getElementById('anexo-modal-corpo') as HTMLElement;

  if (tipo.startsWith('image/')) {
    corpo.innerHTML = `<img src="${dados}" class="preview-img" alt="${nome}">`;
  } else if (tipo === 'application/pdf') {
    corpo.innerHTML = `
      <div class="preview-pdf">
        <div class="pdf-icon">📄</div>
        <div>
          <div class="pdf-info">${nome}</div>
          <div class="pdf-size">PDF · clique em Download para abrir</div>
        </div>
      </div>`;
  } else {
    corpo.innerHTML = `<p style="padding:16px;color:var(--cinza3)">Tipo de arquivo não suportado para pré-visualização.</p>`;
  }

  (document.getElementById('btn-download-anexo') as HTMLElement).onclick = () => {
    const a = document.createElement('a');
    a.href     = dados;
    a.download = nome;
    a.click();
  };
  document.getElementById('modal-anexo-view')!.classList.add('open');
}

export function closeAnexoModal(): void {
  document.getElementById('modal-anexo-view')!.classList.remove('open');
}

// ── Seleção de arquivo no formulário ─────────────────────────
export function onAnexoFormChange(input: HTMLInputElement): void {
  if (!input.files?.[0]) return;
  _processarArquivo(input.files[0], (anexo) => {
    anexoTemp = anexo;
    _atualizarPreviewAnexo(anexo);
  });
}

// ── Helpers privados ──────────────────────────────────────────
function _processarArquivo(file: File, cb: (anexo: Anexo) => void): void {
  const reader = new FileReader();
  reader.onload = (e) => {
    cb({ nome: file.name, tipo: file.type, dados: e.target!.result as string });
  };
  reader.readAsDataURL(file);
}

function _atualizarPreviewAnexo(anexo: Anexo | null): void {
  const area = document.getElementById('anexo-drop-area') as HTMLElement;
  if (anexo) {
    area.classList.add('tem-arquivo');
    area.innerHTML = `
      <div class="icone">📎</div>
      <div class="nome-arquivo">${anexo.nome}</div>
      <p>Clique para substituir</p>`;
  } else {
    area.classList.remove('tem-arquivo');
    area.innerHTML = `
      <div class="icone">📎</div>
      <p>Clique para anexar boleto ou comprovante</p>
      <p style="font-size:10px;margin-top:4px">PDF, JPG ou PNG · máx 5MB</p>`;
  }
}

function _resetForm(): void {
  ['f-desc', 'f-forn', 'f-cat', 'f-valor', 'f-obs'].forEach(id => {
    (document.getElementById(id) as HTMLInputElement).value = '';
  });
  (document.getElementById('f-venc') as HTMLInputElement).value = fmtISO(today);
  _atualizarPreviewAnexo(null);
}