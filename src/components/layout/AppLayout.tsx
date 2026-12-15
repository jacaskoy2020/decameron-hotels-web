import { Link, Outlet, useNavigate } from "react-router-dom";
import { LogOut, UserCircle2 } from "lucide-react";
import { useAuth } from "../../features/auth/auth-context";
import { DecameronLogo } from "../ui/DecameronLogo";

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b-[3px] border-decameron-gold bg-gradient-to-r from-decameron-navy via-decameron-blue to-decameron-sky text-white shadow-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="transition hover:opacity-95">
            <DecameronLogo variant="light" compact />
          </Link>

          <nav aria-label="Navegación principal" className="flex items-center gap-3 text-sm">
            <Link
              to="/"
              className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-white transition hover:bg-white/20"
            >
              Hoteles
            </Link>
            {user && (
              <div className="flex items-center gap-2.5 border-l border-white/25 pl-3">
                <span className="hidden items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-sky-50 sm:inline-flex">
                  <UserCircle2 className="h-4 w-4 text-decameron-sun" />
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/35 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-white/20"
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
        <span className="font-semibold text-decameron-navy">Hoteles Decameron de Colombia</span> ·
        All Inclusive Hotels &amp; Resorts · Plataforma de Operaciones Hoteleras
      </footer>
    </div>
  );
}
