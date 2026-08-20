import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const API_URL = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Token inválido");
        }

        const data = await response.json();

        setUser(data.user);

        console.log("logado", data);


        if (
          data.user.role === "no_permission" &&
          location.pathname !== "/cms/profile" &&
          location.pathname !== "/cms/sem-permissao"
        ) {
          navigate("/cms/sem-permissao");
        }

      } catch (error) {
        console.log("Token inválido ou expirado");

        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);

        navigate("/login");
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, [navigate, location.pathname]);

  function login(userData, token) {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));

    setUser(userData);

    if (userData.role === "no_permission") {
      navigate("/sem-permissao");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);

    navigate("/cms/login");
  }

  return (
    <AuthContext.Provider
      value={{
        signed: !!user,
        user,
        setUser,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}