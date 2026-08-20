import React from "react";
import { motion } from "framer-motion";
import { Feather } from "lucide-react";

// Mesmo tratamento do Login.tsx do youfollow/admin: fundo navy escuro
// (dark-950), badge do logo em quadrado laranja acima do card, card
// branco com sombra forte.
export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center font-sans bg-dark-950 px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="flex items-center gap-2 justify-center mb-8">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-white shadow-lg shadow-primary/30">
            <Feather className="w-5 h-5" strokeWidth={2.4} />
          </span>
          <span className="font-nobel text-xl tracking-tight text-white">
            Nimbus<span className="text-primary">Studio</span>
          </span>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-2xl shadow-dark-950/40">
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
