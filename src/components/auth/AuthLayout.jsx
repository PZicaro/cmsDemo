import React from "react";
import { motion } from "framer-motion";
import { Feather } from "lucide-react";

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center font-sans bg-surface px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="flex items-center gap-2 justify-center mb-8 text-dark">
          <Feather className="w-5 h-5 text-primary" />
          <span className="font-nobel text-lg tracking-tight">Nimbus Studio</span>
        </div>

        <div className="bg-white border border-dark/10 p-8 rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.04)]">
          <div className="mb-7 text-center">
            <h1 className="text-xl font-nobel text-dark mb-1.5">{title}</h1>
            <p className="text-dark/50 text-sm">{subtitle}</p>
          </div>

          {children}
        </div>
      </motion.div>
    </div>
  );
}
