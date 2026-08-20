import React, { useEffect } from "react";

export default function ProductPreview({ products = [] }) {
    const API_URL = import.meta.env.VITE_API_URL || "";
    useEffect(() => {
        console.log("preview", products);
    }, [products]);

    const allVariations = products.flatMap((product) =>
        (product.variants || []).map((variant, index) => ({
            uniqueKey: variant.id || `${product.id}-${index}`,
            displayTitle: `${product.title} ${variant.label}`,
            displayImage: variant.url_image || variant.image || null,
            volume: product.volume
        }))
    );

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

    const previewItems = allVariations

    return (
        <div className="bg-white border border-dark rounded-xl overflow-hidden shadow-sm h-full flex flex-col font-sans">

            {/* HEADER */}
            <div className="bg-[#F3F3F3] border-b border-dark px-6 py-4 flex justify-between items-center shrink-0">
                <h3 className="text-primary text-xs font-bold uppercase tracking-wide">
                    Preview do Site
                </h3>
                <span className="text-dark text-[10px] font-bold bg-dark/5 px-2 py-1 rounded-md uppercase tracking-wider">
                    {allVariations.length} itens no site
                </span>
            </div>

            {/* BODY */}
            <div className="p-6 lg:p-8 flex-1 overflow-y-auto custom-scrollbar bg-white flex flex-col">

                <div className="mb-6 shrink-0">
                    <h1 className="text-2xl font-bold text-black">
                        Nossos Produtos
                    </h1>
                    <p className="text-gray-400 text-xs mt-1">
                        Cada card representa uma variação individual
                    </p>
                </div>

                {/* GRID */}
                <div className="w-full">
                    {previewItems.length > 0 ? (
                        <div className="grid grid-cols-2 xl:grid-cols-4 gap-x-3 gap-y-10 pb-10">

                            {previewItems.map((item) => (
                                <div
                                    key={item.uniqueKey}
                                    className="relative w-full rounded-[24px] bg-gradient-to-b from-[#eaf2f9] to-[#d8e6f3] 
                                    flex flex-col items-center pt-4 pb-5 px-2 shadow-sm border border-white/50"
                                >
                                    <div className="w-full flex flex-col items-center">

                                        {/* IMAGEM */}
                                        <div className="w-full h-24 xl:h-28 flex items-center justify-center mb-3">
                                            {item.displayImage ? (
                                                <img
                                                    src={getImageSrc(item.displayImage)}
                                                    alt={item.displayTitle}
                                                    className="max-w-full max-h-full object-contain drop-shadow-md hover:scale-105 transition-transform duration-300"
                                                />
                                            ) : (
                                                <div className="w-16 h-16 bg-white/50 flex items-center justify-center text-gray-400 rounded-full text-[10px]">
                                                    S/ Foto
                                                </div>
                                            )}
                                        </div>

                                        {/* TEXTO */}
                                        <div className="text-center px-1 flex flex-col gap-1">
                                            <h3 className="font-bold text-[#003366] text-[10px] uppercase leading-tight line-clamp-2">
                                                {item.displayTitle}
                                            </h3>

                                            <span className="text-[9px] font-black bg-white/40 text-[#003366] px-2 py-0.5 rounded-full border border-[#003366]/10">
                                                {item.volume}
                                            </span>
                                        </div>
                                    </div>

                                    {/* BOTÃO */}
                                    <div className="absolute -bottom-3 left-4 bg-[#009FE3] text-white text-[9px] font-bold px-4 py-1.5 rounded-full shadow-md uppercase">
                                        Saiba mais
                                    </div>
                                </div>
                            ))}

                        </div>
                    ) : (
                        <div className="text-center py-16 border-2 border-dashed border-gray-100 rounded-2xl">
                            <p className="text-gray-400 text-sm">
                                Sem variações para exibir.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}