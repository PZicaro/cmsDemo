import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AuthInput({
  label,
  type,
  ...props
}) {
  const [showPassword, setShowPassword] =
    useState(false);

  const isPassword = type === "password";

  return (
    <div className="mb-5">
      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </label>

      <div className="relative">
        <input
          {...props}
          type={
            isPassword
              ? showPassword
                ? "text"
                : "password"
              : type
          }
          className={`
            w-full border border-slate-200 px-4 py-2.5 rounded-xl
            outline-none text-dark text-sm
            transition-colors
            focus:border-primary/60 focus:ring-2 focus:ring-primary/10
            placeholder:text-dark/30
            ${isPassword ? "pr-12" : ""}
          `}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() =>
              setShowPassword((prev) => !prev)
            }
            className="
              absolute
              right-4
              top-1/2
              -translate-y-1/2
              text-gray-400
              hover:text-gray-600
              transition
              cursor-pointer
            "
          >
            {showPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        )}
      </div>
    </div>
  );
}