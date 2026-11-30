# LinkTin — Frontend

Plataforma que conecta candidatos con empresas mediante matching por habilidades. Frontend en **Next.js 16 + React 19 + Tailwind CSS 4**.

Backend: [Libardo19/linktin-backend](https://github.com/Libardo19/linktin-backend)

## Puesta en marcha

1. Levanta el backend (por defecto en `http://localhost:3001`).
2. Crea `.env.local` con la URL del backend:
   ```bash
   NEXT_PUBLIC_API_URL=http://localhost:3001
   ```
3. Instala y ejecuta:
   ```bash
   npm install
   npm run dev      # http://localhost:3000
   npm run build && npm start   # producción
   ```

El backend debe permitir el origen del frontend en `CORS_ORIGINS`.

## Estructura

- `src/app/` — rutas (App Router): landing, `auth/`, `dashboardcandidato/`, `dashboardempresa/`, `dashboardadmin/`, `terminos/`, `privacidad/`.
- `src/proxy.js` — protege los paneles: sin sesión redirige al login y cada rol solo entra a su panel.
- `src/components/` — UI, formularios (`empresa/OfertaForm.js`), chat (`chat/ChatPage.js`), modales de admin.
- `src/hooks/useChat.js` — conversación en tiempo real (Socket.IO): unión a la sala al conectar y en reconexiones, historial paginado y confirmación de lectura.
- `src/services/` — clientes de la API REST; `src/lib/axios.js` añade el token y cierra la sesión ante 401 o cuenta suspendida.

## Funcionalidades

- Registro e inicio de sesión con JWT en cookie (el registro deja la sesión iniciada).
- Candidatos: perfil con habilidades del catálogo, swipe de ofertas ordenadas por compatibilidad (descartar se guarda), postulaciones, detalle de cada match, chat y reseñas.
- Empresas: publicar, editar, pausar y cerrar ofertas con habilidades requeridas; ver y responder candidatos; chat y reseñas.
- Administración: usuarios, candidatos, empresas y ofertas con detalle, suspensión, catálogo, reportes, métricas y configuración del sistema persistente.
