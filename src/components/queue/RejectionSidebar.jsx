import React from "react";
import { X } from "lucide-react";

export default function RejectionSidebar({ comment, setComment, onCancel, onConfirm, title = "Motivo da Rejeição" }) {
  return (
    <div className="w-[380px] bg-white border border-dark rounded-3xl p-8 shadow-2xl animate-in fade-in slide-in-from-right-10 duration-500 sticky top-8">
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm font-bold text-dark italic uppercase tracking-wider">{title}</span>
        <button onClick={onCancel} className="p-1.5 hover:bg-black/5 rounded-full transition-colors cursor-pointer text-dark">
          <X size={20} />
        </button>
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Descreva o motivo..."
        className="w-full h-40 p-4 bg-white border border-dark/20 rounded-2xl focus:outline-none focus:border-dark transition-all font-sans text-sm resize-none mb-8 shadow-inner"
      />

    <button
      onClick={(e) => {
        e.stopPropagation();
        onConfirm();
      }}
      className="w-full py-3.5 bg-warning text-white rounded-xl font-bold shadow-lg shadow-warning/20 hover:opacity-90 transition-all active:scale-95 cursor-pointer uppercase text-xs tracking-widest"
    >
      Confirmar
    </button>
    </div>
  );
}