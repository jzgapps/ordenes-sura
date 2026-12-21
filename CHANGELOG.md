# Changelog

Todos los cambios notables de este proyecto se documentan aquí.
El formato sigue [Semantic Versioning](https://semver.org/lang/es/) (MAJOR.MINOR.PATCH).

## [1.1.0] - 2026-12-20

### Agregado
- Combo de tipo de documento con los 14 tipos oficiales del portal EPS SURA: CC, CE, CD, CN, NU, PA, PE, PF, PT, PC, RC, SC, TI y NI.
- Botón **Copiar marcador para SURA**: genera un marcador (bookmarklet) con los datos de la orden para ejecutarlo en la pestaña del portal EPS SURA con la sesión abierta y descargar `Orden_No_<NumeroAutorizacion>.pdf` sin copiar la cookie. Pensado para móviles sin DevTools.
- Ayuda desplegable en la interfaz con los pasos para usar el marcador en el móvil.

### Cambiado
- La versión visible en el pie de la interfaz pasa a `v1.1.0`.

## [1.0.1] - 2026-12-20

### Cambiado
- El PDF descargado se nombra con el número de autorización, conservando sus guiones: `Orden_No_7-511045600.pdf`. Antes se usaba el número de solicitud.
- El número de solicitud sigue enviándose a SURA; solo cambió el nombre del archivo.
- La versión se muestra en el pie de la interfaz (`v1.0.1`).

## [1.0.0] - 2026-12-20

### Agregado
- Descarga del PDF de autorización de órdenes PBS desde el portal EPS SURA.
- Proxy local (`proxy.py`) y Cloudflare Worker para sortear el bloqueo CORS.
- Interfaz responsive con paleta profesional, icono propio y campos precargados de la orden.
- Publicación en GitHub Pages bajo la organización `jzgapps`.
