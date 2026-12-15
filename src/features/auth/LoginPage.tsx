import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, Building2, KeyRound, Loader2, LogIn } from "lucide-react";
import { useAuth } from "./auth-context";
import { extractApiError } from "../../api/httpClient";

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
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-decameron-navy via-decameron-blue to-slate-900 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-decameron-navy text-decameron-gold shadow-sm">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-decameron-navy">Hoteles Decameron</h1>
            <p className="text-xs text-slate-500">Dirección de Operaciones Hoteleras</p>
          </div>
        </div>

        <h2 className="text-base font-bold text-slate-900">Iniciar sesión</h2>
        <p className="mt-1 text-xs text-slate-600">
          Accede al sistema de administración de hoteles y configuración de habitaciones.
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

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-4 space-y-3.5">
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
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-decameron-blue focus:outline-none focus:ring-1 focus:ring-decameron-blue"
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
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-decameron-blue focus:outline-none focus:ring-1 focus:ring-decameron-blue"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-decameron-navy px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-decameron-blue disabled:opacity-60"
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

        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-slate-700">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-decameron-navy">
              <KeyRound className="h-3.5 w-3.5 text-decameron-gold" />
              Acceso Gerente Demo
            </span>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="rounded-md bg-decameron-navy px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-decameron-blue"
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
  );
}
