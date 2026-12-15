import { useCallback, useEffect, useState } from "react";
import {
  createHotel,
  deleteHotel,
  fetchHotels,
  updateHotel,
  type HotelPayload,
} from "../../api/hotelsApi";
import { extractApiError } from "../../api/httpClient";
import type { Hotel } from "../../types/domain";

export function useHotels(search: string) {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [slowNotice, setSlowNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (term: string) => {
    setLoading(true);
    setError(null);
    setSlowNotice(false);
    const timer = window.setTimeout(() => setSlowNotice(true), 4000);
    try {
      const data = await fetchHotels(term);
      setHotels(data);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      window.clearTimeout(timer);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(search);
  }, [load, search]);

  const handleCreate = async (payload: HotelPayload): Promise<Hotel> => {
    const created = await createHotel(payload);
    await load(search);
    return created;
  };

  const handleUpdate = async (hotelId: number, payload: HotelPayload): Promise<Hotel> => {
    const updated = await updateHotel(hotelId, payload);
    await load(search);
    return updated;
  };

  const handleDelete = async (hotelId: number): Promise<void> => {
    await deleteHotel(hotelId);
    await load(search);
  };

  return {
    hotels,
    loading,
    slowNotice,
    error,
    reload: () => load(search),
    createHotel: handleCreate,
    updateHotel: handleUpdate,
    deleteHotel: handleDelete,
  };
}
