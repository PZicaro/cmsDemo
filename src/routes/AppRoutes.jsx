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
    return <Navigate to="/cms/login" replace />;
  }

  if (
    roles.length > 0 &&
    !roles.includes(user?.role)
  ) {
    return <Navigate to="/cms/sem-permissao" replace />;
  }

  return <Outlet />;
}
export default function AppRoutes() {
  return (
      <BrowserRouter>
    <AuthProvider>
        <Routes>
          {/* públicas */}
          <Route path="/cms/login" element={<Login />} />
          <Route path="/cms/register" element={<Register />} />
          <Route path="/cms/forgot-password" element={<ForgotPassword />} />
          <Route path="/cms/verify-code" element={<VerifyCode />} />

          {/* privadas */}
            
          <Route path="/cms/" element={<AppLayout />}>

            {/* Rotas privadas */}
            <Route element={<PrivateRoute />}>

              <Route
                index
                element={<Navigate to="/cms/customization" replace />}
              />

              <Route
                path="/cms/customization"
                element={<Customization />}
              />
              <Route
                path="/cms/contentEditor/:id"
                element={<ContentEditor />}
              />

              <Route
                path="/cms/catalog"
                element={<ProductCatalog />}
              />

              <Route
                path="/cms/history"
                element={<History />}
              />

              <Route
                path="/cms/profile"
                element={<Profile />}
              />

            </Route>
            

            {/* Apenas admin */}
            <Route element={<PrivateRoute roles={["admin"]} />}>

              <Route
                path="/cms/queue"
                element={<ReviewQueue />}
              />

            </Route>

            <Route
              path="/cms/sem-permissao"
              element={<NoPermission />}
            />

            </Route>
          <Route path="*" element={<Navigate to="/cms/login" replace />} />
          
        </Routes>
    </AuthProvider>
      </BrowserRouter>
  );
}