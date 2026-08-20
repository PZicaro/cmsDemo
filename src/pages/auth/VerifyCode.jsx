import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";
import AuthButton from "../../components/auth/AuthButton";
import FeedbackModal from "../../components/modals/FeedbackModal";



export default function VerifyCode() {

  const API_URL = import.meta.env.VITE_API_URL;

  const navigate = useNavigate();

  const [code, setCode] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const [codeVerified, setCodeVerified] =
    useState(false);

  const [verifiedEmail, setVerifiedEmail] =
    useState("");

  const [feedback, setFeedback] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
    onCloseAction: null,
  });

  const closeFeedback = () => {

    const action = feedback.onCloseAction;

    setFeedback((prev) => ({ ...prev, isOpen: false }));

    if (action) {
      action();
    }

  };

  const showError = (title, message) => {

    setFeedback({
      isOpen: true,
      type: "error",
      title,
      message,
      onCloseAction: null,
    });

  };

  const showSuccess = (title, message, onCloseAction = null) => {

    setFeedback({
      isOpen: true,
      type: "success",
      title,
      message,
      onCloseAction,
    });

  };

  const handleVerifyCode = async (e) => {

    e.preventDefault();

    try {

      setLoading(true);

      const verifyResponse = await fetch(
        `${API_URL}/api/verify-code`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code: code.trim(),
          }),
        }
      );

      const verifyData =
        await verifyResponse.json();

      if (!verifyResponse.ok) {

        throw new Error(
          verifyData.message ||
          "Código inválido"
        );

      }

      setVerifiedEmail(verifyData.email);

      setCodeVerified(true);

    } catch (error) {

      console.log(error);

      showError("Ops!", error.message);

    } finally {

      setLoading(false);

    }

  };

  const handleResetPassword = async (e) => {

    e.preventDefault();

    try {

      if (password !== confirmPassword) {
        throw new Error(
          "As senhas não coincidem"
        );
      }

      setLoading(true);

      const resetResponse = await fetch(
        `${API_URL}/api/reset-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: verifiedEmail,
            code: code.trim(),
            password: password,
            password_confirmation:
              confirmPassword,
          }),
        }
      );

      const resetData =
        await resetResponse.json();

      if (!resetResponse.ok) {

        throw new Error(
          resetData.message ||
          "Erro ao redefinir senha"
        );

      }

      showSuccess(
        "Sucesso!",
        "Senha alterada com sucesso!",
        () => navigate("/cms/login")
      );

    } catch (error) {

      console.log(error);

      showError("Ops!", error.message);

    } finally {

      setLoading(false);

    }

  };

  return (
  <>
    <AuthLayout
      title="Redefinir Senha"
      subtitle={
        codeVerified
          ? "Digite sua nova senha"
          : "Digite o código de verificação"
      }
    >

      <form
        onSubmit={
          codeVerified
            ? handleResetPassword
            : handleVerifyCode
        }
      >

        {!codeVerified && (
          <p className="text-xs text-dark/60 bg-surface border border-dark/10 rounded-lg px-3 py-2 mb-4">
            Demo — use o código 123456.
          </p>
        )}

        <AuthInput
          label="Código de Verificação"
          type="text"
          placeholder="000000"
          maxLength={6}
          value={code}
          onChange={(e) => {

            const onlyNumbers =
              e.target.value.replace(/\D/g, "");

            setCode(onlyNumbers);

          }}
          className="
          text-center
          tracking-[1em]
          font-bold
          text-lg
          "
          required
          disabled={codeVerified}
        />

        {
          codeVerified && (
            <>
              <AuthInput
                label="Nova Senha"
                type="password"
                placeholder="********"
                value={password}
                onChange={(e) =>
                  setPassword(
                    e.target.value
                  )
                }
                required
              />

              <AuthInput
                label="Confirmar Nova Senha"
                type="password"
                placeholder="********"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(
                    e.target.value
                  )
                }
                required
              />
            </>
          )
        }

        <AuthButton
          type="submit"
          disabled={loading}
        >
          {
            loading
              ? (
                codeVerified
                  ? "Alterando..."
                  : "Verificando..."
              )
              : (
                codeVerified
                  ? "Alterar Senha"
                  : "Verificar Código"
              )
          }
        </AuthButton>

        <div className="
        mt-8
        text-center
        ">

          <Link
            to="/cms/login"
            className="
            text-xs
            text-dark/60
            underline
            hover:text-dark
            transition-opacity
            "
          >
            Voltar para o Login
          </Link>

        </div>

      </form>


    </AuthLayout>
    
    <FeedbackModal
        isOpen={feedback.isOpen}
        onClose={closeFeedback}
        type={feedback.type}
        title={feedback.title}
        message={feedback.message}
      />
  </>
    

  );

}
