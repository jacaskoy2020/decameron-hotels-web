import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HotelsPage } from "./HotelsPage";
import { ToastProvider } from "../../components/ui/ToastContext";
import * as hotelsApi from "../../api/hotelsApi";
import * as catalogsApi from "../../api/catalogsApi";
import { clearCatalogsCache } from "../catalogs/useCatalogs";

describe("HotelsPage (FE-HU-03 / FE-HU-05)", () => {
  beforeEach(() => {
    clearCatalogsCache();
    vi.restoreAllMocks();
    vi.spyOn(catalogsApi, "fetchCatalogs").mockResolvedValue({
      cities: [{ id: 1, name: "CARTAGENA" }],
      room_types: [],
    });
  });

  it("muestra estado vacío cuando no hay hoteles", async () => {
    vi.spyOn(hotelsApi, "fetchHotels").mockResolvedValueOnce([]);

    render(
      <MemoryRouter>
        <ToastProvider>
          <HotelsPage />
        </ToastProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Aún no hay hoteles registrados/i)).toBeInTheDocument();
  });

  it("permite confirmar y eliminar un hotel", async () => {
    const user = userEvent.setup();
    vi.spyOn(hotelsApi, "fetchHotels")
      .mockResolvedValueOnce([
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
      ])
      .mockResolvedValueOnce([]);
    const deleteSpy = vi.spyOn(hotelsApi, "deleteHotel").mockResolvedValueOnce();

    render(
      <MemoryRouter>
        <ToastProvider>
          <HotelsPage />
        </ToastProvider>
      </MemoryRouter>
    );

    expect((await screen.findAllByText("DECAMERON CARTAGENA")).length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getAllByRole("button", { name: /Eliminar DECAMERON CARTAGENA/i })[0]);
    expect(screen.getByText(/¿Seguro que deseas eliminar/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Eliminar$/i }));

    await waitFor(() => expect(deleteSpy).toHaveBeenCalledWith(1));
    expect(await screen.findByText(/Aún no hay hoteles registrados/i)).toBeInTheDocument();
  });
});
