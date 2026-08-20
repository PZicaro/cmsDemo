import React from "react";
import { ShoppingBag, Leaf, Mail, Star } from "lucide-react";

// Preview ao vivo dos componentes da loja fictícia "Nimbus Casa".
// As "fotos" são ilustrações SVG próprias em /public/products — nada de
// fotos reais nem de chamadas externas, então continua 100% offline.

const CATEGORY_IMAGES = {
  "velas & aromas": "/cms/products/vela.svg",
  "cerâmica": "/cms/products/vaso.svg",
  "têxteis": "/cms/products/manta.svg",
  "plantas & vasos": "/cms/products/suculentas.svg",
};

const FEATURED_IMAGES = [
  "/cms/products/vela.svg",
  "/cms/products/vaso.svg",
  "/cms/products/manta.svg",
  "/cms/products/suculentas.svg",
];

const AVATAR_COLORS = ["#5B5BD6", "#30A46C", "#F1A10D"];

// Avatar gerado na hora (iniciais + cor), como imagem de verdade (data URI),
// sem depender de foto de ninguém.
function avatarDataUri(name, color) {
  const initials = name
    .replace(/<[^>]+>/g, "")
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80">
    <rect width="80" height="80" rx="40" fill="${color}"/>
    <text x="40" y="47" font-family="Inter, sans-serif" font-size="28" font-weight="700" fill="#FFFFFF" text-anchor="middle">${initials}</text>
  </svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function ComponentPreview({ componentData, texts }) {
  const items = componentData?.texts || [];

  const getByKey = (key) => items.find((t) => t.key === key);

  const getText = (keyOrTextObj, fallback = "") => {
    const textObj =
      typeof keyOrTextObj === "string" ? getByKey(keyOrTextObj) : keyOrTextObj;

    if (!textObj) return fallback;

    return texts?.[textObj.id] ?? textObj.content ?? fallback;
  };

  // Para rótulos curtos (botões, badges) o conteúdo vem como HTML do editor
  // rico (ex.: "<p>Ver coleção</p>") — aqui só queremos o texto puro.
  const getPlainText = (keyOrTextObj, fallback = "") =>
    getText(keyOrTextObj, fallback)
      .replace(/<[^>]+>/g, "")
      .trim() || fallback;

  const HeroBanner = () => (
    <div className="relative rounded-2xl overflow-hidden border border-dark/10 shadow-sm">
      <div className="absolute top-0 left-0 w-full flex justify-between items-center px-8 py-4 z-10 text-white">
        <span className="font-nobel text-lg tracking-wide">Nimbus Casa</span>
        <div className="hidden md:flex gap-5 text-xs font-semibold uppercase tracking-widest">
          <span>Loja</span>
          <span>Categorias</span>
          <span>Sobre</span>
          <span>Contato</span>
        </div>
        <ShoppingBag className="w-5 h-5" />
      </div>

      <div
        className="w-full min-h-[420px] flex items-center px-8 md:px-14 py-16 gap-10"
        style={{
          background:
            "radial-gradient(circle at 15% 20%, #7D7DE0 0%, #5B5BD6 45%, #3232A6 100%)",
        }}
      >
        <div className="max-w-md text-white">
          <h1
            className="text-4xl md:text-5xl font-nobel leading-tight mb-4"
            dangerouslySetInnerHTML={{ __html: getText("title", "Nimbus Casa") }}
          />
          <p
            className="text-sm md:text-base opacity-90 mb-6"
            dangerouslySetInnerHTML={{
              __html: getText("subtitle", "Objetos que trazem calma para o seu espaço."),
            }}
          />
          <span className="inline-block bg-white text-primary font-bold text-sm px-6 py-2.5 rounded-full">
            {getPlainText("cta", "Ver coleção")}
          </span>
        </div>

        <img
          src="/cms/products/hero-still-life.svg"
          alt="Composição decorativa com vaso, planta e vela"
          className="hidden md:block w-64 h-64 shrink-0 drop-shadow-2xl ml-auto"
        />
      </div>
    </div>
  );

  const FeaturedProducts = () => {
    const products = [1, 2, 3, 4]
      .map((n) => ({
        name: getByKey(`product${n}_name`),
        price: getByKey(`product${n}_price`),
      }))
      .filter((p) => p.name);

    return (
      <div className="bg-white rounded-2xl border border-dark/10 shadow-sm p-8">
        <p
          className="text-xs font-bold uppercase tracking-widest text-primary mb-1"
          dangerouslySetInnerHTML={{ __html: getText("eyebrow", "Selecionados a dedo") }}
        />
        <h2
          className="text-2xl font-nobel mb-6"
          dangerouslySetInnerHTML={{ __html: getText("title", "Destaques da semana") }}
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((p, i) => (
            <div
              key={i}
              className="rounded-xl overflow-hidden border border-dark/10 hover:shadow-md transition-shadow"
            >
              <img
                src={FEATURED_IMAGES[i % FEATURED_IMAGES.length]}
                alt=""
                className="h-28 w-full object-cover"
              />
              <div className="p-3">
                <p
                  className="text-sm font-semibold text-dark leading-snug"
                  dangerouslySetInnerHTML={{ __html: getText(p.name) }}
                />
                <p
                  className="text-xs text-primary font-bold mt-1"
                  dangerouslySetInnerHTML={{ __html: getText(p.price) }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const CategoryGrid = () => {
    const cats = [1, 2, 3, 4]
      .map((n) => getByKey(`cat${n}_title`))
      .filter(Boolean);

    return (
      <div className="bg-white rounded-2xl border border-dark/10 shadow-sm p-8">
        <h2
          className="text-2xl font-nobel mb-6"
          dangerouslySetInnerHTML={{ __html: getText("title", "Explore por categoria") }}
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cats.map((c, i) => {
            const label = getText(c).replace(/<[^>]+>/g, "").trim();
            const image = CATEGORY_IMAGES[label.toLowerCase()] || FEATURED_IMAGES[i % FEATURED_IMAGES.length];

            return (
              <div
                key={i}
                className="rounded-xl overflow-hidden border border-dark/10 group cursor-default"
              >
                <div className="relative h-24">
                  <img src={image} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-dark/25 group-hover:bg-dark/10 transition-colors" />
                </div>
                <span
                  className="block text-center text-sm font-semibold text-dark py-3 bg-surface"
                  dangerouslySetInnerHTML={{ __html: getText(c) }}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const CardPreview = () => (
    <div className="bg-white rounded-2xl border border-dark/10 shadow-sm p-8">
      {items.map((t) => (
        <div
          key={t.id}
          className="text-sm text-dark/80 leading-relaxed [&_strong]:text-dark [&_strong]:font-bold"
          dangerouslySetInnerHTML={{ __html: getText(t) }}
        />
      ))}
    </div>
  );

  const Testimonials = () => {
    const cards = [1, 2, 3].map((n) => ({
      title: getByKey(`card${n}_title`),
      desc: getByKey(`card${n}_desc`),
    }));

    return (
      <div
        className="w-full rounded-2xl p-10"
        style={{ background: "linear-gradient(120deg, #5B5BD6, #30A46C)" }}
      >
        <div className="grid md:grid-cols-3 gap-6">
          {cards.map((c, i) => {
            const name = getText(c.title, `Cliente ${i + 1}`);
            return (
              <div
                key={i}
                className="bg-white/15 backdrop-blur-md rounded-2xl p-6 shadow-lg border border-white/20 relative"
              >
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-white text-white" />
                  ))}
                </div>
                <p
                  className="text-sm text-white/95 leading-relaxed mb-4"
                  dangerouslySetInnerHTML={{ __html: getText(c.desc) }}
                />
                <div className="flex items-center gap-2.5">
                  <img
                    src={avatarDataUri(name, AVATAR_COLORS[i % AVATAR_COLORS.length])}
                    alt=""
                    className="w-8 h-8 rounded-full shrink-0"
                  />
                  <p
                    className="text-xs font-bold text-white uppercase tracking-widest"
                    dangerouslySetInnerHTML={{ __html: getText(c.title) }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const StoreValues = () => {
    const [activeTab, setActiveTab] = React.useState("mission");

    const TAB_LABEL = { mission: "Missão", vision: "Visão", values: "Valores" };
    const titleText = getByKey(`${activeTab}_title`);
    const card1 = getByKey(`${activeTab}_card1`);
    const card2 = getByKey(`${activeTab}_card2`);

    return (
      <div
        className="w-full rounded-2xl p-10 text-white"
        style={{ background: "linear-gradient(120deg, #27272A, #18181B)" }}
      >
        <div className="flex justify-center mb-8">
          <div className="bg-white/90 text-dark rounded-full flex overflow-hidden text-sm">
            {Object.entries(TAB_LABEL).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`px-5 py-2 transition-all cursor-pointer ${
                  activeTab === key ? "bg-primary text-white rounded-full" : "hover:bg-black/5"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-2xl mx-auto text-center space-y-6">
          <p
            className="text-xl font-nobel leading-snug"
            dangerouslySetInnerHTML={{ __html: getText(titleText) }}
          />

          <div className="grid md:grid-cols-2 gap-4 text-left">
            {[card1, card2].filter(Boolean).map((c, i) => (
              <div
                key={i}
                className="bg-white/10 rounded-xl p-4 flex items-start gap-3 border border-white/10"
              >
                <Leaf className="w-4 h-4 shrink-0 mt-0.5 text-white/70" />
                <p
                  className="text-sm text-white/90"
                  dangerouslySetInnerHTML={{ __html: getText(c) }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const NewsletterPreview = () => (
    <div className="bg-surface rounded-2xl border border-dark/10 p-10 text-center">
      <Mail className="w-8 h-8 text-primary mx-auto mb-4" />
      <h2
        className="text-xl font-nobel mb-2"
        dangerouslySetInnerHTML={{ __html: getText("title", "Receba novidades da coleção") }}
      />
      <p
        className="text-sm text-dark/60 mb-6"
        dangerouslySetInnerHTML={{ __html: getText("subtitle", "") }}
      />
      <div className="flex max-w-sm mx-auto gap-2">
        <div className="flex-1 h-10 rounded-lg bg-white border border-dark/15" />
        <span className="shrink-0 bg-dark text-white text-sm font-bold px-5 rounded-lg flex items-center">
          {getPlainText("cta", "Quero receber")}
        </span>
      </div>
    </div>
  );

  const DefaultPreview = () => (
    <div className="bg-surface rounded-2xl border border-dark/10 p-8">
      <h2 className="font-semibold mb-4 text-dark">Preview</h2>
      {items.map((t) => (
        <div
          key={t.id}
          className="text-sm text-dark/80"
          dangerouslySetInnerHTML={{ __html: getText(t) }}
        />
      ))}
    </div>
  );

  const renderers = {
    banner: HeroBanner,
    featured_products: FeaturedProducts,
    categories: CategoryGrid,
    card: CardPreview,
    testimonials: Testimonials,
    store_values: StoreValues,
    newsletter: NewsletterPreview,
  };

  const Renderer = renderers[componentData?.key] || DefaultPreview;

  return <Renderer />;
}

export default ComponentPreview;
