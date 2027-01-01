# MEMORY · Gooward

## Resumen
Tower defense pixel art contra slimes. Repo público, jugable en GitHub Pages. El texto del juego y del README está en inglés.

## Stack
TypeScript, Vite, Playwright (fijado en 1.63.0). Sin dependencias en ejecución.

## Decisiones vigentes
- `data` ← `sim` ← `render`/`audio`/`ui` ← `app`: las reglas avisan eventos, para poder probarlas solas.
- `sim` compila sin DOM (`tsconfig.sim.json`), así la frontera la hace cumplir el compilador.
- Dibujo y sonido por torreta son `Record` por id: si falta uno, no compila.
- Estrellas guardadas por id de mapa bajo `gooward-save-v1`: no cambiar ids ni la clave.

## Convenciones
- Un cambio de reglas buscado regraba la traza: `npm run build:test && node test/run.cjs --update`, en el mismo commit y explicado.
- Los arreglos van en commits separados de las reorganizaciones.

## Trampas conocidas
- Desde sesiones en la nube: crear PR y borrar ramas devolvió 403 (2026-12-29); push sí funciona.
- Un hook del plugin fábrica frena el primer `git push`: revisar si despliega y si corrieron las pruebas, y repetir.
- Push a `main` publica el sitio.
- La versión web no ve el progreso guardado con el archivo local: es otro origen.
