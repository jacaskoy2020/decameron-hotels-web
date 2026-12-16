import { AUTH_VISIT_OPTIONS, mockAuthenticatedSession } from "../support/e2e";

describe("Decameron Hoteles - Auditoría Responsive (Móvil, Tablet, 13 y 15 pulgadas)", () => {
  const viewports: Array<[string, number, number]> = [
    ["Móvil (390x844)", 390, 844],
    ["Tablet (768x1024)", 768, 1024],
    ["Portátil 13 pulgadas (1280x720)", 1280, 720],
    ["Portátil 13/15 pulgadas (1366x768)", 1366, 768],
    ["Portátil 15 pulgadas (1440x900)", 1440, 900],
  ];

  const demoHotel = {
    id: 1,
    name: "DECAMERON CARTAGENA",
    address: "CALLE 23 58-25",
    nit: "12345678-9",
    city: { id: 1, name: "CARTAGENA" },
    max_rooms: 42,
    assigned_rooms: 42,
    available_rooms: 0,
    rooms: [
      {
        id: 1,
        hotel_id: 1,
        quantity: 25,
        room_type: { id: 1, name: "ESTANDAR" },
        accommodation: { id: 1, name: "SENCILLA" },
      },
      {
        id: 2,
        hotel_id: 1,
        quantity: 12,
        room_type: { id: 2, name: "JUNIOR" },
        accommodation: { id: 3, name: "TRIPLE" },
      },
      {
        id: 3,
        hotel_id: 1,
        quantity: 5,
        room_type: { id: 1, name: "ESTANDAR" },
        accommodation: { id: 2, name: "DOBLE" },
      },
    ],
  };

  viewports.forEach(([label, width, height]) => {
    it(`renderiza /login, / y /hotels/1 sin scroll horizontal en ${label}`, () => {
      cy.viewport(width, height);

      // 1. /login sin desbordamiento
      cy.visit("/login");
      cy.contains("Iniciar sesión").should("be.visible");
      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.lte(doc.documentElement.clientWidth);
      });

      // 2. Dashboard / sin desbordamiento
      cy.intercept("GET", "**/api/v1/catalogs", {
        statusCode: 200,
        body: { data: { cities: [{ id: 1, name: "CARTAGENA" }], room_types: [] } },
      });
      cy.intercept("GET", "**/api/v1/hotels*", {
        statusCode: 200,
        body: { data: [demoHotel] },
      }).as("getHotels");
      cy.intercept("GET", "**/api/v1/hotels/1", {
        statusCode: 200,
        body: { data: demoHotel },
      }).as("getHotelDetail");

      mockAuthenticatedSession();
      cy.visit("/", AUTH_VISIT_OPTIONS);
      cy.wait("@getHotels");
      cy.contains("a:visible", "DECAMERON CARTAGENA").should("be.visible");
      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.lte(doc.documentElement.clientWidth);
      });

      // 3. Detalle /hotels/1 sin desbordamiento
      cy.visit("/hotels/1", AUTH_VISIT_OPTIONS);
      cy.wait("@getHotelDetail");
      cy.contains("Habitaciones Configuradas").should("be.visible");
      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.lte(doc.documentElement.clientWidth);
      });
    });
  });
});
