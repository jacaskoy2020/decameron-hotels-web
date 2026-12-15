import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HotelRoomForm } from "./HotelRoomForm";
import type { RoomType } from "../../types/domain";

const ROOM_TYPES: RoomType[] = [
  {
    id: 1,
    name: "ESTANDAR",
    accommodations: [
      { id: 1, name: "SENCILLA" },
      { id: 2, name: "DOBLE" },
    ],
  },
  {
    id: 2,
    name: "JUNIOR",
    accommodations: [
      { id: 3, name: "TRIPLE" },
      { id: 4, name: "CUADRUPLE" },
    ],
  },
  {
    id: 3,
    name: "SUITE",
    accommodations: [
      { id: 1, name: "SENCILLA" },
      { id: 2, name: "DOBLE" },
      { id: 3, name: "TRIPLE" },
    ],
  },
];

describe("HotelRoomForm (FE-HU-07)", () => {
  it("filtra dinámicamente las acomodaciones permitidas según Estándar, Junior y Suite", async () => {
    const user = userEvent.setup();

    render(
      <HotelRoomForm
        roomTypes={ROOM_TYPES}
        availableRooms={20}
        maxRooms={42}
        editingRoom={null}
        onCancelEdit={vi.fn()}
        onSubmit={vi.fn()}
      />
    );

    const typeSelect = screen.getByLabelText(/Tipo de Habitación/i);
    const accSelect = screen.getByLabelText(/Acomodación/i);

    // 1. ESTANDAR -> solo SENCILLA, DOBLE
    await user.selectOptions(typeSelect, "1");
    const estandarOptions = within(accSelect)
      .getAllByRole("option")
      .map((o) => o.textContent);
    expect(estandarOptions).toEqual(["Selecciona una acomodación", "SENCILLA", "DOBLE"]);

    // Seleccionar SENCILLA y cambiar a JUNIOR -> debe limpiar y mostrar TRIPLE, CUADRUPLE
    await user.selectOptions(accSelect, "1");
    await user.selectOptions(typeSelect, "2");
    expect((accSelect as HTMLSelectElement).value).toBe("");
    const juniorOptions = within(accSelect)
      .getAllByRole("option")
      .map((o) => o.textContent);
    expect(juniorOptions).toEqual(["Selecciona una acomodación", "TRIPLE", "CUADRUPLE"]);

    // 3. SUITE -> SENCILLA, DOBLE, TRIPLE
    await user.selectOptions(typeSelect, "3");
    const suiteOptions = within(accSelect)
      .getAllByRole("option")
      .map((o) => o.textContent);
    expect(suiteOptions).toEqual(["Selecciona una acomodación", "SENCILLA", "DOBLE", "TRIPLE"]);
  });

  it("bloquea envío si la cantidad supera el cupo disponible", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <HotelRoomForm
        roomTypes={ROOM_TYPES}
        availableRooms={5}
        maxRooms={42}
        editingRoom={null}
        onCancelEdit={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    await user.selectOptions(screen.getByLabelText(/Tipo de Habitación/i), "1");
    await user.selectOptions(screen.getByLabelText(/Acomodación/i), "1");
    await user.type(screen.getByLabelText(/Cantidad/i), "10");
    await user.click(screen.getByRole("button", { name: /Agregar Configuración/i }));

    expect(
      await screen.findByText(/La cantidad supera el cupo disponible \(5\)/i)
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("deshabilita la creación cuando el hotel alcanzó el 100% de capacidad", () => {
    render(
      <HotelRoomForm
        roomTypes={ROOM_TYPES}
        availableRooms={0}
        maxRooms={42}
        editingRoom={null}
        onCancelEdit={vi.fn()}
        onSubmit={vi.fn()}
      />
    );

    expect(
      screen.getByText(/Este hotel alcanzó el máximo de habitaciones permitidas \(42 \/ 42\)/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Agregar Configuración/i })).toBeDisabled();
  });
});
