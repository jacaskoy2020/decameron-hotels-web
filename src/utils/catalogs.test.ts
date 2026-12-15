import { describe, expect, it } from "vitest";
import { getAllowedAccommodations } from "./catalogs";
import type { RoomType } from "../types/domain";

const MOCK_ROOM_TYPES: RoomType[] = [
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

describe("getAllowedAccommodations (FE-HU-02)", () => {
  it("devuelve Sencilla y Doble para Estándar", () => {
    const names = getAllowedAccommodations(MOCK_ROOM_TYPES, 1).map((a) => a.name);
    expect(names).toEqual(["SENCILLA", "DOBLE"]);
  });

  it("devuelve Triple y Cuádruple para Junior", () => {
    const names = getAllowedAccommodations(MOCK_ROOM_TYPES, 2).map((a) => a.name);
    expect(names).toEqual(["TRIPLE", "CUADRUPLE"]);
  });

  it("devuelve Sencilla, Doble y Triple para Suite", () => {
    const names = getAllowedAccommodations(MOCK_ROOM_TYPES, 3).map((a) => a.name);
    expect(names).toEqual(["SENCILLA", "DOBLE", "TRIPLE"]);
  });

  it("devuelve arreglo vacío cuando el tipo es null o inexistente", () => {
    expect(getAllowedAccommodations(MOCK_ROOM_TYPES, null)).toEqual([]);
    expect(getAllowedAccommodations(MOCK_ROOM_TYPES, 999)).toEqual([]);
  });
});
