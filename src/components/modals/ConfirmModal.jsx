import React from "react";
import { X, AlertTriangle, HelpCircle } from "lucide-react";

export default function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = "Confirmar",
    cancelText = "Cancelar",
    isDanger = false
}) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden border border-dark/5 animate-in fade-in zoom-in duration-200">

                <div className="flex justify-end p-4">
                    <button onClick={onClose} className="text-gray-400 hover:text-dark transition-colors cursor-pointer">
                        <X size={20} />
                    </button>
                </div>

                <div className="px-8 pb-10 flex flex-col items-center text-center">
                    <div className={`mb-6 p-4 rounded-full ${isDanger ? "bg-red-100 text-red-600" : "bg-gray-100 text-dark"}`}>
                        {isDanger ? <AlertTriangle size={48} strokeWidth={1.5} /> : <HelpCircle size={48} strokeWidth={1.5} />}
                    </div>

                    <h3 className="text-xl font-bold text-dark font-sans mb-2">
                        {title}
                    </h3>
                    <p className="text-sm text-gray-500 font-sans leading-relaxed">
                        {message}
                    </p>

                    <div className="mt-8 flex gap-3 w-full">
                        <button
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl font-bold text-dark bg-gray-100 hover:bg-gray-200 transition-colors active:scale-95 cursor-pointer"
                        >
                            {cancelText}
                        </button>
                        <button
                            onClick={onConfirm}
                            className={`flex-1 py-3 rounded-xl font-bold text-white transition-all shadow-lg active:scale-95 cursor-pointer ${isDanger ? "bg-red-600 hover:bg-red-700 shadow-red-200" : "bg-dark hover:bg-dark/90 shadow-dark/20"
                                }`}
                        >
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}