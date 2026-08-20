import React from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export default function FeedbackModal({ isOpen, onClose, type = "success", title, message, buttonText = "Ok, entendi" }) {
  if (!isOpen) return null;

  const isSuccess = type === "success";

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden border border-dark/5 animate-in fade-in zoom-in duration-200">
        
        <div className="flex justify-end p-4">
          <button onClick={onClose} className="text-gray-400 hover:text-dark transition-colors cursor-pointer">
            <X size={20} />
          </button>
        </div>

        <div className="px-8 pb-10 flex flex-col items-center text-center">
          <div className={`mb-6 p-4 rounded-full ${isSuccess ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}`}>
            {isSuccess ? <CheckCircle2 size={48} strokeWidth={1.5} /> : <AlertCircle size={48} strokeWidth={1.5} />}
          </div>

          <h3 className="text-xl font-bold text-dark font-sans mb-2">
            {title}
          </h3>
          <p className="text-sm text-gray-500 font-sans leading-relaxed">
            {message}
          </p>

          <button
            onClick={onClose}
            className={`mt-8 w-full py-3 rounded-xl font-bold text-white transition-all shadow-lg active:scale-95 cursor-pointer ${
              isSuccess ? "bg-dark hover:bg-dark/90 shadow-dark/20" : "bg-red-600 hover:bg-red-700 shadow-red-200"
            }`}
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}