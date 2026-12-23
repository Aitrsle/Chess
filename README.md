# NovaChess 2.0

Aplicación web de ajedrez con tablero interactivo, Stockfish 19 Lite en Web Worker, análisis/revisión local y salas privadas mediante Socket.IO.

## Requisitos

- Node.js 18 o superior.
- npm.
- Navegador moderno con WebAssembly y Web Workers.

## Instalación

```bash
npm install
npm start
```

Abre http://localhost:3002.

## Autenticación Supabase (opcional)

La aplicación permite jugar como invitado sin configurar servicios externos. Para activar registro, inicio de sesión y recuperación de contraseña:

1. Crea un proyecto en https://supabase.com.
2. En la raíz del proyecto, copia `.env.example` como `.env`.
3. Configura `SUPABASE_URL` y `SUPABASE_ANON_KEY` con la URL del proyecto y la clave pública (anon/publishable).
4. En Supabase Authentication → URL Configuration, configura la URL local `http://localhost:3002` y permite `http://localhost:3002/**` como Redirect URL.
5. Reinicia `npm start`.

No pongas nunca una clave `service_role` o una clave secreta en el navegador ni en `.env` para esta aplicación. El endpoint `/api/config` solo expone la URL y la clave pública de Supabase.

Para producción, configura el dominio real como Site URL y Redirect URL en Supabase y define las variables de entorno en el proveedor de hosting. Usa HTTPS.

## Scripts

- `npm start`: inicia el servidor.
- `npm run dev`: reinicia el servidor al detectar cambios (Node con soporte `--watch`).
- `npm run check`: comprueba sintaxis JavaScript de los archivos principales.

## Stockfish

Los archivos originales de Stockfish 19 Lite y su licencia se conservan en `public/vendor/`. El motor se ejecuta localmente en un Web Worker; el análisis no requiere enviar posiciones a un servicio externo.

## Salas online

Las salas privadas usan Socket.IO y validación de movimientos en el servidor. Para jugar desde Internet, despliega el servidor Node en un hosting que soporte WebSockets y comparte la URL pública.

## Privacidad y límites

La autenticación Supabase proporciona identidad y sesión. El ELO de las partidas emparejadas se guarda en `data/players.json` (usa `DATA_DIR` en un disco persistente). La identidad es un token del navegador, no la cuenta de Supabase. El ELO mostrado por el informe de partida es una estimación de rendimiento, no un rating oficial.
