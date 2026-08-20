import React, { useState, useEffect, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { X, Image as ImageIcon, Info, ChevronDown, Save, Plus, Trash2, HelpCircle, Sparkles, Layers, Upload } from "lucide-react";

const CustomSelect = ({ label, value, options, onChange, placeholder, disabled, required }) => {
  const API_URL = import.meta.env.VITE_API_URL || "";
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  return (
    <div className="space-y-1.5 relative" ref={containerRef}>
      <label className="text-sm font-semibold text-primary ml-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full px-4 py-2.5 bg-white border border-dark/20 rounded-xl flex items-center justify-between transition-all font-sans ${disabled ? "opacity-70 cursor-not-allowed bg-gray-50" : "cursor-pointer hover:border-dark/40"
          }`}
      >
        <span className={value ? "text-dark text-sm" : "text-gray-400 text-sm"}>
          {value || placeholder}
        </span>
        <ChevronDown size={18} className={`text-dark/40 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </div>

      <input type="text" value={value} required={required && !disabled} className="absolute opacity-0 w-0 h-0 -z-10" readOnly tabIndex={-1} />

      {isOpen && !disabled && (
        <div className="absolute top-[calc(100%+4px)] left-0 w-full bg-white border border-dark/10 rounded-xl shadow-xl z-[130] py-2 animate-in fade-in slide-in-from-top-1 duration-200">
          {options.map((opt) => (
            <div
              key={opt}
              onClick={() => { onChange(opt); setIsOpen(false); }}
              className={`px-4 py-2 text-sm cursor-pointer transition-colors hover:bg-black/5 ${value === opt ? "bg-black/5 font-bold text-dark" : "text-dark"
                }`}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function ProductForm({ onClose, onSave, initialData, isReadOnly, onChange }) {
  const API_URL = import.meta.env.VITE_API_URL || "";
  const [formData, setFormData] = useState({
    title: "",
    tagline: "",
    description: "",
    brand: "",
    category: "",
    volume: "",
    usage: [],
    language: "pt-br",
    specs: [{ value: "", label: "" }, { value: "", label: "" }],
    variants: []
  });
 
  const getImageSrc = (image) => {
    if (!image) return null;
  
    if (image instanceof File) {
      return URL.createObjectURL(image);
    }
  
    if (typeof image === "string" && (image.startsWith("http") || image.startsWith("/"))) {
      return image;
    }
  
    return `${API_URL}/storage/${image}`;
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const form = new FormData();
  
      form.append("title", formData.title);
      form.append("tagline", formData.tagline);
      form.append("brand", formData.brand);
      form.append("category", formData.category);
      form.append("volume", formData.volume);
      form.append("usage", JSON.stringify(
        formData.usage.map(({ _autoId, _key, ...item }) => item)
      ));
      form.append("description", formData.description);
      form.append("language", formData.language);
      if (initialData?.id) {
        form.append("action", "update");
        form.append("last_product_id", initialData.id);
      }

      formData.specs.forEach((spec, index) => {
        form.append(`specs[${index}][value]`, spec.value);
        form.append(`specs[${index}][label]`, spec.label);
      });
  
      formData.variants.forEach((v, index) => {
        form.append(`variants[${index}][label]`, v.label);
        form.append(`variants[${index}][color]`, v.color);
        form.append(`variants[${index}][isFeatured]`, v.isFeatured ? 1 : 0);
  
        if (v.image instanceof File) {
          form.append(`variants[${index}][image]`, v.image);
  
        } else if (typeof v.image === "string" && v.image) {
          form.append(`variants[${index}][existing_image]`, v.image);
  
        } else {
          form.append(`variants[${index}][existing_image]`, "");
        }
      });
      for (const [key, value] of form.entries()) {
        console.log('salvo ',key, value);
      }
  
 
  
      const url = `${API_URL}/api/postProducts`;
      const method = "POST";
 
    
      const response = await fetch(url, {
        method,
        body: form,
        headers: {
          Accept: "application/json",
        },
      });
  
      const data = await response.json();
      console.log('foi salvo ', data)
  
      if (!response.ok) {
        console.error(data);
        alert("Erro ao salvar produto");
        return;
      }
  
      if (onSave) onSave(data);
  
      onClose();
  
    } catch (error) {
      console.error(error);
      alert("Erro inesperado ao salvar");
    }
  };
  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        tagline: initialData.tagline || "",
        description: initialData.description || "",
        brand: initialData.brand || "",
        category: initialData.category || "",
        volume: initialData.volume || "",
        usage: (() => {
          const raw = initialData.usage;
          const arr = Array.isArray(raw) ? raw : (() => {
            try { const p = JSON.parse(raw); return Array.isArray(p) ? p : []; } catch { return []; }
          })();
          return arr.map((item, i) => ({ _key: item.id || `item-${i}`, _autoId: false, ...item }));
        })(),
        language: initialData.language || "pt-br",
  
        specs:
          initialData.specs?.length > 0
            ? initialData.specs
            : [
                { value: "", label: "" },
                { value: "", label: "" }
              ],
  
        variants: (initialData.variants || []).map(v => ({
          ...v,
          label: v.label || "",
          color: v.color || "#000000",
          image: v.image || v.url_image || null,
          isFeatured: v.isFeatured || false
        }))
      });
    }
  }, [initialData]);
  const brandMap = {
    NIMBUS: "Nimbus",
    TERRA: "Terra",
    BRUMA: "Bruma",
    ALMA: "Alma",
  };

  useEffect(() => {
    if (onChange) {
      onChange(formData);
    }
  }, [formData, onChange]);

  const handleFileChange = (e, index) => {
    const file = e.target.files[0];
  
    if (file && file.type === "image/png") {
      updateVariacao(index, "image", file); 
    } else if (file) {
      alert("Por favor, anexe apenas arquivos PNG.");
    }
  };

  const addSpec = () => {
    if (formData.specs.length < 3) {
      setFormData(prev => ({ ...prev, specs: [...prev.specs, { value: "", label: "" }] }));
    }
  };

  const updateSpec = (index, field, value) => {
    const newSpecs = [...formData.specs];
    newSpecs[index][field] = value;
    setFormData(prev => ({ ...prev, specs: newSpecs }));
  };

  const removeSpec = (index) => {
    setFormData(prev => ({ ...prev, specs: prev.specs.filter((_, i) => i !== index) }));
  };

  const addVariacao = () => {
    const newVar = { id: Date.now(), label: "", color: "#000000", image: null, isFeatured: false };
    setFormData(prev => ({ ...prev, variants: [...prev.variants, newVar] }));
  };

  const updateVariacao = (index, field, value) => {
    const newVars = [...formData.variants];
    newVars[index][field] = value;
    setFormData(prev => ({ ...prev, variants: newVars }));
  };

  const removeVariacao = (index) => {
    setFormData(prev => ({ ...prev, variants: prev.variants.filter((_, i) => i !== index) }));
  };

  const toSlug = (str) =>
    str.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9\s]/g, "").trim().replace(/\s+/g, "-");

  const addUsageItem = () => {
    const _key = Date.now();
    setFormData(prev => ({ ...prev, usage: [...prev.usage, { _key, id: "", label: "", content: "", _autoId: true }] }));
  };

  const removeUsageItem = (index) => {
    setFormData(prev => ({ ...prev, usage: prev.usage.filter((_, i) => i !== index) }));
  };

  const updateUsageLabel = (index, label) => {
    setFormData(prev => {
      const updated = [...prev.usage];
      const item = updated[index];
      updated[index] = { ...item, label, id: item._autoId ? toSlug(label) : item.id };
      return { ...prev, usage: updated };
    });
  };

  const updateUsageContent = (index, content) => {
    setFormData(prev => {
      const updated = [...prev.usage];
      updated[index] = { ...updated[index], content };
      return { ...prev, usage: updated };
    });
  };

  return (
    <div className="bg-white border border-dark rounded-xl overflow-hidden shadow-sm h-full flex flex-col font-sans animate-in slide-in-from-right-4 duration-300 relative">

      <div className="bg-[#F3F3F3] border-b border-dark px-6 py-4 flex justify-between items-center shrink-0">
        <h3 className="text-primary text-xs font-bold uppercase tracking-wide flex items-center gap-2">
          {isReadOnly ? "Detalhes" : initialData ? "Editar Produto" : "Novo Produto"}
        </h3>
        <button type="button" onClick={onClose} className="text-primary hover:text-dark transition-colors cursor-pointer">
          <X size={24} />
        </button>
      </div>
      <form
        id="product-form"
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 bg-white pb-28"
      >

        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between items-baseline">
              <label className="text-sm font-semibold text-primary ml-1">Título do Produto <span className="text-red-500">*</span></label>
              <span className="text-[10px] text-gray-400">{formData.title.length}/30</span>
            </div>
            <input
              required disabled={isReadOnly} value={formData.title} maxLength={30}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Ex: Amaciante Amor"
              className="w-full px-4 py-2.5 bg-white border border-dark/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-dark/10 transition-all"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between items-baseline">
              <label className="text-sm font-semibold text-primary ml-1">Chamada Comercial (Slogan) <span className="text-red-500">*</span></label>
              <span className="text-[10px] text-gray-400">{formData.tagline.length}/50</span>
            </div>
            <input
              required disabled={isReadOnly} value={formData.tagline} maxLength={50}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              placeholder="Ex: Sua casa com perfume de longa duração"
              className="w-full px-4 py-2.5 bg-white border border-dark/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-dark/10 transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">


        <CustomSelect
          label="Marca"
          value={brandMap[formData.brand] || formData.brand}
          placeholder="Selecione"
          required
          options={["Nimbus", "Terra", "Bruma", "Alma"]}
          disabled={isReadOnly}
          onChange={(val) => setFormData({ ...formData, brand: val })}
        />
          <CustomSelect
            label="Categoria" value={formData.category} placeholder="Selecione" required
            options={["Limpeza Pesada", "Cozinha", "Roupas", "Banheiro", "Multiuso"]}
            disabled={isReadOnly} onChange={(val) => setFormData({ ...formData, category: val })}
          />
          <CustomSelect
              label="Idioma"
              value={
                formData.language === "pt-br"
                  ? "Português"
                  : "English"
              }
              placeholder="Selecione"
              required
              options={["Português", "English"]}
              disabled={isReadOnly}
              onChange={(val) =>
                setFormData({
                  ...formData,
                  language: val === "Português" ? "pt-br" : "en"
                })
              }
            />
          <div className="space-y-1.5">
            <div className="flex justify-between items-baseline">
              <div className="flex items-center gap-1.5">
                <label className="text-sm font-semibold text-primary ml-1">Volume <span className="text-red-500">*</span></label>
                <div className="relative group shrink-0">
                  <HelpCircle size={14} className="text-dark/40 cursor-help" />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-white rounded-xl shadow-xl border border-dark/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[120]">
                    <p className="text-[11px] text-dark leading-tight">
                      <strong>Regra de SKU:</strong> Volumes diferentes são produtos diferentes (Ex: 500ml ≠ 2L).
                    </p>
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white"></div>
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-gray-400">{formData.volume.length}/15</span>
            </div>
            <input
              required disabled={isReadOnly} value={formData.volume} maxLength={15}
              onChange={(e) => setFormData({ ...formData, volume: e.target.value })}
              placeholder="Ex: 500ml, 1L..."
              className="w-full px-4 py-2.5 bg-white border border-dark/20 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-dark/10 transition-all"
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-dark/5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-primary ml-1 uppercase tracking-tighter">
              Modos de Uso
            </label>
            {!isReadOnly && (
              <button type="button" onClick={addUsageItem} className="text-[10px] font-bold bg-dark text-white px-4 py-2 rounded-xl flex items-center gap-1 hover:opacity-90 shadow-md transition-all cursor-pointer">
                <Plus size={14} /> Adicionar Modo
              </button>
            )}
          </div>

          {formData.usage.length === 0 && (
            <p className="text-sm text-gray-400 italic ml-1">Nenhum modo de uso adicionado.</p>
          )}

          <div className="space-y-4">
            {formData.usage.map((item, index) => (
              <UsageItemEditor
                key={item._key ?? index}
                item={item}
                index={index}
                onLabelChange={updateUsageLabel}
                onContentChange={updateUsageContent}
                onRemove={removeUsageItem}
                isReadOnly={isReadOnly}
              />
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
  <div className="flex justify-between items-baseline">
    <label className="text-sm font-semibold text-primary ml-1">
      Descrição <span className="text-red-500">*</span>
    </label>

    <span className="text-[10px] text-gray-400">
      {formData.description.length}/500
    </span>
  </div>

  <textarea
    required
    disabled={isReadOnly}
    value={formData.description}
    maxLength={500}
    rows={4}
    onChange={(e) =>
      setFormData({
        ...formData,
        description: e.target.value
      })
    }
    placeholder="Descreva o produto..."
    className="w-full px-4 py-3 bg-white border border-dark/20 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-dark/10 transition-all"
  />
</div>

        <div className="space-y-4 pt-4 border-t border-dark/5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-primary ml-1 flex items-center gap-2 uppercase tracking-tighter">
              <Sparkles size={16} /> Especificações de Destaque
            </label>
            {!isReadOnly && formData.specs.length < 3 && (
              <button type="button" onClick={addSpec} className="text-[10px] font-bold bg-dark text-white px-4 py-2 rounded-xl flex items-center gap-1 hover:opacity-90 shadow-md transition-all cursor-pointer">
                <Plus size={14} /> Adicionar
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-4">
            {formData.specs.map((spec, index) => (
              <div key={index} className="bg-[#F8F9FA] border border-dark/10 rounded-2xl p-4 flex items-start gap-3 relative group animate-in zoom-in-95 duration-200 w-full md:w-auto">
                {!isReadOnly && formData.specs.length > 2 && (
                  <button type="button" onClick={() => removeSpec(index)} className="absolute -top-2 -right-2 bg-white border border-dark/10 text-red-500 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 cursor-pointer shadow-sm z-10">
                    <X size={14} />
                  </button>
                )}
                <div className="w-20 shrink-0 space-y-1.5">
                  <label className="text-[9px] font-bold text-primary uppercase ml-1 tracking-wider opacity-60">Valor <span className="text-red-500">*</span></label>
                  <input
                    required type="number" min="0" max="999" disabled={isReadOnly} value={spec.value}
                    onChange={(e) => {
                      if (e.target.value.length <= 3) {
                        updateSpec(index, "value", e.target.value);
                      }
                    }}
                    placeholder="Ex: 3"
                    className="w-full px-3 py-2.5 bg-white border border-dark/10 rounded-xl text-sm font-black focus:outline-none focus:ring-2 focus:ring-dark/5 text-center transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <div className="w-48 space-y-1.5">
                  <div className="flex justify-between items-baseline">
                    <label className="text-[9px] font-bold text-primary uppercase ml-1 tracking-wider opacity-60">Informação <span className="text-red-500">*</span></label>
                    <span className="text-[9px] text-gray-400">{spec.label.length}/20</span>
                  </div>
                  <input
                    required disabled={isReadOnly} value={spec.label} maxLength={20}
                    onChange={(e) => updateSpec(index, "label", e.target.value)}
                    placeholder="Ex: Fragrâncias"
                    className="w-full px-4 py-2.5 bg-white border border-dark/10 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-dark/5 transition-all"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-dark/5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-primary ml-1 flex items-center gap-2 uppercase tracking-tighter">
              <Layers size={16} /> Variações do Produto
            </label>
            {!isReadOnly && (
              <button type="button" onClick={addVariacao} className="text-[10px] font-bold bg-dark text-white px-4 py-2 rounded-xl flex items-center gap-1 hover:opacity-90 shadow-md transition-all cursor-pointer">
                <Plus size={14} /> Adicionar Variação
              </button>
            )}
          </div>

          <div className="space-y-6">
            {formData.variants.map((v, index) => (
              <div key={v.id} className="bg-[#F8F9FA] border border-dark/10 rounded-[28px] p-5 animate-in fade-in duration-300">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">

                  <div className="md:col-span-8 space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-baseline">
                        <label className="text-[10px] font-bold text-primary uppercase ml-1 tracking-wider opacity-60">Fragrância / Identificação <span className="text-red-500">*</span></label>
                        <span className="text-[9px] text-gray-400">{v.label.length}/25</span>
                      </div>
                      <input
                        required disabled={isReadOnly} value={v.label} maxLength={25}
                        onChange={(e) => updateVariacao(index, "label", e.target.value)}
                        placeholder="Ex: Lavanda, Marine, Neutro..."
                        className="w-full px-4 py-2.5 bg-white border border-dark/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-dark/5"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-primary uppercase ml-1 tracking-wider opacity-60">Cor Representativa <span className="text-red-500">*</span></label>
                      <div className={`flex items-center gap-3 bg-white border border-dark/10 rounded-xl px-3 py-2 shadow-sm ${isReadOnly ? 'opacity-70' : ''}`}>
                        <div className="w-8 h-8 rounded-lg border border-dark/10 shrink-0 relative overflow-hidden" style={{ backgroundColor: v.color }}>
                          <input type="color" required disabled={isReadOnly} value={v.color} onChange={(e) => updateVariacao(index, "color", e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer scale-150" />
                        </div>
                        <input type="text" required disabled={isReadOnly} value={v.color} onChange={(e) => updateVariacao(index, "color", e.target.value)} className="bg-transparent border-none focus:outline-none font-mono text-xs w-full uppercase" />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <label className={`relative inline-flex items-center ${isReadOnly ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}>
                        <input type="checkbox" disabled={isReadOnly} checked={v.isFeatured} onChange={(e) => {
                          const checked = e.target.checked;

                          setFormData(prev => ({
                            ...prev,
                            variants: prev.variants.map((item, i) => ({
                              ...item,
                              isFeatured: i === index ? checked : false
                            }))
                          }));
                        }} className="sr-only peer" />
                        <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-dark"></div>
                        <span className="ml-3 text-[11px] font-bold text-dark flex items-center gap-1">
                          Produto de destaque
                          <div className="relative group shrink-0">
                            <HelpCircle size={14} className="text-dark/40 cursor-help" />
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-white rounded-xl shadow-xl border border-dark/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[120]">
                              <p className="text-[11px] text-dark leading-tight">
                                <strong>Produtos Destaques:</strong> Produtos destaques aparecem em uma aba especial na home.
                              </p>
                              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white"></div>
                            </div>
                          </div>
                        </span>
                      </label>
                    </div>
                  </div>

                  <div className="md:col-span-4 flex flex-col items-center gap-3">
                    <div className="w-full space-y-1.5">
                      <label className="text-[10px] font-bold text-primary uppercase ml-1 tracking-wider opacity-60">Imagem (PNG) <span className="text-red-500">*</span></label>
                      <div
                        onClick={() => !isReadOnly && document.getElementById(`file-${v.id}`).click()}
                        className={`h-40 bg-white border-2 border-dashed border-dark/10 rounded-[20px] flex items-center justify-center transition-all overflow-hidden p-3 shadow-sm ${!isReadOnly && 'cursor-pointer hover:bg-dark/5 hover:border-dark/30'} ${!v.image && 'border-red-300 bg-red-50/30'}`}
                      >
                        {v.image ? (
                          <img src={getImageSrc(v.image)} className="h-full object-contain drop-shadow-sm" alt="Preview" />
                        ) : (
                          <div className="flex flex-col items-center gap-2 opacity-40 text-center text-red-600">
                            <Upload size={22} />
                            <span className="text-[9px] font-bold uppercase tracking-widest leading-tight">Anexar<br />Obrigatório</span>
                          </div>
                        )}
                      </div>
                      <input id={`file-${v.id}`} required={!v.image} type="file" accept=".png" disabled={isReadOnly} className="hidden" onChange={(e) => handleFileChange(e, index)} />
                    </div>
                    {!isReadOnly && (
                      <button type="button" onClick={() => removeVariacao(index)} className="p-2 text-dark/20 hover:text-red-500 transition-colors self-end cursor-pointer">
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </form>

      {!isReadOnly && (
        <div className="p-6 border-t border-dark/5 bg-white flex justify-end gap-3 shrink-0 absolute bottom-0 w-full z-50">
          <button type="button" onClick={onClose} className="px-8 py-2.5 rounded-xl font-bold text-dark hover:bg-black/5 transition-colors cursor-pointer">Cancelar</button>

          <button type="submit" form="product-form" className="bg-dark text-white px-10 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-95 shadow-xl transition-all active:scale-[0.98] cursor-pointer">
            <Save size={18} /> Salvar
          </button>
        </div>
      )}
    </div>
  );
}

function UsageItemEditor({ item, index, onLabelChange, onContentChange, onRemove, isReadOnly }) {
  const lastEmittedRef = useRef(item.content);
  const onContentChangeRef = useRef(onContentChange);
  const indexRef = useRef(index);

  useEffect(() => { onContentChangeRef.current = onContentChange; });
  useEffect(() => { indexRef.current = index; });

  const editor = useEditor({
    extensions: [StarterKit],
    content: item.content || "",
    immediatelyRender: false,
    editable: !isReadOnly,
  });

  useEffect(() => {
    if (!editor) return;
    const update = () => {
      const html = editor.getHTML();
      lastEmittedRef.current = html;
      onContentChangeRef.current(indexRef.current, html);
    };
    editor.on("update", update);
    return () => editor.off("update", update);
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    if (item.content !== lastEmittedRef.current) {
      editor.commands.setContent(item.content || "");
      lastEmittedRef.current = item.content;
    }
  }, [editor, item.content]);

  const btnClass = (active) =>
    `px-2.5 py-1 text-xs rounded-lg border transition cursor-pointer ${active ? "bg-dark text-white border-dark" : "bg-white text-dark/60 border-dark/20 hover:bg-dark/5"}`;

  return (
    <div className="bg-[#F8F9FA] border border-dark/10 rounded-2xl p-4 space-y-3 animate-in zoom-in-95 duration-200">
      <div className="flex items-start gap-3">
        <div className="flex-1 space-y-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-primary uppercase tracking-wider opacity-60 ml-1">
              Nome da Tab <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              disabled={isReadOnly}
              value={item.label}
              onChange={(e) => onLabelChange(index, e.target.value)}
              placeholder="Ex: Lavagem de Roupas"
              className="w-full px-4 py-2.5 bg-white border border-dark/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-dark/5 transition-all"
            />
          </div>

        </div>

        {!isReadOnly && (
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="mt-6 p-2 text-dark/20 hover:text-red-500 transition-colors cursor-pointer shrink-0"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-bold text-primary uppercase tracking-wider opacity-60 ml-1">
          Conteúdo
        </label>

        {!isReadOnly && (
          <div className="flex gap-1.5 flex-wrap mb-1">
            <button type="button" onClick={() => editor?.chain().focus().toggleBold().run()} className={btnClass(editor?.isActive("bold"))}>
              <strong>N</strong>
            </button>
            <button type="button" onClick={() => editor?.chain().focus().toggleItalic().run()} className={btnClass(editor?.isActive("italic"))}>
              <em>I</em>
            </button>
            <button type="button" onClick={() => editor?.chain().focus().toggleBulletList().run()} className={btnClass(editor?.isActive("bulletList"))}>
              • Lista
            </button>
            <button type="button" onClick={() => editor?.chain().focus().toggleOrderedList().run()} className={btnClass(editor?.isActive("orderedList"))}>
              1. Lista
            </button>
          </div>
        )}

        <div className="border border-dark/10 rounded-xl px-3 py-2 bg-white focus-within:ring-2 focus-within:ring-dark/10 transition">
          <EditorContent
            editor={editor}
            className="[&_.ProseMirror]:min-h-[80px] [&_.ProseMirror]:outline-none [&_.ProseMirror]:text-sm [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:ml-4 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:ml-4"
          />
        </div>
      </div>
    </div>
  );
}