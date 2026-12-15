import { useEffect, useState } from "react";
import { httpClient, extractApiError } from "../../api/httpClient";
import { useCatalogs } from "../catalogs/useCatalogs";
import { CheckCircle2, Loader2, AlertTriangle, RefreshCw } from "lucide-react";

interface HealthResponse {
  status: string;
  database: string;
}

export function HotelsPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [slowNotice, setSlowNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const {
    cities,
    roomTypes,
    loading: catalogsLoading,
    error: catalogsError,
    reload: reloadCatalogs,
  } = useCatalogs();

  useEffect(() => {
    const slowTimer = window.setTimeout(() => setSlowNotice(true), 4000);
    httpClient
      .get<HealthResponse>("/health")
      .then((res) => {
        setHealth(res.data);
        setErrorMsg(null);
      })
      .catch((err) => {
        setErrorMsg(extractApiError(err).message);
      })
      .finally(() => {
        window.clearTimeout(slowTimer);
        setLoading(false);
      });

    return () => window.clearTimeout(slowTimer);
  }, []);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-decameron-navy">Gestión de Hoteles</h1>
          <p className="text-sm text-slate-600">
            Catálogos de solo lectura integrados (Épica 2). Próximo paso: CRUD completo de hoteles.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-slate-800">Estado de Conexión API</h2>
          {loading && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-decameron-blue" />
              <span>
                {slowNotice
                  ? "Conectando con el servidor, esto puede tardar unos segundos en la primera carga..."
                  : "Verificando conexión con el backend Laravel..."}
              </span>
            </div>
          )}

          {!loading && health && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                API operativa (<strong>{health.status}</strong>) · Base de datos:{" "}
                <strong>{health.database}</strong>
              </span>
            </div>
          )}

          {!loading && errorMsg && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800">Catálogos Maestros</h2>
            <button
              type="button"
              onClick={() => void reloadCatalogs()}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Recargar
            </button>
          </div>

          {catalogsLoading && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-decameron-blue" />
              <span>Cargando catálogos...</span>
            </div>
          )}

          {!catalogsLoading && catalogsError && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>{catalogsError}</span>
            </div>
          )}

          {!catalogsLoading && !catalogsError && (
            <div className="space-y-2 text-sm text-slate-700">
              <p>
                <strong>{cities.length}</strong> ciudades precargadas ·{" "}
                <strong>{roomTypes.length}</strong> tipos de habitación
              </p>
              <ul className="space-y-1 text-xs text-slate-600">
                {roomTypes.map((type) => (
                  <li key={type.id}>
                    <span className="font-semibold text-decameron-navy">{type.name}:</span>{" "}
                    {type.accommodations.map((a) => a.name).join(", ")}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
