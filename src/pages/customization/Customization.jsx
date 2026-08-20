import { useState, useEffect } from "react";
import { AppWindow, Command } from "lucide-react";
import { useNavigate } from "react-router-dom";
import SelectionPanel from "../../components/customization/SelectionPanel";

export default function Customization() {
  const [pages, setPages] = useState([]);
  const [selectedPageId, setSelectedPageId] = useState(null);
  const [selectedComponentId, setSelectedComponentId] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || "";
  const navigate = useNavigate();

  const pageOrder = ["Home", "Loja", "Sobre", "Contato"];

  const componentOrder = {
    Home: ["banner", "featured_products", "categories"],

    Loja: ["card", "testimonials"],

    Sobre: ["card", "store_values"],

    Contato: ["card", "newsletter"],
  };

  const selectedPage = pages.find(
    (p) => p.id === selectedPageId
  );

  const canAdvance =
    selectedPageId && selectedComponentId;

  useEffect(() => {
    async function fetchPages() {
      try {
        const response = await fetch(
          `${API_URL}/api/pages`
        );

        if (!response.ok) {
          throw new Error("Erro ao buscar páginas");
        }

        const data = await response.json();

        const sortedPages = [...data].sort((a, b) => {
          const indexA = pageOrder.indexOf(a.name);
          const indexB = pageOrder.indexOf(b.name);

          return (
            (indexA === -1 ? 999 : indexA) -
            (indexB === -1 ? 999 : indexB)
          );
        });

        setPages(sortedPages);
      } catch (err) {
        console.error(
          "Erro ao carregar páginas:",
          err
        );
      } finally {
        setLoading(false);
      }
    }

    fetchPages();
  }, []);

  const handlePageSelect = (id) => {
    setSelectedPageId(id);
    setSelectedComponentId(null);
  };

  const handleComponentSelect = (id) => {
    setSelectedComponentId(id);
  };

  const handleAdvance = () => {
    if (!canAdvance) return;

    navigate(
      `/contentEditor/${selectedComponentId}`
    );
  };

  const mappedComponents =
    selectedPage?.components
      ?.slice()
      .sort((a, b) => {
        const order =
          componentOrder[selectedPage.name] || [];

        const indexA = order.indexOf(a.key);
        const indexB = order.indexOf(b.key);

        return (
          (indexA === -1 ? 999 : indexA) -
          (indexB === -1 ? 999 : indexB)
        );
      })
      .map((component) => ({
        ...component,
        name: component.title,
      })) || [];

  if (loading) {
    return (
      <div className="p-10 text-center text-dark font-semibold">
        Carregando páginas...
      </div>
    );
  }

  return (
    <div className="max-w-5xl font-sans">
      <h1 className="text-2xl font-bold text-dark mb-8">
        Personalizar
      </h1>

      <div className="flex items-end gap-6">
        <div className="flex">
          <SelectionPanel
            title="Páginas"
            icon={AppWindow}
            items={pages}
            selectedId={selectedPageId}
            onSelect={handlePageSelect}
            side="left"
          />

          <SelectionPanel
            title="Componentes"
            icon={Command}
            items={mappedComponents}
            selectedId={selectedComponentId}
            onSelect={handleComponentSelect}
            emptyMessage={
              !selectedPageId
                ? "Selecione uma página..."
                : "Nenhum componente."
            }
            side="right"
          />
        </div>

        <button
          onClick={handleAdvance}
          disabled={!canAdvance}
          className={`px-8 py-2.5 mb-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
            canAdvance
              ? "bg-dark text-white hover:opacity-90 cursor-pointer shadow-md"
              : "bg-sidebar text-primary cursor-not-allowed"
          }`}
        >
          Avançar
        </button>
      </div>
    </div>
  );
}