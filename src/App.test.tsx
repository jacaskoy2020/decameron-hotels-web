import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { httpClient } from "./api/httpClient";
import { clearCatalogsCache } from "./features/catalogs/useCatalogs";

describe("App Layout Base y Catálogos (FE-HU-01 / FE-HU-02)", () => {
  beforeEach(() => {
    clearCatalogsCache();
    vi.restoreAllMocks();
  });

  it("renderiza encabezado Decameron, conexión operativa y catálogos", async () => {
    vi.spyOn(httpClient, "get").mockImplementation((url) => {
      if (url === "/health") {
        return Promise.resolve({ data: { status: "ok", database: "connected" } });
      }
      if (url === "/catalogs") {
        return Promise.resolve({
          data: {
            data: {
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
            },
          },
        });
      }
      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    });

    render(<App />);

    expect(screen.getByText("Hoteles Decameron")).toBeInTheDocument();
    expect(await screen.findByText(/API operativa/i)).toBeInTheDocument();
    expect(await screen.findByText(/SENCILLA, DOBLE/i)).toBeInTheDocument();
  });
});
