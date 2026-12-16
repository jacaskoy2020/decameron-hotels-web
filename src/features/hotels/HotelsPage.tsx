import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  BedDouble,
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { useCatalogs } from "../catalogs/useCatalogs";
import { useHotels } from "./useHotels";
import { HotelFormModal } from "./HotelFormModal";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { useToast } from "../../components/ui/toast-context";
import { extractApiError } from "../../api/httpClient";
import type { Hotel } from "../../types/domain";
import type { HotelPayload } from "../../api/hotelsApi";

export function HotelsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [deletingHotel, setDeletingHotel] = useState<Hotel | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { cities } = useCatalogs();
  const { hotels, loading, slowNotice, error, reload, createHotel, updateHotel, deleteHotel } =
    useHotels(activeSearch);
  const { showToast } = useToast();

  const totalMaxRooms = hotels.reduce((acc, h) => acc + h.max_rooms, 0);
  const totalAssignedRooms = hotels.reduce((acc, h) => acc + h.assigned_rooms, 0);
  const totalAvailableRooms = Math.max(0, totalMaxRooms - totalAssignedRooms);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchInput.trim());
  };

  const openCreateModal = () => {
    setEditingHotel(null);
    setModalOpen(true);
  };

  const openEditModal = (hotel: Hotel) => {
    setEditingHotel(hotel);
    setModalOpen(true);
  };

  const handleSaveHotel = async (payload: HotelPayload) => {
    if (editingHotel) {
      await updateHotel(editingHotel.id, payload);
      showToast(`Hotel "${payload.name}" actualizado correctamente.`);
    } else {
      await createHotel(payload);
      showToast(`Hotel "${payload.name}" registrado correctamente.`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingHotel) return;
    setDeleteLoading(true);
    try {
      await deleteHotel(deletingHotel.id);
      showToast(`Hotel "${deletingHotel.name}" eliminado correctamente.`);
      setDeletingHotel(null);
    } catch (err) {
      showToast(extractApiError(err).message, "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <section className="space-y-4">
      {/* Encabezado y acción principal */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-decameron-navy">Hoteles</h1>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-decameron-gold to-orange-500 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:brightness-105"
        >
          <Plus className="h-4 w-4" />
          Nuevo Hotel
        </button>
      </div>

      {/* KPIs compactos para portátiles de 13" y 15" */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-decameron-blue">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Hoteles
            </p>
            <p className="text-lg font-extrabold text-decameron-navy">{hotels.length}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-decameron-gold">
            <BedDouble className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Configuradas
            </p>
            <p className="text-lg font-extrabold text-decameron-navy">
              {totalAssignedRooms} / {totalMaxRooms}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Disponibles
            </p>
            <p className="text-lg font-extrabold text-emerald-700">{totalAvailableRooms}</p>
          </div>
        </div>
      </div>

      {/* Buscador */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
      >
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              if (e.target.value === "") setActiveSearch("");
            }}
            placeholder="Buscar hotel, NIT o ciudad..."
            aria-label="Buscar hoteles"
            className="w-full rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-decameron-blue focus:outline-none focus:ring-2 focus:ring-decameron-sky/20"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-decameron-navy px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-decameron-blue"
        >
          Buscar
        </button>
        {activeSearch && (
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              setActiveSearch("");
            }}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            Limpiar
          </button>
        )}
      </form>

      {/* Tabla principal */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading && (
          <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-sm text-slate-600">
            <Loader2 className="h-6 w-6 animate-spin text-decameron-blue" />
            <span>
              {slowNotice
                ? "Conectando con el servidor, esto puede tardar unos segundos en la primera carga..."
                : "Cargando hoteles..."}
            </span>
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
            <AlertTriangle className="h-7 w-7 text-amber-500" />
            <p className="text-sm text-slate-700">{error}</p>
            <button
              type="button"
              onClick={() => void reload()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && hotels.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center">
            <Building2 className="h-9 w-9 text-slate-300" />
            <p className="text-sm font-medium text-slate-700">
              {activeSearch
                ? `No se encontraron hoteles para "${activeSearch}".`
                : "Aún no hay hoteles registrados."}
            </p>
            {!activeSearch && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-decameron-gold px-3.5 py-1.5 text-xs font-bold text-white hover:bg-orange-600"
              >
                <Plus className="h-3.5 w-3.5" />
                Registrar primer hotel
              </button>
            )}
          </div>
        )}

        {!loading && !error && hotels.length > 0 && (
          <>
            {/* Vista móvil en tarjetas (< 768px) */}
            <div className="divide-y divide-slate-100 md:hidden">
              {hotels.map((hotel) => {
                const percent =
                  hotel.max_rooms > 0
                    ? Math.min(100, Math.round((hotel.assigned_rooms / hotel.max_rooms) * 100))
                    : 0;
                const isFull = hotel.available_rooms === 0;
                return (
                  <div key={hotel.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          to={`/hotels/${hotel.id}`}
                          className="block truncate font-bold text-decameron-navy hover:underline"
                        >
                          {hotel.name}
                        </Link>
                        <p className="truncate text-xs text-slate-500">{hotel.address}</p>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-decameron-sky" />
                            {hotel.city.name}
                          </span>
                          <span className="font-mono">NIT: {hotel.nit}</span>
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          isFull
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-orange-100 text-orange-800"
                        }`}
                      >
                        {isFull ? "Completo" : `Disp: ${hotel.available_rooms}`}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Capacidad</span>
                        <span className="font-bold text-slate-800">
                          {hotel.assigned_rooms} / {hotel.max_rooms}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full ${
                            isFull
                              ? "bg-emerald-500"
                              : "bg-gradient-to-r from-decameron-gold to-decameron-sun"
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        to={`/hotels/${hotel.id}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-decameron-sky/40 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-decameron-navy"
                      >
                        <BedDouble className="h-3.5 w-3.5" />
                        Habitaciones
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditModal(hotel)}
                        aria-label={`Editar ${hotel.name}`}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-sky-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingHotel(hotel)}
                        aria-label={`Eliminar ${hotel.name}`}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Vista tablet y desktop (>= 768px) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[680px] table-fixed border-collapse text-left text-sm">
                <thead className="border-b border-sky-100 bg-sky-50/70 text-xs uppercase tracking-wide text-decameron-navy">
                  <tr>
                    <th className="w-[30%] px-4 py-2.5 font-bold">Hotel</th>
                    <th className="w-[15%] px-3 py-2.5 font-bold">Ciudad</th>
                    <th className="w-[14%] px-3 py-2.5 font-bold">NIT</th>
                    <th className="w-[21%] px-3 py-2.5 font-bold">Capacidad</th>
                    <th className="w-[20%] px-4 py-2.5 text-right font-bold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {hotels.map((hotel) => {
                    const percent =
                      hotel.max_rooms > 0
                        ? Math.min(100, Math.round((hotel.assigned_rooms / hotel.max_rooms) * 100))
                        : 0;
                    const isFull = hotel.available_rooms === 0;
                    return (
                      <tr key={hotel.id} className="transition hover:bg-sky-50/40">
                        <td className="px-4 py-3">
                          <Link
                            to={`/hotels/${hotel.id}`}
                            className="block truncate font-bold text-decameron-navy hover:text-decameron-blue hover:underline"
                          >
                            {hotel.name}
                          </Link>
                          <span className="block truncate text-xs text-slate-500">
                            {hotel.address}
                          </span>
                        </td>
                        <td className="truncate px-3 py-3 text-xs font-medium text-slate-700">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 shrink-0 text-decameron-sky" />
                            {hotel.city.name}
                          </span>
                        </td>
                        <td className="truncate px-3 py-3 font-mono text-xs text-slate-700">
                          {hotel.nit}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-800">
                              {hotel.assigned_rooms} / {hotel.max_rooms}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                isFull
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-orange-100 text-orange-800"
                              }`}
                            >
                              {isFull ? "Completo" : `Disp: ${hotel.available_rooms}`}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={`h-full rounded-full ${
                                isFull
                                  ? "bg-emerald-500"
                                  : "bg-gradient-to-r from-decameron-gold to-decameron-sun"
                              }`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/hotels/${hotel.id}`}
                              className="inline-flex items-center gap-1 rounded-md border border-decameron-sky/40 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-decameron-navy transition hover:bg-decameron-blue hover:text-white"
                              title="Configurar habitaciones"
                            >
                              <BedDouble className="h-3.5 w-3.5" />
                              <span>Habitaciones</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditModal(hotel)}
                              aria-label={`Editar ${hotel.name}`}
                              title="Editar hotel"
                              className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-decameron-sky hover:bg-sky-50 hover:text-decameron-navy"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingHotel(hotel)}
                              aria-label={`Eliminar ${hotel.name}`}
                              title="Eliminar hotel"
                              className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <HotelFormModal
        open={modalOpen}
        hotel={editingHotel}
        cities={cities}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveHotel}
      />

      <ConfirmDialog
        open={deletingHotel !== null}
        title="Eliminar hotel"
        description={
          deletingHotel
            ? `¿Seguro que deseas eliminar "${deletingHotel.name}"? También se eliminarán todas las configuraciones de habitaciones asociadas.`
            : ""
        }
        loading={deleteLoading}
        onCancel={() => setDeletingHotel(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </section>
  );
}
