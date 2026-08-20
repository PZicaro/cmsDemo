// Banco de dados fictício em memória para a demo "Nimbus Casa".
// Não depende de backend nem de banco de dados real — tudo vive aqui,
// é perdido ao recarregar a página, e isso é intencional (é uma demo).

let nextTextId = 1000;
let nextComponentLogId = 5000;
let nextProductId = 100;

const text = (key, html, extra = {}) => ({
  id: nextTextId++,
  key,
  content: html,
  min_characters: extra.min_characters ?? null,
  max_characters: extra.max_characters ?? null,
});

export const demoUser = {
  id: 1,
  name: "Ana Souza",
  email: "demo@nimbuscasa.com",
  image_url: null,
  is_active: 1,
  role: "admin",
  created_at: "2026-01-10T12:00:00.000Z",
  updated_at: "2026-01-10T12:00:00.000Z",
};

// ---------------------------------------------------------------------------
// Páginas + Componentes (Customização / Editor de Conteúdo)
// ---------------------------------------------------------------------------

export const components = [
  {
    id: 1,
    key: "banner",
    title: "Banner Principal",
    texts: [
      text("title", "<p>Nimbus Casa</p>"),
      text("subtitle", "<p>Objetos que trazem calma para o seu espaço.</p>"),
      text("cta", "<p>Ver coleção</p>"),
    ],
    assets: [],
  },
  {
    id: 2,
    key: "featured_products",
    title: "Produtos em Destaque",
    texts: [
      text("eyebrow", "<p>Selecionados a dedo</p>"),
      text("title", "<p>Destaques da semana</p>"),
      text("product1_name", "<p>Vela Bruma — Sândalo</p>"),
      text("product1_price", "<p>R$ 89,90</p>"),
      text("product2_name", "<p>Vaso Terra — Terracota</p>"),
      text("product2_price", "<p>R$ 129,00</p>"),
      text("product3_name", "<p>Manta Alma — Cru</p>"),
      text("product3_price", "<p>R$ 219,00</p>"),
      text("product4_name", "<p>Kit Suculentas Nimbus</p>"),
      text("product4_price", "<p>R$ 74,90</p>"),
    ],
    assets: [],
  },
  {
    id: 3,
    key: "categories",
    title: "Categorias",
    texts: [
      text("title", "<p>Explore por categoria</p>"),
      text("cat1_title", "<p>Velas & Aromas</p>"),
      text("cat2_title", "<p>Cerâmica</p>"),
      text("cat3_title", "<p>Têxteis</p>"),
      text("cat4_title", "<p>Plantas & Vasos</p>"),
    ],
    assets: [],
  },
  {
    id: 4,
    key: "card",
    title: "Faixa Promocional",
    texts: [
      text(
        "text",
        "<p><strong>Frete grátis</strong> em compras acima de R$ 250. Entrega para todo o Brasil em até 7 dias úteis.</p>"
      ),
    ],
    assets: [],
  },
  {
    id: 5,
    key: "testimonials",
    title: "Depoimentos",
    texts: [
      text("card1_title", "<p>Camila R.</p>"),
      text(
        "card1_desc",
        "<p>Cheguei achando que era só mais uma loja de decoração, mas os produtos têm outra qualidade. A vela de sândalo virou ritual aqui em casa.</p>"
      ),
      text("card2_title", "<p>Diego M.</p>"),
      text(
        "card2_desc",
        "<p>Comprei o vaso terracota e chegou embalado com muito cuidado. Já é o terceiro pedido este ano.</p>"
      ),
      text("card3_title", "<p>Laura F.</p>"),
      text(
        "card3_desc",
        "<p>Atendimento rápido e a manta de linho é ainda mais bonita pessoalmente. Recomendo de olhos fechados.</p>"
      ),
    ],
    assets: [],
  },
  {
    id: 6,
    key: "card",
    title: "Nossa História",
    texts: [
      text(
        "text",
        "<p>A Nimbus Casa nasceu em 2021 de uma pergunta simples: por que os objetos do dia a dia não podem trazer mais calma? Trabalhamos com pequenos ateliês parceiros para transformar cerâmica, linho e cera em peças que ficam bem em qualquer canto da casa.</p>"
      ),
    ],
    assets: [],
  },
  {
    id: 7,
    key: "store_values",
    title: "Missão, Visão e Valores",
    texts: [
      text("mission_title", "<p>Levar calma e intenção para dentro de casa através de objetos bem feitos.</p>"),
      text("mission_card1", "<p>Curadoria cuidadosa de cada peça da coleção.</p>"),
      text("mission_card2", "<p>Parcerias diretas com ateliês locais.</p>"),
      text("vision_title", "<p>Ser a primeira lembrança quando alguém pensa em presentear com afeto.</p>"),
      text("vision_card1", "<p>Expandir para novas cidades até 2027.</p>"),
      text("vision_card2", "<p>Lançar uma linha própria de cerâmica.</p>"),
      text("values_title", "<p>Simplicidade, origem conhecida e durabilidade acima de tudo.</p>"),
      text("values_card1", "<p>Materiais naturais, sempre que possível.</p>"),
      text("values_card2", "<p>Transparência sobre quem faz cada peça.</p>"),
    ],
    assets: [],
  },
  {
    id: 8,
    key: "card",
    title: "Introdução do Contato",
    texts: [
      text(
        "text",
        "<p>Ficou com alguma dúvida sobre um pedido ou quer sugerir uma parceria? Fale com a gente — respondemos em até 1 dia útil.</p>"
      ),
    ],
    assets: [],
  },
  {
    id: 9,
    key: "newsletter",
    title: "Assinatura da Newsletter",
    texts: [
      text("title", "<p>Receba novidades da coleção</p>"),
      text("subtitle", "<p>Sem spam — só lançamentos e ofertas ocasionais.</p>"),
      text("cta", "<p>Quero receber</p>"),
    ],
    assets: [],
  },
];

export const pages = [
  { id: 1, name: "Home", componentIds: [1, 2, 3] },
  { id: 2, name: "Loja", componentIds: [4, 5] },
  { id: 3, name: "Sobre", componentIds: [6, 7] },
  { id: 4, name: "Contato", componentIds: [8, 9] },
];

export function getComponentById(id) {
  return components.find((c) => String(c.id) === String(id)) || null;
}

// Log de atualização simulado, usado tanto pela fila de análise quanto pelo histórico.
export const componentUpdateLogs = [
  {
    id: nextComponentLogId++,
    title: "Novo texto do Banner Principal",
    description: "Ajuste no título e subtítulo da home para a campanha de outono.",
    status: "pending",
    created_at: "2026-08-14T10:00:00.000Z",
    user: { name: "Ana Souza" },
    component: { id: 1, title: "Banner Principal" },
    log_update: null,
  },
  {
    id: nextComponentLogId++,
    title: "Nova faixa promocional",
    description: "Atualização do texto de frete grátis para o novo valor mínimo.",
    status: "in_production",
    created_at: "2026-08-10T15:30:00.000Z",
    user: { name: "Ana Souza" },
    component: { id: 4, title: "Faixa Promocional" },
    log_update: { created_at: "2026-08-10T16:00:00.000Z" },
  },
  {
    id: nextComponentLogId++,
    title: "Novos depoimentos",
    description: "Troca dos três depoimentos da página Loja.",
    status: "rejected",
    created_at: "2026-08-05T09:15:00.000Z",
    user: { name: "Ana Souza" },
    component: { id: 5, title: "Depoimentos" },
    log_update: {
      created_at: "2026-08-06T11:00:00.000Z",
      observation: "Falta autorização de uso da imagem de uma das clientes citadas.",
      description: "Falta autorização de uso da imagem de uma das clientes citadas.",
    },
  },
];

// ---------------------------------------------------------------------------
// Produtos (Catálogo)
// ---------------------------------------------------------------------------

function product(data) {
  return {
    id: nextProductId++,
    status: "in_production",
    language: "pt-br",
    created_at: "2026-07-20T12:00:00.000Z",
    usage: [{ label: "Como usar", content: "<p>Instruções de uso do produto.</p>" }],
    specs: [],
    description: "",
    ...data,
  };
}

export const products = [
  product({
    title: "Vela Aromática Bruma",
    volume: "200g",
    tagline: "Aroma que acalma o ambiente",
    category: "Velas & Aromas",
    brand: "Bruma",
    description: "Vela artesanal em cera de soja com pavio de algodão, queima limpa por até 40 horas.",
    specs: [
      { value: "40h", label: "Queima" },
      { value: 3, label: "Aromas" },
    ],
    variants: [
      { id: 1, label: "Lavanda", color: "#8B7EC8", image: "/cms/products/vela.svg", isFeatured: true },
      { id: 2, label: "Sândalo", color: "#B08968", image: "/cms/products/vela.svg", isFeatured: false },
      { id: 3, label: "Âmbar", color: "#C97C4F", image: "/cms/products/vela.svg", isFeatured: false },
    ],
  }),
  product({
    title: "Vela Aromática Bruma",
    volume: "400g",
    tagline: "Aroma que acalma o ambiente",
    category: "Velas & Aromas",
    brand: "Bruma",
    description: "Versão grande da vela best-seller, ideal para salas amplas.",
    specs: [
      { value: "70h", label: "Queima" },
      { value: 3, label: "Aromas" },
    ],
    variants: [
      { id: 4, label: "Lavanda", color: "#8B7EC8", image: "/cms/products/vela.svg", isFeatured: true },
      { id: 5, label: "Âmbar", color: "#C97C4F", image: "/cms/products/vela.svg", isFeatured: false },
    ],
  }),
  product({
    title: "Vaso de Cerâmica Terra",
    volume: "P",
    tagline: "Formas orgânicas para plantas e flores",
    category: "Cerâmica",
    brand: "Terra",
    description: "Peça torneada à mão, cada unidade é levemente diferente da outra.",
    specs: [
      { value: "12cm", label: "Altura" },
      { value: 1, label: "Peça única" },
    ],
    variants: [
      { id: 6, label: "Terracota", color: "#C4623B", image: "/cms/products/vaso.svg", isFeatured: true },
      { id: 7, label: "Areia", color: "#D9C7A8", image: "/cms/products/vaso.svg", isFeatured: false },
      { id: 8, label: "Musgo", color: "#8A9A78", image: "/cms/products/vaso.svg", isFeatured: false },
    ],
  }),
  product({
    title: "Vaso de Cerâmica Terra",
    volume: "G",
    tagline: "Formas orgânicas para plantas e flores",
    category: "Cerâmica",
    brand: "Terra",
    description: "Versão grande, ótima para plantas de porte médio como costela-de-adão.",
    specs: [
      { value: "24cm", label: "Altura" },
      { value: 1, label: "Peça única" },
    ],
    variants: [
      { id: 9, label: "Terracota", color: "#C4623B", image: "/cms/products/vaso.svg", isFeatured: true },
      { id: 10, label: "Musgo", color: "#8A9A78", image: "/cms/products/vaso.svg", isFeatured: false },
    ],
  }),
  product({
    title: "Manta de Linho Alma",
    volume: "Único",
    tagline: "Textura natural para dias de inverno",
    category: "Têxteis",
    brand: "Alma",
    description: "100% linho lavado, macia desde o primeiro uso, cai muito bem no sofá ou na cama.",
    specs: [
      { value: "130x180", label: "Tamanho (cm)" },
      { value: "100%", label: "Linho" },
    ],
    variants: [
      { id: 11, label: "Cru", color: "#E8DFCF", image: "/cms/products/manta.svg", isFeatured: true },
      { id: 12, label: "Grafite", color: "#4A4540", image: "/cms/products/manta.svg", isFeatured: false },
      { id: 13, label: "Terracota", color: "#C4623B", image: "/cms/products/manta.svg", isFeatured: false },
    ],
  }),
  product({
    title: "Almofada Bruma",
    volume: "45x45",
    tagline: "Conforto com identidade",
    category: "Têxteis",
    brand: "Bruma",
    description: "Capa em algodão encorpado com enchimento de fibra siliconada antialérgica.",
    specs: [{ value: "45x45", label: "Tamanho (cm)" }],
    variants: [
      { id: 14, label: "Musgo", color: "#8A9A78", image: "/cms/products/almofada.svg", isFeatured: true },
      { id: 15, label: "Grafite", color: "#4A4540", image: "/cms/products/almofada.svg", isFeatured: false },
    ],
  }),
  product({
    title: "Kit Suculentas Nimbus",
    volume: "Trio",
    tagline: "Verde que cabe em qualquer canto",
    category: "Plantas & Vasos",
    brand: "Nimbus",
    description: "Três suculentas de fácil cuidado em vasinhos de cerâmica de 8cm.",
    specs: [
      { value: 3, label: "Mudas" },
      { value: "8cm", label: "Vaso" },
    ],
    status: "pending",
    variants: [{ id: 16, label: "Trio Sortido", color: "#6B8E4E", image: "/cms/products/suculentas.svg", isFeatured: true }],
  }),
  product({
    title: "Difusor de Aromas Nimbus",
    volume: "250ml",
    tagline: "Perfume contínuo, sem chama",
    category: "Velas & Aromas",
    brand: "Nimbus",
    description: "Difusor de varetas com essência autoral, dura em média 60 dias.",
    specs: [
      { value: "60 dias", label: "Duração" },
      { value: 2, label: "Aromas" },
    ],
    variants: [
      { id: 17, label: "Capim-limão", color: "#A3B86C", image: "/cms/products/difusor.svg", isFeatured: true },
      { id: 18, label: "Madeira", color: "#8B6B4A", image: "/cms/products/difusor.svg", isFeatured: false },
    ],
  }),
  product({
    title: "Cesto Organizador Terra",
    volume: "M",
    tagline: "Fibra natural trançada à mão",
    category: "Cerâmica",
    brand: "Terra",
    description: "Cesto em fibra de bananeira, ótimo para plantas, mantas ou revistas.",
    status: "rejected",
    specs: [{ value: "30cm", label: "Diâmetro" }],
    variants: [{ id: 19, label: "Natural", color: "#C9A876", image: "/cms/products/cesto.svg", isFeatured: true }],
  }),
];
