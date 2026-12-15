import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Plus, Save, X } from "lucide-react";
import type { HotelRoom, RoomType } from "../../types/domain";
import type { HotelRoomPayload } from "../../api/hotelRoomsApi";
import { getAllowedAccommodations } from "../../utils/catalogs";
import { extractApiError } from "../../api/httpClient";

interface HotelRoomFormProps {
  roomTypes: RoomType[];
  availableRooms: number;
  maxRooms: number;
  editingRoom: HotelRoom | null;
  onCancelEdit: () => void;
  onSubmit: (payload: HotelRoomPayload) => Promise<void>;
}

export function HotelRoomForm({
  roomTypes,
  availableRooms,
  maxRooms,
  editingRoom,
  onCancelEdit,
  onSubmit,
}: HotelRoomFormProps) {
  const [roomTypeId, setRoomTypeId] = useState<string>("");
  const [accommodationId, setAccommodationId] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isEditing = editingRoom !== null;
  const effectiveMaxQuantity = isEditing ? availableRooms + editingRoom.quantity : availableRooms;
  const isHotelFullForCreate = !isEditing && availableRooms <= 0;

  useEffect(() => {
    setFieldErrors({});
    setGeneralError(null);
    if (editingRoom) {
      setRoomTypeId(String(editingRoom.room_type.id));
      setAccommodationId(String(editingRoom.accommodation.id));
      setQuantity(String(editingRoom.quantity));
    } else {
      setRoomTypeId("");
      setAccommodationId("");
      setQuantity("");
    }
  }, [editingRoom]);

  const allowedAccommodations = useMemo(
    () => getAllowedAccommodations(roomTypes, roomTypeId ? Number(roomTypeId) : null),
    [roomTypes, roomTypeId]
  );

  const handleRoomTypeChange = (nextTypeId: string) => {
    setRoomTypeId(nextTypeId);
    const nextAllowed = getAllowedAccommodations(roomTypes, nextTypeId ? Number(nextTypeId) : null);
    const stillValid = nextAllowed.some((a) => String(a.id) === accommodationId);
    if (!stillValid) {
      setAccommodationId("");
    }
    setFieldErrors((prev) => ({ ...prev, room_type_id: "", accommodation_id: "" }));
  };

  const validateClient = (): boolean => {
    const errors: Record<string, string> = {};
    if (!roomTypeId) errors.room_type_id = "Selecciona un tipo de habitación.";
    if (!accommodationId) errors.accommodation_id = "Selecciona una acomodación permitida.";

    const qty = Number(quantity);
    if (!quantity || !Number.isInteger(qty) || qty < 1) {
      errors.quantity = "Ingresa una cantidad entera mayor a 0.";
    } else if (qty > effectiveMaxQuantity) {
      errors.quantity = `La cantidad supera el cupo disponible (${effectiveMaxQuantity}).`;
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
        room_type_id: Number(roomTypeId),
        accommodation_id: Number(accommodationId),
        quantity: Number(quantity),
      });
      if (!isEditing) {
        setRoomTypeId("");
        setAccommodationId("");
        setQuantity("");
      }
      setFieldErrors({});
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
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold text-decameron-navy">
          {isEditing ? "Editar Configuración" : "Asignar Habitaciones"}
        </h2>
        {isEditing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            <X className="h-3.5 w-3.5" />
            Cancelar edición
          </button>
        )}
      </div>

      {isHotelFullForCreate && (
        <div
          role="status"
          className="mb-3 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Este hotel alcanzó el máximo de habitaciones permitidas ({maxRooms} / {maxRooms}). Edita
            o elimina una configuración para liberar cupo.
          </span>
        </div>
      )}

      {generalError && (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{generalError}</span>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-3.5">
        <div>
          <label
            htmlFor="room-type-select"
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            Tipo de Habitación *
          </label>
          <select
            id="room-type-select"
            name="room_type_id"
            value={roomTypeId}
            disabled={isHotelFullForCreate || submitting}
            onChange={(e) => handleRoomTypeChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-decameron-blue focus:outline-none focus:ring-1 focus:ring-decameron-blue disabled:bg-slate-100"
          >
            <option value="">Selecciona un tipo</option>
            {roomTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
          {fieldErrors.room_type_id && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.room_type_id}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="accommodation-select"
            className="mb-1 block text-xs font-semibold text-slate-700"
          >
            Acomodación *
          </label>
          <select
            id="accommodation-select"
            name="accommodation_id"
            value={accommodationId}
            disabled={isHotelFullForCreate || !roomTypeId || submitting}
            onChange={(e) => {
              setAccommodationId(e.target.value);
              setFieldErrors((prev) => ({ ...prev, accommodation_id: "" }));
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-decameron-blue focus:outline-none focus:ring-1 focus:ring-decameron-blue disabled:bg-slate-100"
          >
            <option value="">
              {roomTypeId ? "Selecciona una acomodación" : "Primero selecciona un tipo"}
            </option>
            {allowedAccommodations.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name}
              </option>
            ))}
          </select>
          {fieldErrors.accommodation_id && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.accommodation_id}</p>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="room-quantity-input"
              className="block text-xs font-semibold text-slate-700"
            >
              Cantidad *
            </label>
            <span className="text-[11px] text-slate-500">
              Cupo disponible: <strong>{effectiveMaxQuantity}</strong>
            </span>
          </div>
          <input
            id="room-quantity-input"
            name="quantity"
            type="number"
            min={1}
            max={effectiveMaxQuantity > 0 ? effectiveMaxQuantity : undefined}
            step={1}
            value={quantity}
            disabled={isHotelFullForCreate || submitting}
            onChange={(e) => {
              setQuantity(e.target.value);
              setFieldErrors((prev) => ({ ...prev, quantity: "" }));
            }}
            placeholder={effectiveMaxQuantity > 0 ? `Máximo ${effectiveMaxQuantity}` : "0"}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-decameron-blue focus:outline-none focus:ring-1 focus:ring-decameron-blue disabled:bg-slate-100"
          />
          {fieldErrors.quantity && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.quantity}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isHotelFullForCreate || submitting}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-decameron-navy px-4 py-2 text-sm font-semibold text-white transition hover:bg-decameron-blue disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isEditing ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {submitting
            ? "Guardando..."
            : isEditing
              ? "Actualizar Configuración"
              : "Agregar Configuración"}
        </button>
      </form>
    </div>
  );
}
