# CHANGELOG · Gooward

| Fecha | Tipo | Entrada |
|---|---|---|
| 2027-01-01 | Hecho | Cierre de sesión: [registro](sesiones/2027-01-01-gooward-modular.md). Verificado: sitio arriba y pruebas en verde sobre `6d2d8fc`. |
| 2026-12-30 | Cambio | `window.__td` sale de la versión pública, porque no debe poder forzarse una victoria; favicon y arreglos menores (otra sesión). |
| 2026-12-29 | Hecho | PR #1 mergeado: módulos y despliegue en GitHub Pages. |
| 2026-12-29 | Cambio | Arreglado: un proyectil quedaba perdido si el slime moría antes de que se moviera. En commit aparte para poder revisarlo. |
| 2026-12-29 | Decisión | TypeScript + Vite + GitHub Pages, porque las reglas estaban acopladas al dibujo y sumar contenido fallaba en silencio. Descartado: módulos sin build (requieren servidor) y varios scripts clásicos (siguen compartiendo globales). |
| 2026-12-29 | Decisión | Traza de oro antes de migrar, porque las pruebas solo miraban ganar o perder. |
| 2026-12-29 | Cambio | Balance: más armadura y vida por mapa, porque solo con flechas se ganaba todo. |
| 2026-12-29 | Hecho | Primera versión en un HTML: 3 mapas, 6 torretas, 8 slimes. |
| 2026-12-29 | Decisión | Camino fijo con casillas libres y pixel art dibujado en código. Descartado: armar laberinto (pide pathfinding) y casillas prefijadas (pocas decisiones). |
