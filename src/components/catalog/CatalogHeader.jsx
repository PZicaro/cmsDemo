import React from "react";
import { Filter, Plus, X, Eye } from "lucide-react";

export default function CatalogHeader({
  showFilters,
  setShowFilters,
  onAdd,
  showPreview,
  setShowPreview,
  isFormOpen,
  setIsFormOpen
}) {

  const isAnyPanelOpen = showPreview || isFormOpen;

  return (
    <div className="flex items-center justify-between mb-8 font-sans">
      <h1 className="text-3xl font-bold text-dark">Catálogo</h1>

      <div className="flex items-center gap-3">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`p-2.5 border rounded-lg transition-all cursor-pointer ${showFilters ? "bg-dark text-white border-dark" : "border-dark text-dark hover:bg-black/5"
            }`}
          title="Filtros"
        >
          <Filter className="w-5 h-5" />
        </button>

        <button
          onClick={() => {
            if (isFormOpen) {
              setIsFormOpen(false);
            } else {
              setShowPreview(!showPreview);
            }
          }}
          className={`px-5 py-2.5 border rounded-lg text-sm font-semibold transition cursor-pointer flex items-center gap-2 ${isAnyPanelOpen
            ? "bg-dark text-white border-dark shadow-md"
            : "border-dark text-dark hover:bg-black/5"
            }`}
        >
          {isAnyPanelOpen ? <X size={18} /> : <Eye size={18} />}

          {isFormOpen
            ? "Fechar"
            : showPreview
              ? "Fechar"
              : "Preview"
          }
        </button>

        <button
          onClick={onAdd}
          disabled={isFormOpen}
          className={`flex items-center gap-2 px-5 py-2.5 border border-dark bg-dark text-white rounded-lg text-sm font-semibold hover:opacity-90 transition cursor-pointer shadow-md ${isFormOpen ? "opacity-50 cursor-not-allowed" : ""
            }`}
        >
          <Plus className="w-4 h-4" />
          Adicionar
        </button>
      </div>
    </div>
  );
}