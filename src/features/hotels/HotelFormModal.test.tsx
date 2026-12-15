import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it, vi } from "vitest";
import { HotelFormModal } from "./HotelFormModal";

const CITIES = [
  { id: 1, name: "CARTAGENA" },
  { id: 2, name: "SANTA MARTA" },
];

describe("HotelFormModal (FE-HU-04)", () => {
  it("valida campos obligatorios antes de enviar", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <HotelFormModal
        open={true}
        hotel={null}
        cities={CITIES}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    await user.click(screen.getByRole("button", { name: /Crear Hotel/i }));

    expect(await screen.findByText(/El nombre del hotel es obligatorio/i)).toBeInTheDocument();
    expect(screen.getByText(/El NIT es obligatorio/i)).toBeInTheDocument();
    expect(screen.getByText("Selecciona una ciudad.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("muestra errores 422 del servidor debajo del campo duplicado", async () => {
    const user = userEvent.setup();
    const axiosErr = new AxiosError("Validation error", "ERR_BAD_REQUEST", undefined, undefined, {
      status: 422,
      statusText: "Unprocessable Entity",
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: {
        message: "Ya existe un hotel registrado con este NIT.",
        errors: { nit: ["Ya existe un hotel registrado con este NIT."] },
      },
    });
    const onSubmit = vi.fn().mockRejectedValueOnce(axiosErr);

    render(
      <HotelFormModal
        open={true}
        hotel={null}
        cities={CITIES}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    await user.type(screen.getByLabelText(/Nombre del Hotel/i), "DECAMERON DUPLICADO");
    await user.type(screen.getByLabelText(/NIT/i), "12345678-9");
    await user.selectOptions(screen.getByLabelText(/Ciudad/i), "1");
    await user.type(screen.getByLabelText(/Dirección/i), "CALLE 10 # 5-20");
    await user.type(screen.getByLabelText(/Máx. Habitaciones/i), "30");

    await user.click(screen.getByRole("button", { name: /Crear Hotel/i }));

    await waitFor(() => {
      expect(screen.getByText(/Ya existe un hotel registrado con este NIT/i)).toBeInTheDocument();
    });
  });
});
