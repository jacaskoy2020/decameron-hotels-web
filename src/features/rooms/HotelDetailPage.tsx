import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, BedDouble, Loader2, MapPin, Pencil, Trash2 } from "lucide-react";
import { fetchHotelById } from "../../api/hotelsApi";
import {
  createHotelRoom,
  deleteHotelRoom,
  updateHotelRoom,
  type HotelRoomPayload,
} from "../../api/hotelRoomsApi";
import { extractApiError } from "../../api/httpClient";
import { useCatalogs } from "../catalogs/useCatalogs";
import { HotelRoomForm } from "./HotelRoomForm";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { useToast } from "../../components/ui/toast-context";
import type { Hotel, HotelRoom } from "../../types/domain";

function roomTypeBadgeClass(typeName: string): string {
  if (typeName === "ESTANDAR") return "bg-sky-100 text-decameron-navy border-sky-200";
  if (typeName === "JUNIOR") return "bg-orange-100 text-orange-900 border-orange-200";
  return "bg-indigo-100 text-indigo-900 border-indigo-200";
}

export function HotelDetailPage() {
  const { hotelId } = useParams<{ hotelId: string }>();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingRoom, setEditingRoom] = useState<HotelRoom | null>(null);
  const [deletingRoom, setDeletingRoom] = useState<HotelRoom | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { roomTypes } = useCatalogs();
  const { showToast } = useToast();

  const loadHotel = useCallback(async () => {
    const id = Number(hotelId);
    if (!Number.isInteger(id) || id < 1) {
      setError("Identificador de hotel inválido.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await fetchHotelById(id);
      setHotel(data);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [hotelId]);

  useEffect(() => {
    void loadHotel();
  }, [loadHotel]);

  const handleSaveRoom = async (payload: HotelRoomPayload) => {
    if (!hotel) return;
    if (editingRoom) {
      await updateHotelRoom(hotel.id, editingRoom.id, payload);
      showToast("Configuración de habitaciones actualizada correctamente.");
      setEditingRoom(null);
    } else {
      await createHotelRoom(hotel.id, payload);
      showToast("Configuración de habitaciones agregada correctamente.");
    }
    await loadHotel();
  };

  const handleConfirmDelete = async () => {
    if (!hotel || !deletingRoom) return;
    setDeleteLoading(true);
    try {
      await deleteHotelRoom(hotel.id, deletingRoom.id);
      if (editingRoom?.id === deletingRoom.id) {
        setEditingRoom(null);
      }
      showToast("Configuración eliminada y cupo liberado.");
      setDeletingRoom(null);
      await loadHotel();
    } catch (err) {
      showToast(extractApiError(err).message, "error");
    } finally {
      setDeleteLoading(false);
    }
  };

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

  const rooms = hotel.rooms ?? [];
  const percent =
    hotel.max_rooms > 0
      ? Math.min(100, Math.round((hotel.assigned_rooms / hotel.max_rooms) * 100))
      : 0;
  const isFull = hotel.available_rooms === 0;

  return (
    <section className="space-y-4">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-decameron-blue hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Volver a Hoteles
      </Link>

      {/* Ficha resumen del hotel */}
      <div className="rounded-xl border border-slate-200 border-l-4 border-l-decameron-gold bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-decameron-navy">{hotel.name}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {hotel.city.name} — {hotel.address}
              </span>
              <span>
                NIT: <strong className="font-mono text-slate-800">{hotel.nit}</strong>
              </span>
            </div>
          </div>

          <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 sm:w-auto sm:min-w-[230px]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">Ocupación</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  isFull ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                }`}
              >
                {isFull ? "Cupo 100%" : `Disponibles: ${hotel.available_rooms}`}
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-decameron-navy">{hotel.assigned_rooms}</span>
              <span className="text-xs text-slate-500">/ {hotel.max_rooms} habitaciones</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all ${
                  isFull ? "bg-emerald-500" : "bg-decameron-gold"
                }`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Layout 2 columnas optimizado para laptops 13" y 15" */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <h2 className="text-sm font-bold text-decameron-navy">Habitaciones Configuradas</h2>
            <span className="text-xs text-slate-500">{rooms.length} configuraciones</span>
          </div>

          {rooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center">
              <BedDouble className="h-8 w-8 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">Sin habitaciones configuradas.</p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-slate-100 sm:hidden">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3 ${
                      editingRoom?.id === room.id ? "bg-amber-50/70" : ""
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-extrabold text-decameron-navy">
                          {room.quantity}
                        </span>
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-bold ${roomTypeBadgeClass(room.room_type.name)}`}
                        >
                          {room.room_type.name}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{room.accommodation.name}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingRoom(room)}
                        aria-label={`Editar ${room.room_type.name} ${room.accommodation.name}`}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-600"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingRoom(room)}
                        aria-label={`Eliminar ${room.room_type.name} ${room.accommodation.name}`}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700">
                  <span className="text-decameron-navy">
                    Total: {hotel.assigned_rooms} / {hotel.max_rooms}
                  </span>
                  <span>Disponibles: {hotel.available_rooms}</span>
                </div>
              </div>

              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full table-fixed border-collapse text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                    <tr>
                      <th className="w-[18%] px-4 py-2.5 font-semibold">Cantidad</th>
                      <th className="w-[31%] px-3 py-2.5 font-semibold">Tipo Habitación</th>
                      <th className="w-[31%] px-3 py-2.5 font-semibold">Acomodación</th>
                      <th className="w-[20%] px-4 py-2.5 text-right font-semibold">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rooms.map((room) => (
                      <tr
                        key={room.id}
                        className={`transition hover:bg-slate-50/70 ${
                          editingRoom?.id === room.id ? "bg-amber-50/70" : ""
                        }`}
                      >
                        <td className="px-4 py-2.5 font-bold text-decameron-navy">
                          {room.quantity}
                        </td>
                        <td className="truncate px-3 py-2.5 text-xs">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${roomTypeBadgeClass(room.room_type.name)}`}
                          >
                            {room.room_type.name}
                          </span>
                        </td>
                        <td className="truncate px-3 py-2.5 text-xs text-slate-700">
                          {room.accommodation.name}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingRoom(room)}
                              aria-label={`Editar ${room.room_type.name} ${room.accommodation.name}`}
                              title="Editar configuración"
                              className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-decameron-navy"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingRoom(room)}
                              aria-label={`Eliminar ${room.room_type.name} ${room.accommodation.name}`}
                              title="Eliminar configuración"
                              className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                    <tr>
                      <td className="px-4 py-2.5 text-decameron-navy">
                        Total: {hotel.assigned_rooms}
                      </td>
                      <td className="px-3 py-2.5">Máximo: {hotel.max_rooms}</td>
                      <td colSpan={2} className="px-4 py-2.5 text-right">
                        Disponibles: {hotel.available_rooms}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-5">
          <HotelRoomForm
            roomTypes={roomTypes}
            availableRooms={hotel.available_rooms}
            maxRooms={hotel.max_rooms}
            editingRoom={editingRoom}
            onCancelEdit={() => setEditingRoom(null)}
            onSubmit={handleSaveRoom}
          />
        </div>
      </div>

      <ConfirmDialog
        open={deletingRoom !== null}
        title="Eliminar configuración"
        description={
          deletingRoom
            ? `¿Seguro que deseas eliminar ${deletingRoom.quantity} habitaciones ${deletingRoom.room_type.name} (${deletingRoom.accommodation.name})?`
            : ""
        }
        loading={deleteLoading}
        onCancel={() => setDeletingRoom(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </section>
  );
}
