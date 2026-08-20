import React, { useEffect, useState } from "react";
import { Eye, SquarePen, Trash2, Layers } from "lucide-react";
import ConfirmModal from "../modals/ConfirmModal";

export default function ProductTableRow({ product, onEdit, onView, onDelete, isCompact }) {

    const API_URL = import.meta.env.VITE_API_URL || "";
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    const totalVariants = product.variants?.length || 0;
    
    useEffect(()=> {
        console.log('testando888iui', product)
    },[product])
    const getMainVariant = (variants = []) => {
        if (!variants.length) return null;
        const featured = variants.find(
            (v) => v.emphasis === 1 || v.featured === true
        );

        return featured || variants[0];
    };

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

    const mainVariant = getMainVariant(product.variants);
    const mainImage = mainVariant
        ? getImageSrc(mainVariant.url_image || mainVariant.image)
        : null;

    const handleDeleteClick = () => {
        setIsConfirmOpen(true);
    };

    const handleConfirmDelete = () => {
        setIsConfirmOpen(false);
        if (onDelete) {
            onDelete(product.id);
        }
    };

    return (
        <>
            <tr className="hover:bg-gray-50 transition-colors group border-b border-dark/5">

                {/* ID */}
                <td className="px-6 py-4 font-medium text-dark italic whitespace-nowrap">
                    3201{product.id.toString().padStart(2, "0")}
                </td>

                {/* PRODUTO + IMAGEM */}
                <td className="px-6 py-4 min-w-[240px]">
                    <div className="flex items-center gap-3">

                        {/* IMAGEM */}
                        <div className="w-12 h-12 bg-gray-50 rounded-lg border border-dark/10 flex items-center justify-center overflow-hidden shrink-0">
                            {mainImage ? (
                                <img
                                    src={mainImage}
                                    className="w-full h-full object-contain"
                                    alt="Produto"
                                />
                            ) : (
                                <span className="text-[8px] text-gray-300">IMG</span>
                            )}
                        </div>

                        {/* TEXTO */}
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-dark text-base leading-tight">
                                    {product.title}
                                </span>
                                <span className="bg-dark text-white text-[10px] px-1.5 py-0.5 rounded font-mono font-bold shrink-0">
                                    {product.volume}
                                </span>
                            </div>
                            <span className="text-[10px] text-primary uppercase font-bold tracking-wider mt-0.5">
                                {product.brand}
                            </span>
                        </div>

                    </div>
                </td>

                {/* CATEGORIA */}
                <td className="px-4 py-4 text-dark text-center font-medium">
                    {product.category}
                </td>

                {/* VARIAÇÕES */}
                {!isCompact && (
                    <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-3">
                            <div className="flex -space-x-1.5">
                                {product.variants?.slice(0, 4).map((v) => (
                                    <div
                                        key={v.id}
                                        className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                                        title={v.label}
                                        style={{ backgroundColor: v.color }}
                                    />
                                ))}
                                {totalVariants > 4 && (
                                    <div className="w-4 h-4 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[8px] font-bold text-gray-600">
                                        +{totalVariants - 4}
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-1.5 bg-[#F3F3F3] px-2 py-1 rounded-md border border-dark/5">
                                <Layers size={12} className="text-primary" />
                                <span className="text-xs font-bold text-dark">
                                    {totalVariants}
                                </span>
                            </div>
                        </div>
                    </td>
                )}

                {/* AÇÕES */}
                <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-3 text-dark">
                        <button
                            onClick={() => onView(product)}
                            className="hover:text-primary transition-colors cursor-pointer"
                            title="Ver Detalhes"
                        >
                            <Eye className="w-5 h-5" />
                        </button>

                        <button
                            onClick={() => onEdit(product)}
                            className="hover:text-primary transition-colors cursor-pointer"
                            title="Editar Produto"
                        >
                            <SquarePen className="w-5 h-5" />
                        </button>

                        <button
                            onClick={handleDeleteClick}
                            className="hover:text-red-500 transition-colors cursor-pointer"
                            title="Excluir"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                </td>
            </tr>

            {/* MODAL */}
            <ConfirmModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Excluir Produto"
                message={`Tem certeza que deseja excluir o produto "${product.title}"? Esta ação não pode ser desfeita.`}
                confirmText="Sim, excluir"
                cancelText="Cancelar"
                isDanger={true}
            />
        </>
    );
}
