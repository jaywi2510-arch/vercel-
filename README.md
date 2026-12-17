# Estudio Musical Móvil

Aplicación web optimizada para móviles para crear letras con Claude, generar voz con ElevenLabs y guardar canciones en el catálogo local del navegador.

## Requisitos

- Node.js 18 o posterior
- Una clave de API de Anthropic
- Una clave de API de ElevenLabs

## Desarrollo local

1. Instala la CLI de Vercel si aún no la tienes: `npm install --global vercel`.
2. Instala las dependencias: `npm install`.
3. Copia `.env.example` a `.env.local` y añade tus claves:

   ```sh
   cp .env.example .env.local
   ```

4. Inicia el servidor local de Vercel: `npm run dev`.
5. Abre la URL que muestra Vercel (normalmente `http://localhost:3000`).

No abras `public/index.html` directamente como archivo: las funciones `/api` necesitan el servidor local.

## Despliegue en Vercel

Importa el repositorio en Vercel y configura estas variables de entorno en **Project Settings → Environment Variables**:

- `ANTHROPIC_API_KEY` (obligatoria para generar letras)
- `ELEVENLABS_API_KEY` (obligatoria para generar voz)
- `ELEVENLABS_VOICE_ID` (opcional; por defecto se usa una voz de muestra)
- `ANTHROPIC_MODEL` (opcional; por defecto `claude-sonnet-4-20250514`)

Vuelve a desplegar después de añadir o cambiar variables. Las claves solo se usan en las funciones del servidor y no se exponen al navegador. El catálogo se guarda en `localStorage` del dispositivo y navegador actual.
