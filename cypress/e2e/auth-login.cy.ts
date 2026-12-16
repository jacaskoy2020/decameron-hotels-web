describe("Autenticación Bearer Token (Login, 401, Rutas Protegidas y Logout)", () => {
  it("redirige a /login sin sesión, muestra error 401, inicia sesión y cierra sesión", () => {
    cy.intercept("POST", "**/api/v1/auth/login", (req) => {
      if (req.body.password === "clave-mala") {
        req.reply({
          statusCode: 401,
          body: { message: "Credenciales inválidas. Verifica tu correo y contraseña." },
        });
        return;
      }
      req.reply({
        statusCode: 200,
        body: {
          token: "sanctum-e2e-token",
          token_type: "Bearer",
          user: {
            id: 1,
            name: "Gerente de Operaciones",
            email: "gerente@decameron.com",
            role: "gerente",
          },
        },
      });
    }).as("loginReq");

    cy.intercept("POST", "**/api/v1/auth/logout", { statusCode: 204 }).as("logoutReq");
    cy.intercept("GET", "**/api/v1/catalogs", {
      statusCode: 200,
      body: { data: { cities: [], room_types: [] } },
    });
    cy.intercept("GET", "**/api/v1/hotels*", {
      statusCode: 200,
      body: { data: [] },
    });

    cy.viewport(1366, 768);
    cy.visit("/");
    cy.url().should("include", "/login");

    // 1. Error 401 con clave incorrecta
    cy.get("#login-email").type("gerente@decameron.com");
    cy.get("#login-password").type("clave-mala");
    cy.contains("button", "Ingresar al Sistema").click();
    cy.wait("@loginReq");
    cy.contains("Credenciales inválidas").should("be.visible");

    // 2. Login exitoso ingresando contraseña válida
    cy.get("#login-password").clear().type("Decameron2026*");
    cy.contains("button", "Ingresar al Sistema").click();
    cy.wait("@loginReq");

    cy.url().should("not.include", "/login");
    cy.contains("Gerente de Operaciones").should("be.visible");

    // 3. Logout redirige nuevamente a /login
    cy.contains("button", "Salir").click();
    cy.wait("@logoutReq");
    cy.url().should("include", "/login");
  });
});
