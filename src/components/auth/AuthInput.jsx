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
      <label className="block text-[10px] text-dark/50 uppercase font-bold mb-2 tracking-[0.2em]">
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
            w-full bg-surface border border-dark/10 px-4 py-3 rounded-xl
            outline-none text-dark text-sm
            focus:ring-2 focus:ring-primary/40 focus:border-primary/40
            transition-all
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