# AGENTS.md — OrdenesSURA

## Reglas
- Leer `MEMORY.md` completo antes de actuar; actualizarlo con entrada fechada tras cada cambio.
- Responder siempre en español.
- Proyecto: SPA que descarga órdenes PBS de EPS SURA. Frontend estático en GitHub Pages; backend proxy (Python local / Cloudflare Worker en línea) porque SURA bloquea el fetch directo por CORS.
- Sin frameworks JS. Credenciales y cookies se introducen en el formulario; el PDF se nombra `Orden_No_<NumeroSolicitud>.pdf`.
