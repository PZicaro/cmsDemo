import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { AuthProvider, useAuth } from "../context/AuthContext";
import AppLayout from "../components/layout/AppLayout";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";
import VerifyCode from "../pages/auth/VerifyCode";
import Customization from "../pages/customization/Customization";
import ContentEditor from "../pages/editor/ContentEditor";
import ProductCatalog from "../pages/catalog/ProductCatalog";
import ReviewQueue from "../pages/queue/ReviewQueue";
import History from "../pages/history/History";
import Profile from "../pages/profile/Profile";
import NoPermission from "../pages/NoPermission";

function PrivateRoute({ roles = [] }) {

  const { signed, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black text-white">
        <div className="flex flex-col items-center gap-4 animate-fade-down">

          <div className="w-12 h-12 border-4 border-gray-600 border-t-white rounded-full animate-spin"></div>

          <p className="text-gray-300 text-sm tracking-wide animate-pulse">
            Carregando...
          </p>

        </div>
      </div>
    );
  }

  if (!signed) {
    return <Navigate to="/login" replace />;
  }

  if (
    roles.length > 0 &&
    !roles.includes(user?.role)
  ) {
    return <Navigate to="/sem-permissao" replace />;
  }

  return <Outlet />;
}
export default function AppRoutes() {
  return (
      <BrowserRouter>
    <AuthProvider>
        <Routes>
          {/* públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-code" element={<VerifyCode />} />

          {/* privadas */}
            
          <Route path="/" element={<AppLayout />}>

            {/* Rotas privadas */}
            <Route element={<PrivateRoute />}>

              <Route
                index
                element={<Navigate to="/customization" replace />}
              />

              <Route
                path="/customization"
                element={<Customization />}
              />
              <Route
                path="/contentEditor/:id"
                element={<ContentEditor />}
              />

              <Route
                path="/catalog"
                element={<ProductCatalog />}
              />

              <Route
                path="/history"
                element={<History />}
              />

              <Route
                path="/profile"
                element={<Profile />}
              />

            </Route>
            

            {/* Apenas admin */}
            <Route element={<PrivateRoute roles={["admin"]} />}>

              <Route
                path="/queue"
                element={<ReviewQueue />}
              />

            </Route>

            <Route
              path="/sem-permissao"
              element={<NoPermission />}
            />

            </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
          
        </Routes>
    </AuthProvider>
      </BrowserRouter>
  );
}