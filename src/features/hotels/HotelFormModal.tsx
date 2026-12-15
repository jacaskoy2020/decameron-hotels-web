import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { City, Hotel } from "../../types/domain";
import type { HotelPayload } from "../../api/hotelsApi";
import { extractApiError } from "../../api/httpClient";

interface HotelFormModalProps {
  open: boolean;
  hotel: Hotel | null;
  cities: City[];
  onClose: () => void;
  onSubmit: (payload: HotelPayload) => Promise<void>;
}

interface FormState {
  name: string;
  address: string;
  city_id: string;
  nit: string;
  max_rooms: string;
}

const INITIAL_STATE: FormState = {
  name: "",
  address: "",
  city_id: "",
  nit: "",
  max_rooms: "",
};

export function HotelFormModal({ open, hotel, cities, onClose, onSubmit }: HotelFormModalProps) {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFieldErrors({});
    setGeneralError(null);
    if (hotel) {
      setForm({
        name: hotel.name,
        address: hotel.address,
        city_id: String(hotel.city.id),
        nit: hotel.nit,
        max_rooms: String(hotel.max_rooms),
      });
    } else {
      setForm(INITIAL_STATE);
    }
  }, [open, hotel]);

  if (!open) return null;

  const validateClient = (): boolean => {
    const errors: Record<string, string> = {};
    if (!form.name.trim()) errors.name = "El nombre del hotel es obligatorio.";
    if (!form.address.trim()) errors.address = "La dirección es obligatoria.";
    if (!form.city_id) errors.city_id = "Selecciona una ciudad.";
    if (!form.nit.trim()) errors.nit = "El NIT es obligatorio.";
    const maxRoomsNum = Number(form.max_rooms);
    if (!form.max_rooms || !Number.isInteger(maxRoomsNum) || maxRoomsNum < 1) {
      errors.max_rooms = "Ingresa un número entero mayor a 0.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGeneralError(null);
    if (!validateClient()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        address: form.address.trim(),
        city_id: Number(form.city_id),
        nit: form.nit.trim(),
        max_rooms: Number(form.max_rooms),
      });
      onClose();
    } catch (err) {
      const apiErr = extractApiError(err);
      if (apiErr.errors) {
        const mapped: Record<string, string> = {};
        for (const [key, messages] of Object.entries(apiErr.errors)) {
          if (messages[0]) mapped[key] = messages[0];
        }
        setFieldErrors(mapped);
      } else {
        setGeneralError(apiErr.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hotel-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h2 id="hotel-form-title" className="text-base font-bold text-decameron-navy">
            {hotel ? "Editar Hotel" : "Registrar Nuevo Hotel"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Cerrar formulario"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-3.5 p-5">
          {generalError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
            >
              {generalError}
            </div>
          )}

          <div>
            <label htmlFor="hotel-name" className="mb-1 block text-xs font-semibold text-slate-700">
              Nombre del Hotel *
            </label>
            <input
              id="hotel-name"
              name="name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Ej. DECAMERON CARTAGENA"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-decameron-blue focus:outline-none focus:ring-1 focus:ring-decameron-blue"
            />
            {fieldErrors.name && <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="hotel-nit"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                NIT *
              </label>
              <input
                id="hotel-nit"
                name="nit"
                type="text"
                value={form.nit}
                onChange={(e) => setForm((f) => ({ ...f, nit: e.target.value }))}
                placeholder="Ej. 12345678-9"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-decameron-blue focus:outline-none focus:ring-1 focus:ring-decameron-blue"
              />
              {fieldErrors.nit && <p className="mt-1 text-xs text-rose-600">{fieldErrors.nit}</p>}
            </div>

            <div>
              <label
                htmlFor="hotel-city"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Ciudad *
              </label>
              <select
                id="hotel-city"
                name="city_id"
                value={form.city_id}
                onChange={(e) => setForm((f) => ({ ...f, city_id: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-decameron-blue focus:outline-none focus:ring-1 focus:ring-decameron-blue"
              >
                <option value="">Selecciona una ciudad</option>
                {cities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
              {fieldErrors.city_id && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.city_id}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="hotel-address"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Dirección *
              </label>
              <input
                id="hotel-address"
                name="address"
                type="text"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                placeholder="Ej. CALLE 23 58-25"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-decameron-blue focus:outline-none focus:ring-1 focus:ring-decameron-blue"
              />
              {fieldErrors.address && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.address}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="hotel-max-rooms"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Máx. Habitaciones *
              </label>
              <input
                id="hotel-max-rooms"
                name="max_rooms"
                type="number"
                min={1}
                step={1}
                value={form.max_rooms}
                onChange={(e) => setForm((f) => ({ ...f, max_rooms: e.target.value }))}
                placeholder="42"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-decameron-blue focus:outline-none focus:ring-1 focus:ring-decameron-blue"
              />
              {fieldErrors.max_rooms && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.max_rooms}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-decameron-navy px-4 py-2 text-sm font-semibold text-white hover:bg-decameron-blue disabled:opacity-50"
            >
              {submitting ? "Guardando..." : hotel ? "Guardar Cambios" : "Crear Hotel"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
