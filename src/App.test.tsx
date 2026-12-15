import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { httpClient } from "./api/httpClient";

describe("App Layout Base (FE-HU-01)", () => {
  it("renderiza encabezado Decameron y muestra conexión operativa", async () => {
    vi.spyOn(httpClient, "get").mockResolvedValueOnce({
      data: { status: "ok", database: "connected" },
    });

    render(<App />);

    expect(screen.getByText("Hoteles Decameron")).toBeInTheDocument();
    expect(await screen.findByText(/API operativa/i)).toBeInTheDocument();
  });
});
