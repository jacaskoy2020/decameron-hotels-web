describe("Decameron Hoteles - Smoke y Responsive (13 y 15 pulgadas)", () => {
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

      cy.viewport(width, height);
      cy.visit("/");
      cy.contains("Hoteles Decameron").should("be.visible");

      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.lte(doc.documentElement.clientWidth);
      });
    });
  });
});
