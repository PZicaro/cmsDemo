// Substitui window.fetch por uma implementação que atende, em memória,
// todas as rotas /api/... que o frontend chama — não existe backend nem
// banco de dados por trás desta demo. Precisa ser importado antes de
// qualquer outra coisa (veja main.jsx), para já interceptar o primeiro fetch.

import { store, resetDemoData } from "./store.js";

const realFetch = window.fetch.bind(window);
const LATENCY_MS = 220;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseTextsFromFormData(formData) {
  const texts = [];
  let i = 0;
  while (formData.has(`texts[${i}][key]`)) {
    texts.push({
      key: formData.get(`texts[${i}][key]`),
      content: formData.get(`texts[${i}][content]`),
      min_characters: formData.get(`texts[${i}][min_characters]`) || null,
      max_characters: formData.get(`texts[${i}][max_characters]`) || null,
    });
    i++;
  }
  return texts;
}

function mapProductForCatalog(p) {
  // Formato usado por ProductCatalog / ProductForm / ProductPreview.
  return p;
}

function mapProductForQueue(p) {
  // Formato "cru" usado por getComponents/components-user, espelhando o
  // relacionamento `variations` do backend real (url_image / emphasis).
  return {
    ...p,
    variations: (p.variants || []).map((v) => ({
      id: v.id,
      label: v.label,
      color: v.color,
      url_image: v.image,
      emphasis: v.isFeatured ? 1 : 0,
    })),
  };
}

const routes = [
  // ---- Autenticação -------------------------------------------------
  {
    method: "POST",
    pattern: /^\/api\/login$/,
    handler: async () => {
      const token = "demo-token-" + Math.random().toString(36).slice(2);
      return json({
        success: true,
        message: "Login realizado com sucesso",
        user: store.user,
        token,
      });
    },
  },
  {
    method: "POST",
    pattern: /^\/api\/register$/,
    handler: async () => {
      return json({ message: "Usuário registrado com sucesso (demo — nada foi persistido)." });
    },
  },
  {
    method: "POST",
    pattern: /^\/api\/forgotpassword$/,
    handler: async () => {
      return json({ message: "Código enviado (demo): use 123456." });
    },
  },
  {
    method: "POST",
    pattern: /^\/api\/verify-code$/,
    handler: async (req) => {
      const body = await req.json();
      if (String(body.code).trim() !== "123456") {
        return json({ message: "Código inválido. Use 123456 nesta demo." }, 422);
      }
      return json({ email: store.user.email });
    },
  },
  {
    method: "POST",
    pattern: /^\/api\/reset-password$/,
    handler: async () => json({ message: "Senha alterada com sucesso (demo)." }),
  },
  {
    method: "GET",
    pattern: /^\/api\/me$/,
    handler: async (req) => {
      const auth = req.headers.get("Authorization");
      if (!auth) return json({ message: "Não autenticado" }, 401);
      return json({ user: store.user });
    },
  },
  {
    method: "POST",
    pattern: /^\/api\/user\/profile$/,
    handler: async (req) => {
      const formData = await req.formData();
      const updated = {
        ...store.user,
        name: formData.get("name") || store.user.name,
        email: formData.get("email") || store.user.email,
      };
      store.user = updated;
      return json({ user: updated });
    },
  },

  // ---- Páginas / Componentes (Customização + Editor) -----------------
  {
    method: "GET",
    pattern: /^\/api\/pages$/,
    handler: async () => {
      const result = store.pages.map((p) => ({
        id: p.id,
        name: p.name,
        components: p.componentIds
          .map((id) => store.findComponent(id))
          .filter(Boolean)
          .map((c) => ({ id: c.id, key: c.key, title: c.title })),
      }));
      return json(result);
    },
  },
  {
    method: "GET",
    pattern: /^\/api\/getComponentById\/(.+)$/,
    handler: async (_req, [id]) => {
      const component = store.findComponent(id);
      if (!component) return json({ message: "Componente não encontrado" }, 404);
      return json({ component, translated: null });
    },
  },
  {
    method: "GET",
    pattern: /^\/api\/getComponents$/,
    handler: async () => {
      return json({
        components: store.componentUpdateLogs,
        products: store.products.map(mapProductForQueue),
      });
    },
  },
  {
    method: "GET",
    pattern: /^\/api\/components\/user\/(.+)$/,
    handler: async () => {
      return json({
        components: store.componentUpdateLogs,
        products: store.products.map(mapProductForQueue),
      });
    },
  },
  {
    method: "POST",
    pattern: /^\/api\/createComponent$/,
    handler: async (req) => {
      const formData = await req.formData();
      const key = formData.get("key");
      const title = formData.get("title");

      const existing = store.findComponentByKeyTitle(key, title);
      const parsedTexts = parseTextsFromFormData(formData);

      if (existing) {
        const mergedTexts = existing.texts.map((t) => {
          const incoming = parsedTexts.find((pt) => pt.key === t.key);
          return incoming ? { ...t, content: incoming.content } : t;
        });

        // textos novos que não existiam antes (ex.: adicionados no editor)
        parsedTexts.forEach((pt) => {
          if (!mergedTexts.find((t) => t.key === pt.key)) {
            mergedTexts.push({
              id: store.nextTextId(),
              key: pt.key,
              content: pt.content,
              min_characters: pt.min_characters,
              max_characters: pt.max_characters,
            });
          }
        });

        const updated = store.updateComponent(existing.id, { texts: mergedTexts });
        return json({ success: true, component: updated });
      }

      return json({ success: true, message: "Componente salvo (demo)." });
    },
  },
  {
    method: "PUT",
    pattern: /^\/api\/updateComponents\/(.+)$/,
    handler: async (req, [componentId]) => {
      const body = await req.json();
      store.updateComponentLogStatus(componentId, body.status, body.comment);
      return json({ success: true });
    },
  },

  // ---- Produtos --------------------------------------------------------
  {
    method: "GET",
    pattern: /^\/api\/products\/(.+)$/,
    handler: async (_req, [id]) => {
      const p = store.findProduct(id);
      if (!p) return json({ message: "Produto não encontrado" }, 404);
      return json(mapProductForCatalog(p));
    },
  },
  {
    method: "GET",
    pattern: /^\/api\/products$/,
    handler: async () => json({ data: store.products.map(mapProductForCatalog) }),
  },
  {
    method: "POST",
    pattern: /^\/api\/postProducts$/,
    handler: async (req) => {
      const formData = await req.formData();

      const variants = [];
      let i = 0;
      while (formData.has(`variants[${i}][label]`)) {
        variants.push({
          id: Date.now() + i,
          label: formData.get(`variants[${i}][label]`),
          color: formData.get(`variants[${i}][color]`),
          image: null,
          isFeatured: formData.get(`variants[${i}][isFeatured]`) === "1",
        });
        i++;
      }

      const specs = [];
      let s = 0;
      while (formData.has(`specs[${s}][label]`)) {
        const label = formData.get(`specs[${s}][label]`);
        const value = formData.get(`specs[${s}][value]`);
        if (label) specs.push({ label, value });
        s++;
      }

      const isUpdate = formData.get("action") === "update";
      const lastId = formData.get("last_product_id");

      const productData = {
        id: isUpdate && lastId ? Number(lastId) : store.nextProductId(),
        title: formData.get("title") || "Novo produto",
        tagline: formData.get("tagline") || "",
        brand: formData.get("brand") || "",
        category: formData.get("category") || "",
        volume: formData.get("volume") || "",
        description: formData.get("description") || "",
        language: formData.get("language") || "pt-br",
        status: "pending",
        usage: (() => {
          try {
            return JSON.parse(formData.get("usage") || "[]");
          } catch {
            return [];
          }
        })(),
        specs,
        variants,
        created_at: new Date().toISOString(),
      };

      store.upsertProduct(productData);
      return json({ success: true, product: productData });
    },
  },
  {
    method: "PUT",
    pattern: /^\/api\/updateProducts\/(.+)$/,
    handler: async (req, [id]) => {
      const body = await req.json();
      const updated = store.updateProductStatus(id, body.status);
      return json({ success: true, log: { created_at: new Date().toISOString() }, product: updated });
    },
  },
  {
    method: "GET",
    pattern: /^\/api\/test$/,
    handler: async () => json({ status: true, message: "API mockada funcionando 🚀" }),
  },
];

function matchRoute(method, pathname) {
  for (const route of routes) {
    if (route.method !== method) continue;
    const match = pathname.match(route.pattern);
    if (match) return { route, params: match.slice(1) };
  }
  return null;
}

window.fetch = async function mockedFetch(input, init = {}) {
  const url = typeof input === "string" ? input : input.url;
  const method = (init.method || "GET").toUpperCase();

  let pathname;
  try {
    pathname = new URL(url, window.location.origin).pathname;
  } catch {
    pathname = url;
  }

  if (!pathname.startsWith("/api/")) {
    return realFetch(input, init);
  }

  const match = matchRoute(method, pathname);

  await delay(LATENCY_MS);

  if (!match) {
    console.warn("[demo mock] rota não implementada:", method, pathname);
    return json({ message: "Rota de demo não implementada: " + pathname }, 404);
  }

  const request = new Request(url, init);

  try {
    return await match.route.handler(request, match.params);
  } catch (err) {
    console.error("[demo mock] erro ao processar", method, pathname, err);
    return json({ message: "Erro interno da demo" }, 500);
  }
};

window.__nimbusDemoReset = resetDemoData;
