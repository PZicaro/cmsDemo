import React from "react";

export default function AuthButton({ children, ...props }) {
  return (
    <button 
      {...props}
      className="w-full py-3.5 mt-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold transition-all cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {children}
    </button>
  );
}