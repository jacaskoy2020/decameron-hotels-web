import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  BedDouble,
  Building2,
  KeyRound,
  Loader2,
  LogIn,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "./auth-context";
import { extractApiError } from "../../api/httpClient";
import { DecameronLogo } from "../../components/ui/DecameronLogo";

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const fillDemoCredentials = () => {
    setEmail("gerente@decameron.com");
    setPassword("Decameron2026*");
    setErrorMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg("Ingresa tu correo electrónico y contraseña.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-decameron-navy via-decameron-blue to-decameron-sky p-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid-cols-12">
        {/* Panel lateral de marca Decameron */}
        <div className="relative hidden flex-col justify-between bg-gradient-to-br from-decameron-navy via-decameron-blue to-decameron-sky p-8 text-white md:col-span-5 md:flex">
          <div>
            <DecameronLogo variant="light" />
            <div className="mt-6 h-1 w-14 rounded-full bg-decameron-gold" />
            <h1 className="mt-5 text-2xl font-extrabold leading-snug">
              Gestión Hotelera y Capacidad de Habitaciones
            </h1>
            <p className="mt-2.5 text-xs leading-relaxed text-sky-100">
              Sistema corporativo para la Dirección de Operaciones Hoteleras de Colombia. Controla
              datos tributarios, inventario y matriz de acomodaciones en un solo lugar.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs text-sky-50">
            <li className="flex items-center gap-2">
              <Building2 className="h-4 w-4 shrink-0 text-decameron-sun" />
              <span>Registro y control único por NIT y nombre</span>
            </li>
            <li className="flex items-center gap-2">
              <BedDouble className="h-4 w-4 shrink-0 text-decameron-sun" />
              <span>Matriz validada Estándar, Junior y Suite</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-decameron-sun" />
              <span>API REST protegida con Laravel Sanctum</span>
            </li>
          </ul>
        </div>

        {/* Panel derecho: formulario de acceso */}
        <div className="p-7 sm:p-8 md:col-span-7">
          <div className="mb-5 md:hidden">
            <DecameronLogo variant="dark" compact />
          </div>

          <h2 className="text-xl font-extrabold text-decameron-navy">Iniciar sesión</h2>
          <p className="mt-1 text-xs text-slate-600">
            Ingresa con tu cuenta de Gerente de Operaciones para administrar los hoteles.
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Correo electrónico
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="gerente@decameron.com"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-decameron-blue focus:outline-none focus:ring-2 focus:ring-decameron-sky/25"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Contraseña
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-decameron-blue focus:outline-none focus:ring-2 focus:ring-decameron-sky/25"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-decameron-navy to-decameron-blue px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Ingresando...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Ingresar al Sistema
                </>
              )}
            </button>
          </form>

          <div className="mt-5 rounded-xl border border-orange-200 bg-decameron-sand p-3.5 text-xs text-slate-700">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-decameron-navy">
                <KeyRound className="h-3.5 w-3.5 text-decameron-gold" />
                Acceso Gerente Demo
              </span>
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="rounded-md bg-decameron-gold px-2.5 py-1 text-[11px] font-bold text-white shadow-sm transition hover:bg-orange-600"
              >
                Autocompletar
              </button>
            </div>
            <p className="mt-1.5 font-mono text-[11px] text-slate-600">
              gerente@decameron.com / Decameron2026*
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
