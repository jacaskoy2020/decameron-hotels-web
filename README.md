# Hoteles Decameron — Frontend Web (`decameron-hotels-web`)

SPA desacoplada en **React 18 + Vite + TypeScript + Tailwind CSS** con pruebas unitarias (**Vitest + React Testing Library**) y pruebas E2E (**Cypress**).

## Ejecución local con DDEV (recomendado)
```bash
ddev start
ddev npm install
# Abrir: https://decameron-hotels-web.ddev.site
```

## Ejecución local sin DDEV (Node 20+)
```bash
cp .env.example .env
npm install
npm run dev
```

## Pruebas
```bash
npm run test       # Unitarias y componentes (Vitest)
npm run test:e2e   # End-to-End en navegador (Cypress)
```
