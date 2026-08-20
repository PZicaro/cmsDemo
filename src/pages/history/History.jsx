import React, { useState, useEffect, useMemo, useRef } from "react";
import StatusTabs from "../../components/queue/StatusTabs";
import QueueCard from "../../components/queue/QueueCard";
import { useAuth } from "../../context/AuthContext";
import ComponentPreview from "../../components/preview/ComponentPreview";
import ProductPreview from "../../components/catalog/ProductPreview";
export default function History() {
  const API_URL = import.meta.env.VITE_API_URL || "";
  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [loading, setLoading] = useState(true);
  const { user } = useAuth(); 
    const [selectedItem, setSelectedItem] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [previewData, setPreviewData] = useState(null);
  const [previewTexts, setPreviewTexts] = useState({});
  const [previewMedia, setPreviewMedia] = useState({});
  const previewRef = useRef(null);
  const cardListRef = useRef(null);
  // Pega o ID do usuário logado do localStorage ou contexto
  const userId = user.id; // ou do contexto Auth

  const tabs = [
    { id: "all", label: "Todas" },
    { id: "pending", label: "Em Análise" },
    { id: "in_production", label: "Aprovadas" },
    { id: "rejected", label: "Rejeitadas" },
  ];
  useEffect(() => {
    function handleClickOutside(event) {
  
      if (!selectedItem) return;
  

      if (
        previewRef.current &&
        previewRef.current.contains(event.target)
      ) {
        return;
      }
  
      if (
        cardListRef.current &&
        cardListRef.current.contains(event.target)
      ) {
        return;
      }
  
      setSelectedItem(null);
      setPreviewData(null);
      setSelectedProduct(null);
    }
  
    document.addEventListener("mousedown", handleClickOutside);
  
    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, [selectedItem]);
  const handleSelectItem = async (item) => {
    setSelectedItem(item);
  
    if (item.type === "product") {
      setPreviewData(null);
      setSelectedProduct(item.fullData);
      return;
    }
  
    setSelectedProduct(null);
  
    try {
      const res = await fetch(
        `${API_URL}/api/getComponentById/${item.componentId}`
      );
  
      const data = await res.json();
  
      const component = data.component;
  
      setPreviewData(component);
  
      const textsMap = {};
  
      component.texts?.forEach((t) => {
        textsMap[t.id] = t.content;
      });
  
      setPreviewTexts(textsMap);
      setPreviewMedia({});
    } catch (error) {
      console.error("Erro ao buscar preview:", error);
    }
  };
  useEffect(() => {
    console.log('userid',userId)
    async function fetchUserUpdates() {
      if (!userId) return;

      try {
        const response = await fetch(
          `${API_URL}/api/components/user/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (!response.ok) throw new Error("Erro ao buscar atualizações");

        const data = await response.json();

        console.log("Atualizações do usuário:", data);
        
        const formattedComponents = (data.components || []).map((item) => ({
          id: `component-${item.id}`,
          rawId: item.id,
          title: item.title,
          type: "component",
          author: item.user?.name || "Sistema",
          date: item.created_at,
          status: item.status,
          description: item.description,
          componentId: item.component?.id,
          componentTitle: item.component?.title,
          log: item.log_update,
        }));
        
        const formattedProducts = (data.products || []).map((product) => {
          const variants = (product.variations || []).map((v) => ({
            id: v.id,
            label: v.label,
            color: v.color,
            textColor: v.color,
            image: v.url_image,
            volume: product.volume,
            featured: !!v.emphasis,
          }));
        
          return {
            id: `product-${product.id}`,
            rawId: product.id,
            title: product.title,
            type: "product",
            author: product.brand || "Produto",
            date: product.created_at || null,
        
            status:
              product.status === "pending_update"
                ? "pending"
                : product.status,
        
            description: product.tagline,
            componentId: null,
            componentTitle: product.category,
            log: product.log || null,
        
            fullData: {
              id: product.id,
              title: product.title,
              tagline: product.tagline,
              category: product.category,
              volume: product.volume,
              brand: product.brand || "Nimbus Casa",
              usage: product.usage,
              specs: product.specs || [],
              defaultVariantId: variants[0]?.id || null,
              variants,
            },
          };
        });
        
        setItems([...formattedComponents, ...formattedProducts]);
      } catch (err) {
        console.error("Erro ao carregar atualizações:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchUserUpdates();
  }, [userId]);

  const counts = useMemo(
    () => ({
      all: items.length,
      pending: items.filter((i) => i.status === "pending").length,
      approved: items.filter((i) => i.status === "approved").length,
      rejected: items.filter((i) => i.status === "rejected").length,
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    if (activeTab === "all") return items;
    return items.filter((i) => i.status === activeTab);
  }, [items, activeTab]);

  if (loading) {
    return (
      <div className="p-10 text-center text-dark font-semibold">
        Carregando atualizações...
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto p-8 font-sans animate-in fade-in duration-500">
      <h1 className="text-3xl font-bold text-dark mb-6">
        Histórico de Solicitações
      </h1>

      <StatusTabs
        tabs={tabs}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        counts={counts}
      />

        <div className="flex gap-6 items-start">

        <div
         ref={cardListRef}
          className={`space-y-4 transition-all duration-300 ${
            selectedItem ? "w-[45%]" : "w-full"
          }`}
        >
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="cursor-pointer"
            onClick={() => handleSelectItem(item)}
          >
            <QueueCard
              item={{
                ...item,
                title: item.componentTitle || item.title,
              }}
              showActions={false}
            />
  </div>
))}


          {filteredItems.length === 0 && (
            <div className="py-20 text-center border-2 border-dashed border-dark/5 rounded-3xl text-primary/40 italic">
              Nenhuma solicitação encontrada.
            </div>
          )}
        </div>
        {selectedItem && (
  <div className="w-[60%] space-y-6 relative">

    <button
      onClick={() => {
        setSelectedItem(null);
        setPreviewData(null);
        setSelectedProduct(null);
      }}
      className="absolute top-2 right-2 z-20 bg-black text-white w-8 h-8 rounded-full flex items-center justify-center hover:scale-110 transition"
    >
      ✕
    </button>

    {/* MOTIVO REJEIÇÃO */}
    {selectedItem?.status === "rejected" && selectedItem?.log && (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-4 shadow-sm">

        <div className="flex items-center gap-2 mb-2">
          <span className="text-red-600 font-bold text-lg">
            Motivo da rejeição
          </span>
        </div>

        <p className="text-gray-700 text-sm leading-relaxed">
          {selectedItem.type === "product"
            ? selectedItem.log.description || "Sem observação"
            : selectedItem.log.observation ||
              selectedItem.log.description ||
              "Sem observação"}
        </p>

        {selectedItem.log.created_at && (
          <p className="text-xs text-gray-500 mt-3">
            {new Date(
              selectedItem.log.created_at
            ).toLocaleString("pt-BR")}
          </p>
        )}
      </div>
    )}

    {/* PREVIEW */}
    <div className="bg-white border rounded-2xl p-4 shadow-sm">

      <h3 className="text-lg font-bold mb-4">
        Preview
      </h3>

      {/* COMPONENT */}
      {previewData && (
        <ComponentPreview
          componentData={previewData}
          texts={previewTexts}
          mediaFiles={previewMedia}
        />
      )}

      {/* PRODUTO */}
      {selectedProduct && (
        <ProductPreview formData={selectedProduct} />
      )}
    </div>
  </div>
)}
      </div>
    </div>
  );
}