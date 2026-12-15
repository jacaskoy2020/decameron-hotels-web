// Helper para inyectar sesión autenticada en pruebas E2E de negocio
export function mockAuthenticatedSession(): void {
  cy.intercept("GET", "**/api/v1/auth/me", {
    statusCode: 200,
    body: {
      data: {
        id: 1,
        name: "Gerente de Operaciones",
        email: "gerente@decameron.com",
        role: "gerente",
      },
    },
  }).as("authMe");
}

export const AUTH_VISIT_OPTIONS = {
  onBeforeLoad(win: Window) {
    win.localStorage.setItem("decameron_auth_token", "sanctum-e2e-token");
  },
};
