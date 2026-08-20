import React from "react";
import { Search, RotateCcw } from "lucide-react";

export default function FilterBar({ filters, setFilters, clearFilters }) {
  const brands = ["Nimbus", "Terra", "Bruma", "Alma"];
  const categories = ["Velas & Aromas", "Cerâmica", "Têxteis", "Plantas & Vasos"];

  const toggleFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key] === value ? "" : value,
    }));
  };

  return (
    <div 
      className="w-full bg-white border border-dark rounded-xl p-5 mb-6 shadow-sm font-sans 
                 animate-in fade-in slide-in-from-top-4 duration-500 ease-out"
    >
      <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
        
                <div className="flex-1 min-w-[280px] space-y-2">
          <span className="text-[10px] uppercase font-bold text-primary tracking-widest ml-1 italic">
            Pesquisar
          </span>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-dark/30" size={16} />
            <input
              type="text"
              placeholder="Nome do produto..."
              value={filters.name}
              onChange={(e) => setFilters({ ...filters, name: e.target.value })}
              className="w-full pl-10 pr-4 py-2 bg-[#F3F3F3] border border-dark/10 rounded-lg focus:border-dark outline-none text-sm text-dark transition-all"
            />
          </div>
        </div>

                <div className="space-y-2">
          <span className="text-[10px] uppercase font-bold text-primary tracking-widest ml-1 italic">
            Marcas
          </span>
          <div className="flex gap-1.5">
            {brands.map((brand) => (
              <button
                key={brand}
                onClick={() => toggleFilter("brand", brand)}
                className={`px-3 py-1.5 rounded-md text-[11px] font-bold border transition-all cursor-pointer ${
                  filters.brand === brand 
                  ? "bg-dark text-white border-dark shadow-sm" 
                  : "bg-white text-dark border-dark/10 hover:border-dark/40"
                }`}
              >
                {brand}
              </button>
            ))}
          </div>
        </div>

                <div className="space-y-2">
          <span className="text-[10px] uppercase font-bold text-primary tracking-widest ml-1 italic">
            Categorias
          </span>
          <div className="flex items-center gap-6">
            <div className="flex gap-1.5 flex-wrap">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => toggleFilter("category", cat)}
                  className={`px-3 py-1.5 rounded-md text-[11px] font-bold border transition-all cursor-pointer ${
                    filters.category === cat 
                    ? "bg-dark text-white border-dark shadow-sm" 
                    : "bg-white text-dark border-dark/10 hover:border-dark/40"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

                        <button 
              onClick={clearFilters}
              title="Limpar Filtros"
              className="p-2 text-primary hover:text-danger transition-colors cursor-pointer border border-transparent hover:border-danger/20 rounded-lg shrink-0"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}