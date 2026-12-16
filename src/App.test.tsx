import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { httpClient, setStoredToken } from "./api/httpClient";
import { clearCatalogsCache } from "./features/catalogs/useCatalogs";

describe("App Layout Base y Dashboard Hoteles (FE-HU-01 / FE-HU-03 / AUTH)", () => {
  beforeEach(() => {
    clearCatalogsCache();
    setStoredToken("demo-token-123");
    vi.restoreAllMocks();
  });

  it("renderiza encabezado Decameron y listado inicial de hoteles tras validar sesión", async () => {
    vi.spyOn(httpClient, "get").mockImplementation((url) => {
      if (url === "/auth/me") {
        return Promise.resolve({
          data: {
            data: {
              id: 1,
              name: "Gerente de Operaciones",
              email: "gerente@decameron.com",
              role: "gerente",
            },
          },
        });
      }
      if (url === "/catalogs") {
        return Promise.resolve({
          data: {
            data: {
              cities: [{ id: 1, name: "CARTAGENA" }],
              room_types: [],
            },
          },
        });
      }
      if (url === "/hotels") {
        return Promise.resolve({
          data: {
            data: [
              {
                id: 1,
                name: "DECAMERON CARTAGENA",
                address: "CALLE 23 58-25",
                nit: "12345678-9",
                city: { id: 1, name: "CARTAGENA" },
                max_rooms: 42,
                assigned_rooms: 42,
                available_rooms: 0,
              },
            ],
          },
        });
      }
      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    });

    render(<App />);

    expect((await screen.findAllByText("Hoteles Decameron")).length).toBeGreaterThanOrEqual(1);
    expect((await screen.findAllByText("DECAMERON CARTAGENA")).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("42 / 42").length).toBeGreaterThanOrEqual(1);
  });
});
