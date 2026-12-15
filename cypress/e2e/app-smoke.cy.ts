describe("Decameron Hoteles - Smoke, Catálogos y Responsive (13 y 15 pulgadas)", () => {
  const viewports: Array<[string, number, number]> = [
    ["Portátil 13 pulgadas (1280x720)", 1280, 720],
    ["Portátil 13/15 pulgadas (1366x768)", 1366, 768],
    ["Portátil 15 pulgadas (1440x900)", 1440, 900],
  ];

  viewports.forEach(([label, width, height]) => {
    it(`carga correctamente sin scroll horizontal en ${label}`, () => {
      cy.intercept("GET", "**/api/v1/health", {
        statusCode: 200,
        body: { status: "ok", database: "connected" },
      }).as("healthCheck");

      cy.intercept("GET", "**/api/v1/catalogs", {
        statusCode: 200,
        body: {
          data: {
            cities: [
              { id: 1, name: "CARTAGENA" },
              { id: 2, name: "SANTA MARTA" },
            ],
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
          },
        },
      }).as("catalogsCheck");

      cy.viewport(width, height);
      cy.visit("/");
      cy.wait("@healthCheck");
      cy.wait("@catalogsCheck");

      cy.contains("Hoteles Decameron").should("be.visible");
      cy.contains("ESTANDAR:").should("be.visible");
      cy.contains("TRIPLE, CUADRUPLE").should("be.visible");

      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.lte(doc.documentElement.clientWidth);
      });
    });
  });
});
