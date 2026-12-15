import { Link, Outlet, useNavigate } from "react-router-dom";
import { Building2, LogOut, UserCircle2 } from "lucide-react";
import { useAuth } from "../../features/auth/auth-context";

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-decameron-navy text-white shadow-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-decameron-gold text-decameron-navy">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-wide">Hoteles Decameron</span>
              <span className="block text-[11px] text-slate-300">
                Dirección de Operaciones Hoteleras
              </span>
            </div>
          </Link>

          <nav aria-label="Navegación principal" className="flex items-center gap-3 text-sm">
            <Link
              to="/"
              className="rounded-md px-3 py-1.5 font-medium text-slate-100 transition hover:bg-white/10"
            >
              Hoteles
            </Link>
            {user && (
              <div className="flex items-center gap-2.5 border-l border-white/20 pl-3">
                <span className="hidden items-center gap-1.5 text-xs text-slate-200 sm:inline-flex">
                  <UserCircle2 className="h-4 w-4 text-decameron-gold" />
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex items-center gap-1 rounded-md border border-white/25 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-white/10"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Salir
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-3 text-center text-xs text-slate-500">
        Hoteles Decameron de Colombia · Sistema de Gestión Hotelera RESTful
      </footer>
    </div>
  );
}
