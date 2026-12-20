# Changelog

Todos los cambios notables de este proyecto se documentan aquí.
El formato sigue [Semantic Versioning](https://semver.org/lang/es/) (MAJOR.MINOR.PATCH).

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
