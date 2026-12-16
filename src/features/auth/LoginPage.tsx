import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, KeyRound, Loader2, LogIn } from "lucide-react";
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
      <div className="grid w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid-cols-12">
        {/* Panel lateral limpio */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-decameron-navy via-decameron-blue to-decameron-sky p-8 text-white md:col-span-5 md:flex">
          <div>
            <DecameronLogo variant="light" />
            <div className="mt-6 h-1 w-12 rounded-full bg-decameron-gold" />
            <h1 className="mt-5 text-2xl font-extrabold leading-snug">Gestión Hotelera</h1>
            <p className="mt-2 text-xs text-sky-100">Hoteles, habitaciones y acomodaciones.</p>
          </div>
          <p className="text-[11px] text-sky-200">All Inclusive Hotels &amp; Resorts</p>
        </div>

        {/* Panel derecho: formulario */}
        <div className="p-7 sm:p-8 md:col-span-7">
          <div className="mb-5 md:hidden">
            <DecameronLogo variant="dark" compact />
          </div>

          <h2 className="text-xl font-extrabold text-decameron-navy">Iniciar sesión</h2>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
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

          <div className="mt-5 flex items-center justify-between gap-2 rounded-lg border border-orange-200 bg-decameron-sand px-3 py-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-700">
              <KeyRound className="h-3.5 w-3.5 text-decameron-gold" />
              gerente@decameron.com
            </span>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="rounded-md bg-decameron-gold px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-orange-600"
            >
              Autocompletar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
