import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as catalogsApi from "../../api/catalogsApi";
import { clearCatalogsCache, useCatalogs } from "./useCatalogs";

describe("useCatalogs (FE-HU-02)", () => {
  beforeEach(() => {
    clearCatalogsCache();
    vi.restoreAllMocks();
  });

  it("carga ciudades y tipos desde la API y los almacena en caché", async () => {
    const spy = vi.spyOn(catalogsApi, "fetchCatalogs").mockResolvedValueOnce({
      cities: [{ id: 1, name: "CARTAGENA" }],
      room_types: [
        {
          id: 1,
          name: "ESTANDAR",
          accommodations: [
            { id: 1, name: "SENCILLA" },
            { id: 2, name: "DOBLE" },
          ],
        },
      ],
    });

    const { result } = renderHook(() => useCatalogs());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBeNull();
    expect(result.current.cities).toHaveLength(1);
    expect(result.current.getAllowedAccommodationsForType(1).map((a) => a.name)).toEqual([
      "SENCILLA",
      "DOBLE",
    ]);

    // Segundo montaje usa caché sin repetir petición HTTP
    const second = renderHook(() => useCatalogs());
    expect(second.result.current.loading).toBe(false);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("expone error cuando falla la consulta de catálogos", async () => {
    vi.spyOn(catalogsApi, "fetchCatalogs").mockRejectedValueOnce(new Error("Network error"));

    const { result } = renderHook(() => useCatalogs());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeTruthy();
  });
});
