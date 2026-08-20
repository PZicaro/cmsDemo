import { useState } from "react";
import { useNavigate } from "react-router-dom";

import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";
import AuthButton from "../../components/auth/AuthButton";
import FeedbackModal from "../../components/modals/FeedbackModal";

export default function Register() {
  const API_URL = import.meta.env.VITE_API_URL || "";
  
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);

  const [modal, setModal] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: ""
  });

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  function openModal(type, title, message) {
    setModal({
      isOpen: true,
      type,
      title,
      message
    });
  }

  function closeModal() {
    const currentType = modal.type;

    setModal((prev) => ({
      ...prev,
      isOpen: false
    }));

    if (currentType === "success") {
      navigate("/login");
    }
  }


  function validatePassword(password) {
    const minLength = password.length >= 8;
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    return minLength && hasNumber && hasSpecial;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validatePassword(form.password)) {
      openModal(
        "error",
        "Senha inválida",
        "A senha deve ter no mínimo 8 caracteres, conter pelo menos um número e um caractere especial."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        openModal(
          "error",
          "Erro ao registrar",
          data?.message ||
          data?.errors?.email?.[0] ||
          "Verifique os dados e tente novamente."
        );
        return;
      }

      openModal(
        "success",
        "Conta criada",
        "Usuário registrado com sucesso "
      );

    } catch (error) {
      openModal(
        "error",
        "Erro de conexão",
        "Não foi possível conectar ao servidor."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <FeedbackModal
        isOpen={modal.isOpen}
        onClose={closeModal}
        type={modal.type}
        title={modal.title}
        message={modal.message}
      />

      <AuthLayout title="Comece agora" subtitle="Crie sua conta administrativa">
        <form onSubmit={handleSubmit}>
          <AuthInput
            label="Nome Completo"
            name="name"
            type="text"
            placeholder="Ex: Ana Silva"
            onChange={handleChange}
          />

          <AuthInput
            label="Email"
            name="email"
            type="email"
            placeholder="seu@email.com"
            onChange={handleChange}
          />

          <AuthInput
            label="Senha"
            name="password"
            type="password"
            placeholder="Mínimo 8 caracteres"
            onChange={handleChange}
          />
          
          <AuthButton type="submit">
            {loading ? "Criando..." : "Criar Conta"}
          </AuthButton>

          <div className="mt-6 text-center">
            <p className="text-xs text-dark/60">
              Já tem conta?{" "}
              <a href="/login" className="font-bold text-primary underline">
                Entrar
              </a>
            </p>
          </div>
        </form>
      </AuthLayout>
    </>
  );
}