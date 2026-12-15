import { useCallback, useEffect, useState } from "react";
import { fetchCatalogs } from "../../api/catalogsApi";
import { extractApiError } from "../../api/httpClient";
import type { Accommodation, CatalogsResponse, City, RoomType } from "../../types/domain";
import { getAllowedAccommodations } from "../../utils/catalogs";

let cachedCatalogs: CatalogsResponse | null = null;

export function clearCatalogsCache(): void {
  cachedCatalogs = null;
}

export interface UseCatalogsResult {
  cities: City[];
  roomTypes: RoomType[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  getAllowedAccommodationsForType: (roomTypeId: number | null | undefined) => Accommodation[];
}

export function useCatalogs(): UseCatalogsResult {
  const [data, setData] = useState<CatalogsResponse | null>(cachedCatalogs);
  const [loading, setLoading] = useState<boolean>(cachedCatalogs === null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (force = false) => {
    if (!force && cachedCatalogs !== null) {
      setData(cachedCatalogs);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetchCatalogs();
      cachedCatalogs = response;
      setData(response);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const reload = useCallback(async () => {
    await load(true);
  }, [load]);

  const getAllowedAccommodationsForType = useCallback(
    (roomTypeId: number | null | undefined) =>
      getAllowedAccommodations(data?.room_types ?? [], roomTypeId),
    [data]
  );

  return {
    cities: data?.cities ?? [],
    roomTypes: data?.room_types ?? [],
    loading,
    error,
    reload,
    getAllowedAccommodationsForType,
  };
}
