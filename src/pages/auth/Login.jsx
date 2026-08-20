import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";
import AuthButton from "../../components/auth/AuthButton";

export default function Login() {
  const API_URL = import.meta.env.VITE_API_URL;
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      console.log("RESPONSE:", data);

      if (!response.ok) {
        setError(
          data.message || "E-mail ou senha incorretos."
        );
        return;
      }

      login(data.user, data.token);

      navigate("/cms/customization");
    } catch (err) {
      console.error(err);
      setError("Erro ao conectar com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Bem-vindo de volta"
      subtitle="Acesse o painel administrativo do site"
    >
      <p className="text-xs text-dark/60 bg-surface border border-dark/10 rounded-lg px-3 py-2 mb-4">
        Demo — qualquer email e senha entram no painel.
      </p>

      <form onSubmit={handleSubmit}>
        <AuthInput
          label="Email"
          type="email"
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {/* Campo senha com botão mostrar */}
        <div className="relative mb-4">
          <AuthInput
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="button"
            onClick={() =>
              setShowPassword((prev) => !prev)
            }
            className="
              absolute 
              right-4 
              top-[37px]
              text-dark/40
              hover:text-dark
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
        </div>

        {error && (
          <p className="text-danger text-xs italic mb-4">
            {error}
          </p>
        )}

        <AuthButton type="submit">
          {loading ? "Entrando..." : "Sign In"}
        </AuthButton>

        <div className="mt-8 flex flex-col items-center gap-4">
          <Link
            to="/cms/forgot-password"
            className="text-xs text-dark/60 underline hover:text-dark"
          >
            Esqueceu a senha?
          </Link>

          <Link
            to="/cms/register"
            className="text-xs text-primary font-bold hover:opacity-80"
          >
            Crie uma conta
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}