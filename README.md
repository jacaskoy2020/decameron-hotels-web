# Hoteles Decameron de Colombia — Aplicación Web (Frontend)

Aplicación web desacoplada (SPA) construida con **React 18 + Vite + TypeScript + Tailwind CSS**, optimizada para portátiles de **13" y 15"** y probada en **Chrome y Firefox**.

- **Repositorio Frontend (este repo):** https://github.com/jacaskoy2020/decameron-hotels-web
- **Repositorio Backend API (Laravel + PostgreSQL):** https://github.com/jacaskoy2020/decameron-hotels-api
- **Aplicación en Producción (Vercel):** https://decameron-hotels-web-seven.vercel.app
- **API REST en Producción (Render):** https://decameron-hotels-api.onrender.com/api/v1
- **Swagger UI en Producción:** https://decameron-hotels-api.onrender.com/api/docs

---

## Qué permite hacer esta aplicación

1. **Ver y buscar hoteles** (por nombre, NIT o ciudad) con indicador visual de ocupación (`configuradas / máximo`).
2. **Registrar, editar y eliminar hoteles** con sus datos básicos y tributarios (NIT), validando duplicados en vivo.
3. **Asignar tipos de habitación y acomodaciones** por hotel aplicando la matriz oficial:
   - **ESTÁNDAR:** Sencilla, Doble
   - **JUNIOR:** Triple, Cuádruple
   - **SUITE:** Sencilla, Doble, Triple
4. **Control automático de cupo:** impide superar el máximo de habitaciones del hotel y deshabilita nuevas asignaciones al llegar al 100%.

---

## Acceso al Sistema (Autenticación Bearer Token)

Al abrir la aplicación verás la pantalla de inicio de sesión protegida con **Laravel Sanctum**.
Credenciales del usuario gerente precargado por Seeder:
- **Correo:** `gerente@decameron.com`
- **Contraseña:** `Decameron2026*`

## Guía paso a paso para ejecutar en local ("nivel abuelita")

> **Requisito previo:** Primero debes tener el Backend corriendo (ver instrucciones en [decameron-hotels-api](https://github.com/jacaskoy2020/decameron-hotels-api)).

### Opción A — Con DDEV (recomendada, sin instalar Node en tu equipo)

1. Abre tu terminal y descarga el proyecto:
   ```bash
   git clone https://github.com/jacaskoy2020/decameron-hotels-web.git
   cd decameron-hotels-web
   ```
2. Crea el archivo de configuración copiando el ejemplo:
   ```bash
   cp .env.example .env
   ```
   *(Por defecto apunta a `https://decameron-hotels-api.ddev.site/api/v1`.)*
3. Inicia el contenedor, instala las librerías y reinicia el servidor de desarrollo:
   ```bash
   ddev start
   ddev npm install
   ddev restart
   ```
4. Abre tu navegador (Chrome o Firefox) en:
   - **https://decameron-hotels-web.ddev.site**

¡Listo! Ya deberías ver el hotel de ejemplo **DECAMERON CARTAGENA (42 / 42)**.

---

### Opción B — Manual sin DDEV (requiere Node.js 22 o superior)

1. Descarga el repositorio y entra a la carpeta:
   ```bash
   git clone https://github.com/jacaskoy2020/decameron-hotels-web.git
   cd decameron-hotels-web
   ```
2. Crea el archivo `.env` indicando la URL donde corre tu Backend API:
   ```bash
   cp .env.example .env
   ```
   Si tu backend corre en `http://127.0.0.1:8000`, edita `.env` para que diga:
   ```env
   VITE_API_URL=http://127.0.0.1:8000/api/v1
   ```
3. Instala las dependencias:
   ```bash
   npm install
   ```
4. Inicia la aplicación:
   ```bash
   npm run dev
   ```
5. Abre tu navegador en **http://localhost:5173**.

---

## Cómo ejecutar las pruebas automatizadas

Con DDEV antepón `ddev` (ej. `ddev npm run test`); sin DDEV ejecútalo directo:

```bash
# Pruebas unitarias y de componentes (Vitest + React Testing Library)
npm run test

# Pruebas End-to-End en navegador real (Cypress: 13" y 15", CRUD hoteles y matriz de habitaciones)
npm run test:e2e

# Abrir interfaz visual interactiva de Cypress
npm run cypress:open

# Linter, formato y verificación estricta de TypeScript
npm run lint
npm run format:check
npm run typecheck

# Compilar versión de producción
npm run build
```

---

## Cómo desplegar GRATIS en la nube (Vercel — 3 minutos)

1. Entra a https://vercel.com y haz clic en **Continue with GitHub**.
2. Haz clic en **Add New → Project** y selecciona **`jacaskoy2020/decameron-hotels-web`**.
3. En **Environment Variables**, agrega:
   - Nombre: `VITE_API_URL`
   - Valor: `https://<tu-servicio-backend>.onrender.com/api/v1`
4. Haz clic en **Deploy**. Vercel construirá la app automáticamente (el archivo `vercel.json` ya resuelve todas las rutas SPA de React Router).
5. Copia la URL pública que te entregue Vercel (ej. `https://decameron-hotels-web.vercel.app`) y colócala en la variable `CORS_ALLOWED_ORIGINS` de tu Backend en Render.

---

## Flujo de ramas y CI/CD

- `develop` → Integración de Historias de Usuario (`feature/FE-HU-XX`).
- `qa` → Pre-producción protegida (requiere CI en verde).
- `main` → Producción protegida (auto-deploy en Vercel).
- Cada Pull Request ejecuta automáticamente en **GitHub Actions**: ESLint, Prettier, TypeScript, Vitest, Vite Build y **Cypress E2E**.
