import { AUTH_VISIT_OPTIONS, mockAuthenticatedSession } from "../support/e2e";

describe("Asignación de Habitaciones y Acomodaciones (FE-HU-06..07)", () => {
  it("aplica matriz dinámica Estándar/Junior/Suite, bloquea al llegar a 42/42 y permite editar/eliminar", () => {
    const catalogs = {
      cities: [{ id: 1, name: "CARTAGENA" }],
      room_types: [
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
      ],
    };

    const hotelState = {
      id: 1,
      name: "DECAMERON CARTAGENA",
      address: "CALLE 23 58-25",
      nit: "12345678-9",
      city: { id: 1, name: "CARTAGENA" },
      max_rooms: 42,
      assigned_rooms: 37,
      available_rooms: 5,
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
      ],
    };

    cy.intercept("GET", "**/api/v1/catalogs", { statusCode: 200, body: { data: catalogs } });
    cy.intercept("GET", "**/api/v1/hotels/1", (req) => {
      req.reply({ statusCode: 200, body: { data: hotelState } });
    }).as("getHotelDetail");

    cy.intercept("POST", "**/api/v1/hotels/1/rooms", (req) => {
      const newRoom = {
        id: 3,
        hotel_id: 1,
        quantity: req.body.quantity,
        room_type: { id: 1, name: "ESTANDAR" },
        accommodation: { id: 2, name: "DOBLE" },
      };
      hotelState.rooms.push(newRoom);
      hotelState.assigned_rooms = 42;
      hotelState.available_rooms = 0;
      req.reply({
        statusCode: 201,
        body: {
          data: newRoom,
          meta: { max_rooms: 42, assigned_rooms: 42, available_rooms: 0 },
        },
      });
    }).as("createRoom");

    cy.intercept("DELETE", "**/api/v1/hotels/1/rooms/3", (req) => {
      hotelState.rooms = hotelState.rooms.filter((r) => r.id !== 3);
      hotelState.assigned_rooms = 37;
      hotelState.available_rooms = 5;
      req.reply({ statusCode: 204 });
    }).as("deleteRoom");

    cy.viewport(1366, 768);
    mockAuthenticatedSession();
    cy.visit("/hotels/1", AUTH_VISIT_OPTIONS);
    cy.wait("@getHotelDetail");

    cy.contains("DECAMERON CARTAGENA").should("be.visible");
    cy.contains("Disponibles: 5").should("be.visible");

    // Verificar filtro dinámico de JUNIOR (solo TRIPLE y CUADRUPLE)
    cy.get("#room-type-select").select("2");
    cy.get("#accommodation-select option").should("have.length", 3);
    cy.get("#accommodation-select").should("contain", "TRIPLE").and("contain", "CUADRUPLE");
    cy.get("#accommodation-select").should("not.contain", "SENCILLA");

    // Cambiar a ESTANDAR y agregar 5 DOBLE -> completa 42/42
    cy.get("#room-type-select").select("1");
    cy.get("#accommodation-select").select("2");
    cy.get("#room-quantity-input").type("5");
    cy.contains("button", "Agregar Configuración").click();
    cy.wait("@createRoom");
    cy.wait("@getHotelDetail");

    cy.contains("Cupo 100%").should("be.visible");
    cy.contains("alcanzó el máximo de habitaciones permitidas (42 / 42)").should("be.visible");
    cy.contains("button", "Agregar Configuración").should("be.disabled");

    // Eliminar fila recién creada libera cupo
    cy.get("table").find('button[aria-label="Eliminar ESTANDAR DOBLE"]').click();
    cy.contains("button", /^Eliminar$/).click();
    cy.wait("@deleteRoom");
    cy.wait("@getHotelDetail");
    cy.contains("Disponibles: 5").should("be.visible");

    // Sin scroll horizontal en 1366x768
    cy.document().then((doc) => {
      expect(doc.documentElement.scrollWidth).to.be.lte(doc.documentElement.clientWidth);
    });
  });
});
