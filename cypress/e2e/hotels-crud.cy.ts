import { AUTH_VISIT_OPTIONS, mockAuthenticatedSession } from "../support/e2e";

describe("Gestión de Hoteles - CRUD y Errores 422 (FE-HU-03..05)", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/api/v1/catalogs", {
      statusCode: 200,
      body: {
        data: {
          cities: [
            { id: 1, name: "CARTAGENA" },
            { id: 2, name: "SANTA MARTA" },
          ],
          room_types: [],
        },
      },
    }).as("getCatalogs");
  });

  it("muestra error 422 por NIT duplicado y luego permite crear y eliminar un hotel", () => {
    const hotels = [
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
    ];

    cy.intercept("GET", "**/api/v1/hotels*", (req) => {
      req.reply({ statusCode: 200, body: { data: hotels } });
    }).as("getHotels");

    cy.intercept("POST", "**/api/v1/hotels", (req) => {
      if (req.body.nit === "12345678-9") {
        req.reply({
          statusCode: 422,
          body: {
            message: "Ya existe un hotel registrado con este NIT.",
            errors: { nit: ["Ya existe un hotel registrado con este NIT."] },
          },
        });
        return;
      }

      const created = {
        id: 2,
        name: req.body.name,
        address: req.body.address,
        nit: req.body.nit,
        city: { id: 2, name: "SANTA MARTA" },
        max_rooms: req.body.max_rooms,
        assigned_rooms: 0,
        available_rooms: req.body.max_rooms,
      };
      hotels.unshift(created);
      req.reply({ statusCode: 201, body: { data: created } });
    }).as("createHotel");

    cy.intercept("DELETE", "**/api/v1/hotels/2", (req) => {
      hotels.shift();
      req.reply({ statusCode: 204 });
    }).as("deleteHotel");

    cy.viewport(1366, 768);
    mockAuthenticatedSession();
    cy.visit("/", AUTH_VISIT_OPTIONS);
    cy.wait("@getHotels");

    // 1. Intentar crear con NIT duplicado -> debe mostrar error 422 en UI
    cy.contains("button", "Nuevo Hotel").click();
    cy.get("#hotel-name").type("DECAMERON GALEON");
    cy.get("#hotel-nit").type("12345678-9");
    cy.get("#hotel-city").select("2");
    cy.get("#hotel-address").type("KM 17 VIA CIENAGA");
    cy.get("#hotel-max-rooms").type("80");
    cy.contains("button", "Crear Hotel").click();
    cy.wait("@createHotel");
    cy.contains("Ya existe un hotel registrado con este NIT.").should("be.visible");

    // 2. Corregir NIT y crear con éxito
    cy.get("#hotel-nit").clear().type("900555444-1");
    cy.contains("button", "Crear Hotel").click();
    cy.wait("@createHotel");
    cy.get("table").contains("DECAMERON GALEON").should("be.visible");

    // 3. Eliminar hotel recién creado con diálogo de confirmación
    cy.get("table").find('button[aria-label="Eliminar DECAMERON GALEON"]').click();
    cy.contains("¿Seguro que deseas eliminar").should("be.visible");
    cy.contains("button", /^Eliminar$/).click();
    cy.wait("@deleteHotel");
    cy.contains("eliminado correctamente").should("be.visible");
    cy.get("table").should("not.contain", "DECAMERON GALEON");
  });
});
