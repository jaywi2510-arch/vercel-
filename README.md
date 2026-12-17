# P-di2-guilló | App de Rider

Aplicación web móvil de demostración para riders en Santo Domingo. Incluye solicitudes de viajes y paquetes, flujo de recogida con PIN, ganancias, retiros simulados, contacto de emergencia y perfil local.

## Desarrollo local

1. Requiere Node.js 18 o posterior y la CLI de Vercel (`npm install --global vercel`).
2. Inicia el servidor con `npm run dev`.
3. Abre la URL que muestra Vercel (normalmente `http://localhost:3000`).

La aplicación estática guarda su estado en `localStorage` del navegador actual. Las solicitudes, retiros, alertas, ubicación compartida y verificación del perfil son simulaciones de demostración; no envían solicitudes a un servicio real. El botón 911 usa el marcador telefónico del dispositivo.
