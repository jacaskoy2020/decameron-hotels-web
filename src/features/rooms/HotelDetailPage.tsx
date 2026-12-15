import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, AlertTriangle } from "lucide-react";
import { fetchHotelById } from "../../api/hotelsApi";
import { extractApiError } from "../../api/httpClient";
import type { Hotel } from "../../types/domain";

export function HotelDetailPage() {
  const { hotelId } = useParams<{ hotelId: string }>();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = Number(hotelId);
    if (!Number.isInteger(id) || id < 1) {
      setError("Identificador de hotel inválido.");
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchHotelById(id)
      .then((data) => {
        setHotel(data);
        setError(null);
      })
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, [hotelId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-14 text-sm text-slate-600">
        <Loader2 className="h-5 w-5 animate-spin text-decameron-blue" />
        <span>Cargando detalle del hotel...</span>
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        <div className="flex items-center gap-2 font-semibold">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          <span>{error || "Hotel no encontrado."}</span>
        </div>
        <Link to="/" className="inline-flex items-center gap-1 text-xs font-semibold underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Volver a Hoteles
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-decameron-blue hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Volver al listado de hoteles
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-lg font-bold text-decameron-navy">{hotel.name}</h1>
        <p className="mt-1 text-xs text-slate-600">
          {hotel.city.name} · {hotel.address} · NIT: <span className="font-mono">{hotel.nit}</span>
        </p>
        <p className="mt-2 text-sm text-slate-700">
          Habitaciones configuradas:{" "}
          <strong>
            {hotel.assigned_rooms} / {hotel.max_rooms}
          </strong>{" "}
          (Disponibles: <strong>{hotel.available_rooms}</strong>)
        </p>
      </div>
    </section>
  );
}
