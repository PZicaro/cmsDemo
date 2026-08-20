import React, { useEffect, useState } from "react";
import { ChevronRight, Image as ImageIcon } from "lucide-react";

const normalizeUsage = (usage) => {
    if (Array.isArray(usage)) return usage;
    try { const p = JSON.parse(usage); return Array.isArray(p) ? p : []; } catch { return []; }
};

export default function ProductPreview({ formData }) {
    const API_URL = import.meta.env.VITE_API_URL || "";
    useEffect(()=> {
        console.log('formData',formData)
    },[formData])
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [activeUsageTab, setActiveUsageTab] = useState(0);

    const variations = formData?.variants || [];
    const usageModes = normalizeUsage(formData?.usage);

    const safeIndex = selectedIndex < variations.length ? selectedIndex : 0;
    const activeVariant = variations[safeIndex] || null;
    const totalvariants = variations.length;

    const getImageSrc = (image) => {
        if (!image) return null;

        if (image instanceof File) {
            return URL.createObjectURL(image);
        }

        // já é URL ompleta
        if (typeof image === "string" && (image.startsWith("http") || image.startsWith("/"))) {
            return image;
        }

        // vem do Laravel storage
        return `${API_URL}/storage/${image}`;
    };

    useEffect(() => {
        console.log("Preview atualizado:", formData);
    }, [formData]);

    return (
        <div className="bg-white border border-dark rounded-xl shadow-sm h-full flex flex-col font-nobel min-w-0 overflow-hidden select-none">

            {/* HEADER */}
            <div className="bg-[#F3F3F3] border-b border-dark px-4 py-3 shrink-0 z-30">
                <h3 className="text-primary text-[10px] lg:text-xs font-bold uppercase tracking-widest">
                    Preview do Produto
                </h3>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar bg-white relative">

                {/* HERO */}
                <section className="relative min-h-[400px] flex items-center overflow-hidden z-10">

                    {/* LATERAL VARIAÇÕES */}
                    <div className="absolute top-0 right-0 h-full w-16 lg:w-24 flex z-20">
                        {variations.length > 0 ? (
                            variations.map((v, index) => {
                                const isSelected = index === safeIndex;

                                return (
                                    <div
                                        key={v.id || index}
                                        onClick={() => setSelectedIndex(index)}
                                        style={{ backgroundColor: v.color || '#D1D5DB' }}
                                        className={`h-full relative transition-all duration-500 flex flex-col items-center justify-center cursor-pointer ${
                                            isSelected ? 'flex-[1.5] z-10' : 'flex-1 opacity-70 hover:opacity-100'
                                        }`}
                                    >
                                        {isSelected && (
                                            <div className="absolute top-1/2 -translate-y-16">
                                                <ChevronRight className="text-white w-4 h-4 animate-bounce rotate-90" />
                                            </div>
                                        )}

                                        <span className="whitespace-nowrap [writing-mode:vertical-lr] rotate-180 text-white font-bold uppercase tracking-widest text-[8px] lg:text-[10px] text-center">
                                            {v.label || "Variação"}
                                        </span>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="h-full w-full bg-gray-50 flex items-center justify-center">
                                <span className="[writing-mode:vertical-lr] rotate-180 text-gray-300 text-[10px] uppercase font-bold">
                                    Sem variações
                                </span>
                            </div>
                        )}
                    </div>

                    {/* CONTEÚDO */}
                    <div className="flex flex-col md:flex-row items-center gap-6 p-6 lg:p-8 pr-20 lg:pr-28 w-full relative z-10">

                        {/* IMAGEM */}
                        <div className="w-full md:w-1/2 flex justify-center items-center">
                            {activeVariant?.image ? (
                                <img
                                    src={getImageSrc(activeVariant.image)}
                                    className="max-h-56 lg:max-h-64 w-auto object-contain drop-shadow-[0_15px_35px_rgba(0,0,0,0.12)] transition-opacity duration-300"
                                    alt="Preview Principal"
                                />
                            ) : (
                                <div className="h-40 w-40 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-100 flex flex-col items-center justify-center text-gray-300 gap-2">
                                    <ImageIcon size={28} strokeWidth={1} />
                                    <span className="text-[9px] uppercase font-bold italic">
                                        Aguardando PNG
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* TEXTO */}
                        <div className="w-full md:w-1/2 text-[#003366] space-y-1">
                            <span className="font-bold text-[10px] lg:text-xs block uppercase tracking-wider opacity-60">
                                {formData?.category || "Categoria"}
                            </span>

                            <h1 className="text-2xl lg:text-4xl font-black leading-[1] tracking-tighter break-keep">
                                {formData?.title || "Nome"}
                            </h1>

                            <p className="text-lg lg:text-2xl font-bold leading-tight tracking-tight opacity-90 italic break-keep">
                                {formData?.tagline || "Slogan do Produto"}
                            </p>
                        </div>
                    </div>
                </section>

                {/* CONTEÚDO INFERIOR */}
                <div className="p-6 lg:p-8 space-y-12 bg-white relative z-20">

                    {/* USO */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                        <div className="md:col-span-7 space-y-3 text-[#003366]">
                            <h4 className="font-black uppercase text-[9px] border-b border-dark/10 pb-2 tracking-[0.2em]">
                                Modo de Uso
                            </h4>

                            {usageModes.length === 0 ? (
                                <p className="text-xs leading-relaxed font-medium opacity-40 italic">
                                    Instruções de uso do produto...
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {usageModes.length > 1 && (
                                        <div className="flex gap-1 flex-wrap">
                                            {usageModes.map((mode, i) => (
                                                <button
                                                    key={mode.id || i}
                                                    type="button"
                                                    onClick={() => setActiveUsageTab(i)}
                                                    className={`px-3 py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${activeUsageTab === i ? "bg-[#003366] text-white border-[#003366]" : "bg-white text-[#003366] border-[#003366]/20 hover:border-[#003366]/50"}`}
                                                >
                                                    {mode.label || `Modo ${i + 1}`}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                    <div
                                        className="text-xs leading-relaxed font-medium opacity-80 [&_ul]:list-disc [&_ul]:ml-4 [&_ol]:list-decimal [&_ol]:ml-4 [&_p]:mb-1"
                                        dangerouslySetInnerHTML={{ __html: usageModes[activeUsageTab]?.content || "" }}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="md:col-span-5 flex justify-center">
                            {activeVariant?.image && (
                                <img
                                    src={getImageSrc(activeVariant.image)}
                                    className="max-h-56 lg:max-h-64 w-auto object-contain"
                                    alt="Preview Uso"
                                />
                            )}
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
    <div className="md:col-span-7 space-y-3 text-[#003366]">
        <h4 className="font-black uppercase text-[9px] border-b border-dark/10 pb-2 tracking-[0.2em]">
            Descrição
        </h4>

        <p className="text-xs leading-relaxed font-medium opacity-80 whitespace-pre-line">
            {formData?.description || "Descrição do produto..."}
        </p>
    </div>

    <div className="md:col-span-5 flex justify-center">
        {activeVariant?.image && (
            <img
                src={getImageSrc(activeVariant.image)}
                className="max-h-56 lg:max-h-64 w-auto object-contain"
                alt="Preview Descrição"
            />
        )}
    </div>
</div>

                    {/* SPECS */}
                    <div className="pt-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-end border-t border-dark/5">
                        <div className="md:col-span-7 flex flex-col gap-8">

                            {(Array.isArray(formData?.specs)
                                ? formData.specs
                                : [
                                    { value: "1", label: "Litragem" },
                                    { value: totalvariants, label: "Opções" }
                                ]
                            ).slice(0, 3).map((spec, index) => (
                                <div key={index} className="flex items-center gap-4">

                                    <span
                                        className="text-4xl lg:text-6xl font-black leading-none tracking-tighter"
                                        style={{ color: activeVariant?.color || '#003366' }}
                                    >
                                        {spec.value}
                                    </span>

                                    <div className="text-[#003366] uppercase">
                                        <p className="text-[14px] font-black tracking-widest">
                                            {spec.label}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="md:col-span-5 flex justify-center">
                            {activeVariant?.image && (
                                <img
                                    src={getImageSrc(activeVariant.image)}
                                    className="max-h-56 lg:max-h-64 w-auto object-contain drop-shadow-xl"
                                    alt="Preview Specs"
                                />
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}