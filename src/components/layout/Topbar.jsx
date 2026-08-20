import { NavLink, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutGrid,
  Package,
  Search,
  LogOut,
  History,
  Settings,
  Feather,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const BASE_URL = import.meta.env.VITE_API_URL;

const NAV = [
  { to: "/cms/customization", label: "Personalizações", icon: LayoutGrid, roles: ["admin", "editor"] },
  { to: "/cms/catalog", label: "Produtos", icon: Package, roles: ["admin", "editor"] },
  { to: "/cms/queue", label: "Análise", icon: Search, roles: ["admin"] },
  { to: "/cms/history", label: "Histórico", icon: History, roles: ["admin", "editor"] },
];

export default function Topbar() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const filteredNav = NAV.filter((item) => item.roles.includes(user.role));

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-dark/10 text-dark">
      <div className="max-w-[1600px] mx-auto flex items-center gap-8 px-6 h-16">
        <Link to="/cms/customization" className="flex items-center gap-2 shrink-0">
          <Feather className="w-5 h-5 text-primary" />
          <span className="font-nobel text-lg">Nimbus Studio</span>
        </Link>

        <nav className="flex items-center gap-1 flex-1 overflow-x-auto no-scrollbar h-full">
          {filteredNav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative flex items-center gap-2 px-3 h-full text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                  isActive ? "text-dark" : "text-dark/45 hover:text-dark"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="topbar-active-underline"
                      className="absolute left-0 right-0 -bottom-px h-[2px] bg-primary rounded-full"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 shrink-0">
          <NavLink
            to="/cms/profile"
            title="Ver perfil"
            className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full hover:bg-surface transition-colors"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden border border-dark/10 bg-surface shrink-0">
              <img
                src={user?.image_url ? `${BASE_URL}/storage/${user.image_url}` : "/cms/img/icon.svg"}
                alt="Perfil"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = "/cms/img/icon.svg";
                }}
              />
            </div>
            <div className="hidden sm:block leading-tight">
              <p className="text-xs font-semibold">{user?.name}</p>
              <p className="text-[10px] text-dark/40 capitalize">{user?.role}</p>
            </div>
          </NavLink>

          <NavLink
            to="/cms/profile"
            title="Configurar"
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface transition-colors text-dark/50 hover:text-dark"
          >
            <Settings className="w-4 h-4" />
          </NavLink>

          <button
            onClick={logout}
            title="Sair"
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface transition-colors text-dark/50 hover:text-dark cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
