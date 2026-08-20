import React, { useState, useMemo, useEffect } from "react";

import StatusTabs from "../../components/queue/StatusTabs";
import QueueCard from "../../components/queue/QueueCard";
import RejectionSidebar from "../../components/queue/RejectionSidebar";
import FeedbackModal from "../../components/modals/FeedbackModal";
import ComponentPreview from "../../components/preview/ComponentPreview";
import ProductPreview from "../../components/catalog/ProductPreview"
import { CheckCircle2, X } from "lucide-react";
export default function ReviewQueue() {
  const API_URL = import.meta.env.VITE_API_URL || "";
  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [rejectingItem, setRejectingItem] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null); 
  const [comment, setComment] = useState("");
  const [confirmApproveItem, setConfirmApproveItem] = useState(null);

  const [previewData, setPreviewData] = useState(null);
  const [previewTexts, setPreviewTexts] = useState({});
  const [previewMedia, setPreviewMedia] = useState({});

  const [feedback, setFeedback] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
  });

 
  
  useEffect(() => {
    fetch(`${API_URL}/api/getComponents`)
      .then((res) => res.json())
      .then((data) => {
        const components = data.components || [];
        const products = data.products || [];

        const formattedComponents = components.map((item) => ({
          id: `component-${item.id}`,
          rawId: item.id,
          title: item.title,
          type: "component",
          author: item.user?.name || "Sistema",
          date: item.created_at,
          status: item?.status,
          description: item.description,
          componentId: item.component?.id,
          componentTitle: item.component?.title,
          log: item.log_update,
        }));

      
        const formattedProducts = products.map((product) => {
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
              status: product.status,
              language: product.language,
              specs: product.specs || [],
              defaultVariantId: variants[0]?.id || null,
              variants: variants,
            },
          };
        });
        console.log('fulldata', formattedProducts)

        setItems([...formattedComponents, ...formattedProducts]);
      })
      .catch((err) => {
        console.error("ERRO:", err);
      });
  }, []);


  const tabs = [
    { id: "all", label: "Todas" },
    { id: "pending", label: "Pendentes" },
    { id: "in_production", label: "Aprovadas" },
    { id: "rejected", label: "Rejeitadas" },
  ];

  const counts = useMemo(
    () => ({
      all: items.length,
  
      pending: items.filter(
        (i) =>
          i.status === "pending" ||
          i.status === "pending_deletion"
      ).length,
  
      in_production: items.filter(
        (i) => i.status === "in_production"
      ).length,
  
      rejected: items.filter(
        (i) => i.status === "rejected"
      ).length,
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    let filtered =
      activeTab === "all"
        ? [...items]
        : items.filter((item) => {
            if (activeTab === "pending") {
              return (
                item.status === "pending" ||
                item.status === "pending_deletion"
              );
            }
  
            return item.status === activeTab;
          });
  
    filtered.sort((a, b) => {
      const dateA = a.log?.created_at || a.date || 0;
      const dateB = b.log?.created_at || b.date || 0;
  
      return new Date(dateB) - new Date(dateA);
    });
  
    return filtered;
  }, [items, activeTab]);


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
  const confirmApprove = async () => {
    if (!confirmApproveItem) return;
  
    try {
      if (confirmApproveItem.type === "product") {
        await updateStatusProduct(
          confirmApproveItem,
          "in_production"
        );
      } else {
        await updateStatus(
          confirmApproveItem.componentId,
          "in_production"
        );
      }
  
      setConfirmApproveItem(null);
  
      setFeedback({
        isOpen: true,
        type: "success",
        title: "Aprovado",
        message: "Item aprovado com sucesso.",
      });
    } catch (error) {
      console.error(error);
    }
  };


  const updateStatus = async (componentId, status, comment = "") => {
    try {
      const payload = {
        status,
        component_id: componentId,
      };
  
      if (comment?.trim()) {
        payload.comment = comment;
      }
  
      const response = await fetch(
        `${API_URL}/api/updateComponents/${componentId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
  
      const data = await response.json();
      console.log('teste,', data )
  
      setItems((prev) =>
        prev.map((item) =>
          item.type === "component" &&
          item.componentId === componentId
            ? {
                ...item,
                status,
              }
            : item
        )
      );
    } catch (error) {
      console.error(error);
    }
  };
  const updateStatusProduct = async (product, status, comment = "") => {
    try {
      const payload = {
        status,
        previous_status: product.fullData?.status || product.status,
      };
  
      if (comment?.trim()) {
        payload.comment = comment;
      }
  
      console.log("payload", payload);
  
      const response = await fetch(
        `${API_URL}/api/updateProducts/${product.rawId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
  
      const data = await response.json();
      console.log('escandaloso sdhfesaygfbhweo8fhrnsnedfiunsmdj',data)


      setItems((prev) =>
        prev.map((item) =>
          item.type === "product" && item.rawId === product.rawId
            ? {
                ...item,
                status,
                log: data.log,
                fullData: {
                  ...item.fullData,
                  status,
                },
              }
            : item
        )
      );
      setItems((prev) =>
        prev.map((item) =>
          item.type === "product" && item.rawId === product.rawId
            ? {
                ...item,
                status,
                fullData: {
                  ...item.fullData,
                  status,
                },
              }
            : item
        )
      );
    } catch (error) {
      console.error(error);
    }
  };
  const handleReject = async () => {
    if (!rejectingItem) return;
  
    try {
      if (rejectingItem.type === "product") {
        await updateStatusProduct(
          rejectingItem,
          "rejected",
          comment
        );
      } else {
        await updateStatus(
          rejectingItem.componentId,
          "rejected",
          comment
        );
      }
  
      setRejectingItem(null);
      setComment("");
    } catch (error) {
      console.error(error);
    }
  };

  const handleApprove = async (item) => {
    if (item.type === "product"){
      await updateStatusProduct(item, "in_production");
      return
    }
    await updateStatus(item.componentId, "in_production");
  };


  return (
    <div
      className="max-w-[1400px] mx-auto p-8 font-sans"
      onClick={() => {
        if (selectedItem) {
          setSelectedItem(null);
          setPreviewData(null);
          setSelectedProduct(null);
        }
      }}
    >
      <h1 className="text-3xl font-bold mb-6">Fila de Análise</h1>

      <StatusTabs
        tabs={tabs}
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setSelectedItem(null);
          setPreviewData(null);
          setSelectedProduct(null);
        }}
        counts={counts}
      />

      <div className="flex gap-6 items-start">
        {/* LISTA */}
        <div
          className={`space-y-4 transition-all duration-300 ${
            selectedItem ? "w-[45%]" : "w-full"
          }`}
        >
        {filteredItems.length === 0 ? (
  <div className="bg-white border border-gray-200 rounded-2xl p-10 shadow-sm text-center">
    <h2 className="text-xl font-semibold text-gray-700 mb-2">
      Nenhum item encontrado
    </h2>

    <p className="text-sm text-gray-500">
      {activeTab === "pending" &&
        "Não existem itens pendentes."}

      {activeTab === "in_production" &&
        "Não existem itens aprovados."}

      {activeTab === "rejected" &&
        "Não existem itens rejeitados."}

      {activeTab === "all" &&
        "Não existem itens cadastrados."}
    </p>
  </div>
) : (
  filteredItems.map((item) => (
    <div
      key={item.id}
      className="cursor-pointer"
      onClick={() => handleSelectItem(item)}
    >
      <QueueCard
        item={item}
        showActions={true}
        onApprove={() => setConfirmApproveItem(item)}
        onReject={() => setRejectingItem(item)}
      />
    </div>
  ))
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
      <h3 className="text-lg font-bold mb-4">Preview</h3>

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

        {rejectingItem && (
          <RejectionSidebar
            comment={comment}
            setComment={setComment}
            onCancel={() => {
              setRejectingItem(null);
              setComment("");
            }}
            onConfirm={handleReject}
          />
        )}
      </div>
      
{confirmApproveItem && (
  <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
    <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden border border-dark/5 animate-in fade-in zoom-in duration-200">

      <div className="flex justify-end p-4">
        <button
          onClick={() => setConfirmApproveItem(null)}
          className="text-gray-400 hover:text-dark transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>
      </div>

      <div className="px-8 pb-10 flex flex-col items-center text-center">

        <div className="mb-6 p-4 rounded-full bg-green-100 text-green-600">
          <CheckCircle2 size={48} strokeWidth={1.5} />
        </div>

        <h3 className="text-xl font-bold text-dark font-sans mb-2">
          Confirmar aprovação
        </h3>

        <p className="text-sm text-gray-500 font-sans leading-relaxed">
          Deseja realmente aprovar{" "}
          <span className="font-semibold text-dark">
            {confirmApproveItem.title}
          </span>
          ?
        </p>

        <div className="mt-8 flex gap-3 w-full">
          <button
            onClick={() => setConfirmApproveItem(null)}
            className="w-full py-3 rounded-xl border border-gray-200 font-bold text-gray-600 hover:bg-gray-50 transition-all cursor-pointer"
          >
            Cancelar
          </button>

          <button
            onClick={confirmApprove}
            className="w-full py-3 rounded-xl font-bold text-white bg-dark hover:bg-dark/90 transition-all shadow-lg shadow-dark/20 active:scale-95 cursor-pointer"
          >
            Confirmar
          </button>
        </div>

      </div>
    </div>
  </div>
)}

      <FeedbackModal
        isOpen={feedback.isOpen}
        type={feedback.type}
        title={feedback.title}
        message={feedback.message}
        onClose={() => setFeedback({ ...feedback, isOpen: false })}
      />
    </div>
  );
}