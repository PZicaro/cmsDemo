import React from "react";

export default function AuthButton({ children, ...props }) {
  return (
    <button
      {...props}
      className="w-full py-3 mt-4 bg-primary hover:bg-primary/90 text-white text-sm rounded-xl font-bold shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
    >
      {children}
    </button>
  );
}