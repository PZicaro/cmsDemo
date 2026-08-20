// Camada de persistência da demo: guarda o estado (páginas, componentes,
// produtos, fila de análise) no localStorage, para que edições sobrevivam
// aos reloads que o app dispara depois de salvar. Sem isso, cada "Salvar"
// pareceria não ter feito nada, já que o app recarrega a página inteira.

import * as seed from "./db.js";

const STORAGE_KEY = "nimbus-casa-demo-db-v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // localStorage indisponível ou corrompido: cai para o seed.
  }

  return {
    components: structuredClone(seed.components),
    pages: structuredClone(seed.pages),
    componentUpdateLogs: structuredClone(seed.componentUpdateLogs),
    products: structuredClone(seed.products),
    user: structuredClone(seed.demoUser),
  };
}

const state = loadState();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Espaço esgotado ou modo privado: a demo continua funcionando em memória.
  }
}

export function resetDemoData() {
  localStorage.removeItem(STORAGE_KEY);
  window.location.reload();
}

export const store = {
  get user() {
    return state.user;
  },
  set user(value) {
    state.user = value;
    persist();
  },

  get pages() {
    return state.pages;
  },

  get components() {
    return state.components;
  },

  get products() {
    return state.products;
  },

  get componentUpdateLogs() {
    return state.componentUpdateLogs;
  },

  findComponent(id) {
    return state.components.find((c) => String(c.id) === String(id)) || null;
  },

  findComponentByKeyTitle(key, title) {
    return (
      state.components.find((c) => c.key === key && c.title === title) ||
      state.components.find((c) => c.key === key) ||
      null
    );
  },

  updateComponent(id, patch) {
    const idx = state.components.findIndex((c) => String(c.id) === String(id));
    if (idx === -1) return null;
    state.components[idx] = { ...state.components[idx], ...patch };
    persist();
    return state.components[idx];
  },

  findProduct(id) {
    return state.products.find((p) => String(p.id) === String(id)) || null;
  },

  upsertProduct(product) {
    const idx = state.products.findIndex((p) => String(p.id) === String(product.id));
    if (idx === -1) {
      state.products.push(product);
    } else {
      state.products[idx] = { ...state.products[idx], ...product };
    }
    persist();
    return product;
  },

  updateProductStatus(id, status) {
    const idx = state.products.findIndex((p) => String(p.id) === String(id));
    if (idx === -1) return null;
    state.products[idx] = { ...state.products[idx], status };
    persist();
    return state.products[idx];
  },

  updateComponentLogStatus(componentId, status, comment) {
    const log = state.componentUpdateLogs.find(
      (l) => String(l.component.id) === String(componentId)
    );
    if (log) {
      log.status = status;
      if (comment) {
        log.log_update = { created_at: new Date().toISOString(), observation: comment, description: comment };
      }
    }
    persist();
    return log;
  },

  nextProductId() {
    return Math.max(0, ...state.products.map((p) => Number(p.id) || 0)) + 1;
  },

  nextComponentId() {
    return Math.max(0, ...state.components.map((c) => Number(c.id) || 0)) + 1;
  },

  nextTextId() {
    const all = state.components.flatMap((c) => c.texts.map((t) => Number(t.id) || 0));
    return Math.max(1000, ...all) + 1;
  },
};
