import React, { useEffect, useState } from "react";
import {
  Camera,
  Edit2,
  Eye,
  EyeOff
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import FeedbackModal from "../../components/modals/FeedbackModal";

export default function Profile() {
  const BASE_URL = import.meta.env.VITE_API_URL || "";
  const { user, setUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [feedback, setFeedback] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: ""
  });

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

    const API_URL = import.meta.env.VITE_API_URL || "";


  useEffect(() => {
    return () => {
      if (imageFile) {
        URL.revokeObjectURL(imageFile);
      }
    };
  }, [imageFile]);

  const toggleEdit = () => {
    setIsEditing(!isEditing);

    if (isEditing) {
      setFormData({
        ...formData,
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      setImageFile(null);
    }
  };

  const handleSave = async () => {
    try {
      if (!formData.currentPassword) {
        return setFeedback({
          isOpen: true,
          type: "error",
          title: "Erro",
          message: "Informe a senha atual"
        });
      }

      if (
        formData.newPassword &&
        formData.newPassword !==
          formData.confirmPassword
      ) {
        return setFeedback({
          isOpen: true,
          type: "error",
          title: "Erro",
          message: "As senhas não coincidem"
        });
      }

      const response = await fetch(
        `${API_URL}/api/user/profile`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem(
              "token"
            )}`
          },
          body: (() => {
            const form = new FormData();

            form.append("_method", "PUT");
            form.append(
              "name",
              formData.name
            );
            form.append(
              "email",
              formData.email
            );
            form.append(
              "current_password",
              formData.currentPassword
            );

            if (formData.newPassword) {
              form.append(
                "password",
                formData.newPassword
              );

              form.append(
                "password_confirmation",
                formData.confirmPassword
              );
            }

            if (imageFile) {
              form.append(
                "image",
                imageFile
              );
            }

            return form;
          })()
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw data;
      }

      setUser(data.user);

      setImageFile(null);

      setFeedback({
        isOpen: true,
        type: "success",
        title: "Sucesso!",
        message:
          "Perfil atualizado com sucesso"
      });

      setIsEditing(false);
    } catch (err) {
      console.error(err);

      setFeedback({
        isOpen: true,
        type: "error",
        title: "Erro",
        message:
          err?.message ||
          err?.error ||
          "Erro ao atualizar perfil"
      });
    }
  };

  return (
    <div className="w-full h-full flex flex-col font-sans overflow-hidden bg-transparent">
      <div className="shrink-0 mb-8">
        <h1 className="text-3xl font-bold text-dark">
          Meu Perfil
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-10">
        <div className="max-w-4xl mx-auto space-y-6">

          <div className="border border-dark rounded-xl bg-white overflow-hidden shadow-sm">
            <div className="bg-[#F3F3F3] border-b border-dark px-6 py-3 flex justify-between items-center">
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                Identidade
              </span>

              <span className="text-[10px] font-bold uppercase text-dark bg-white border border-dark px-2 py-0.5 rounded">
                ID: {user?.id}
              </span>
            </div>

            <div className="p-8 flex flex-col md:flex-row items-center gap-8">
              <div className="relative group">
                <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-dark p-1 bg-white">
                  <img
                    src={
                      user?.image_url
                        ? `${BASE_URL}/storage/${user.image_url}`
                        : "/img/icon.svg"
                    }
                    alt="Perfil"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>

                {isEditing && (
                  <label className="absolute inset-0 bg-dark/60 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <Camera size={24} />

                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={(e) =>
                        setImageFile(
                          e.target.files[0]
                        )
                      }
                    />
                  </label>
                )}
              </div>

              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold">
                  {formData.name}
                </h2>

                <p className="text-primary">
                  {formData.email}
                </p>
              </div>
            </div>
          </div>

          {!isEditing ? (
            <div className="flex justify-end">
              <button
                onClick={toggleEdit}
                className="flex items-center gap-2 bg-dark text-white px-8 py-3 rounded-xl font-bold"
              >
                <Edit2 size={18} />
                Editar Perfil
              </button>
            </div>
          ) : (
            <div className="border border-dark rounded-xl bg-white p-8 space-y-6">

              <input
                type="text"
                placeholder="Nome"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value
                  })
                }
                className="w-full border p-2 rounded"
              />

              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    email: e.target.value
                  })
                }
                className="w-full border p-2 rounded"
              />

              {[
                {
                  key: "current",
                  field: "currentPassword",
                  placeholder: "Senha atual"
                },
                {
                  key: "new",
                  field: "newPassword",
                  placeholder: "Nova senha"
                },
                {
                  key: "confirm",
                  field: "confirmPassword",
                  placeholder:
                    "Confirmar nova senha"
                }
              ].map((item) => (
                <div
                  key={item.key}
                  className="relative"
                >
                  <input
                    type={
                      showPasswords[
                        item.key
                      ]
                        ? "text"
                        : "password"
                    }
                    placeholder={
                      item.placeholder
                    }
                    value={
                      formData[
                        item.field
                      ]
                    }
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [item.field]:
                          e.target.value
                      })
                    }
                    className="w-full border p-2 rounded pr-10"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords(
                        (prev) => ({
                          ...prev,
                          [item.key]:
                            !prev[
                              item.key
                            ]
                        })
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showPasswords[
                      item.key
                    ] ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              ))}

              <div className="flex gap-3 justify-end">
                <button
                  onClick={toggleEdit}
                >
                  Cancelar
                </button>

                <button
                  onClick={handleSave}
                  className="bg-black text-white px-4 py-2 rounded"
                >
                  Salvar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <FeedbackModal
        isOpen={feedback.isOpen}
        type={feedback.type}
        title={feedback.title}
        message={feedback.message}
        onClose={() =>
          setFeedback({
            ...feedback,
            isOpen: false
          })
        }
      />
    </div>
  );
}