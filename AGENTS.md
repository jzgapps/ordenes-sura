# AGENTS.md — OrdenesSURA

## Reglas
- Leer `MEMORY.md` completo antes de actuar; actualizarlo con entrada fechada tras cada cambio.
- Responder siempre en español.
- Proyecto: SPA que descarga órdenes PBS de EPS SURA. Frontend estático en GitHub Pages; backend proxy (Python local / Cloudflare Worker en línea) porque SURA bloquea el fetch directo por CORS.
- Sin frameworks JS. Las cookies se introducen en el formulario (no credenciales); el PDF se nombra `Orden_No_<NumeroAutorizacion>.pdf`, conservando los guiones.
- Para móvil sin DevTools se ofrece un marcador (bookmarklet) que descarga desde la pestaña del portal EPS SURA con su sesión; no se puede leer la cabecera `Cookie` de otra pestaña (origen distinto y cookies HttpOnly) ni automatizar el login (SURA exige reCAPTCHA).
- Versionado SemVer: versión actual `v1.1.0`, historial en `CHANGELOG.md`.
