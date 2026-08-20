import { NavLink, Link } from "react-router-dom";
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

const BASE_URL = import.meta.env.VITE_API_URL || "";

const NAV = [
  { to: "/customization", label: "Personalizações", icon: LayoutGrid, roles: ["admin", "editor"] },
  { to: "/catalog", label: "Produtos", icon: Package, roles: ["admin", "editor"] },
  { to: "/queue", label: "Análise", icon: Search, roles: ["admin"] },
  { to: "/history", label: "Histórico", icon: History, roles: ["admin", "editor"] },
];

// Mesma estrutura do Layout.tsx do youfollow/admin: sidebar fixa à
// esquerda (logo no topo, menu no meio, usuário + sair embaixo), só que
// com a navegação da Nimbus Studio.
export default function Sidebar() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const filteredNav = NAV.filter((item) => item.roles.includes(user.role));

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-white shadow-sm shadow-primary/30">
          <Feather className="h-5 w-5" strokeWidth={2.4} />
        </span>
        <div>
          <p className="text-base font-extrabold leading-tight text-dark">
            Nimbus<span className="text-primary">Studio</span>
          </p>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Painel administrativo
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-6">
        <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Menu
        </p>
        <div className="mt-1 space-y-0.5">
          {filteredNav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive ? "bg-primary/10 text-primary" : "text-slate-600 hover:bg-slate-50"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="border-t border-slate-100 p-4">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <Link
            to="/profile"
            title="Ver perfil"
            className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-dark/10 bg-surface"
          >
            <img
              src={user?.image_url ? `${BASE_URL}/storage/${user.image_url}` : "/img/icon.svg"}
              alt="Perfil"
              className="h-full w-full object-cover"
              onError={(e) => {
                e.target.src = "/img/icon.svg";
              }}
            />
          </Link>
          <Link to="/profile" className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-dark">{user?.name}</p>
            <p className="truncate text-xs capitalize text-slate-400">{user?.role}</p>
          </Link>
          <Link
            to="/profile"
            title="Configurar"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-dark"
          >
            <Settings className="h-4 w-4" />
          </Link>
          <button
            onClick={logout}
            title="Sair"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
