import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, AxiosHeaders } from "axios";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "./AuthContext";
import { LoginPage } from "./LoginPage";
import * as authApi from "../../api/authApi";
import { setStoredToken } from "../../api/httpClient";

describe("LoginPage (FE-AUTH)", () => {
  beforeEach(() => {
    setStoredToken(null);
    vi.restoreAllMocks();
  });

  it("muestra error 401 si fallan las credenciales", async () => {
    const user = userEvent.setup();
    const unauthorized = new AxiosError("Unauthorized", "ERR_BAD_REQUEST", undefined, undefined, {
      status: 401,
      statusText: "Unauthorized",
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: { message: "Credenciales inválidas. Verifica tu correo y contraseña." },
    });
    vi.spyOn(authApi, "loginRequest").mockRejectedValueOnce(unauthorized);

    render(
      <MemoryRouter>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/Correo electrónico/i), "gerente@decameron.com");
    await user.type(screen.getByLabelText(/Contraseña/i), "clave-incorrecta");
    await user.click(screen.getByRole("button", { name: /Ingresar al Sistema/i }));

    await waitFor(() => {
      expect(screen.getByText(/Credenciales inválidas/i)).toBeInTheDocument();
    });
  });
});
