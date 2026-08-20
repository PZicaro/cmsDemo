import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";
import AuthButton from "../../components/auth/AuthButton";

export default function ForgotPassword() {
  const API_URL = import.meta.env.VITE_API_URL;
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/forgotpassword`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            email
          }),
        }
      );

      const data = await response.json();
      console.log(data)

      if (!response.ok) {
        throw new Error(
          data.message ||
          "Erro ao enviar código"
        );
      }

      // envia email para próxima tela
      navigate(
        "/cms/verify-code",
        {
          state: {
            email
          }
        }
      );

    } catch (error) {
      console.error(error);

      alert(
        error.message
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Recuperar senha"
      subtitle="Digite seu e-mail para receber o código de verificação"
    >
      <form onSubmit={handleSubmit}>
        <AuthInput
          label="Email Institucional"
          type="email"
          placeholder="seu@email.com"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          required
        />

        <AuthButton
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Enviando..."
            : "Enviar Código"}
        </AuthButton>

        <div className="mt-8 text-center">
          <Link
            to="/cms/login"
            className="text-xs text-dark/60 underline hover:text-dark transition-opacity"
          >
            Voltar para o Login
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}