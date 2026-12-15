import { AUTH_VISIT_OPTIONS, mockAuthenticatedSession } from "../support/e2e";

describe("Decameron Hoteles - Smoke y Responsive (13 y 15 pulgadas)", () => {
  const viewports: Array<[string, number, number]> = [
    ["Portátil 13 pulgadas (1280x720)", 1280, 720],
    ["Portátil 13/15 pulgadas (1366x768)", 1366, 768],
    ["Portátil 15 pulgadas (1440x900)", 1440, 900],
  ];

  viewports.forEach(([label, width, height]) => {
    it(`renderiza tabla de hoteles sin scroll horizontal en ${label}`, () => {
      cy.intercept("GET", "**/api/v1/catalogs", {
        statusCode: 200,
        body: {
          data: {
            cities: [{ id: 1, name: "CARTAGENA" }],
            room_types: [],
          },
        },
      }).as("getCatalogs");

      cy.intercept("GET", "**/api/v1/hotels*", {
        statusCode: 200,
        body: {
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
      }).as("getHotels");

      cy.viewport(width, height);
      mockAuthenticatedSession();
      cy.visit("/", AUTH_VISIT_OPTIONS);
      cy.wait("@getHotels");

      cy.contains("Hoteles Decameron").should("be.visible");
      cy.contains("DECAMERON CARTAGENA").should("be.visible");
      cy.contains("42 / 42").should("be.visible");

      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.lte(doc.documentElement.clientWidth);
      });
    });
  });
});
