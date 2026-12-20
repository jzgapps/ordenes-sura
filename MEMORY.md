# MEMORY.md — OrdenesSURA

## Qué es
App para descargar el PDF de autorización de órdenes PBS del portal EPS SURA (usuario 1043323934). SPA estática + proxy para evitar CORS.

## Estructura
- `index.html`, `styles.css`, `app.js` — SPA (raíz, se publica en GitHub Pages).
- `proxy.py` — proxy local Python (sirve SPA y reenvía POST a SURA con cookies).
- `worker/index.js` + `wrangler.toml` — proxy en Cloudflare Worker para el despliegue en línea.
- `Guia_Usuario.pdf` — guía de usuario.
- `README.md` — instrucciones.

## Historial fechado
- 2026-12-20: Creada la app en `Apps REA/OrdenesSURA`. Corregidos acentos del form. Generada `Guia_Usuario.pdf`. Creado enlace simbólico desde `D:\Info Usuarios\JeysonZG\Escritorio\Matthew\Descarga_de_ordenes\nuevaFormaDescargaOrdenes` → carpeta de la app.
- 2026-12-20: Validado que GitHub Pages no ejecuta Python y que el fetch directo a SURA falla por CORS (`Failed to fetch`). Creado repo `JZGSena/ordenes-sura` y activado Pages en `master:/` → https://jzgsena.github.io/ordenes-sura/ (build OK, status 200). Añadido `worker/index.js` (Cloudflare Worker) y `app.js` detecta local vs Worker.
- 2026-12-20: Usuario desplegó el Worker en `https://ordenes-sura-proxy.ordenessura.workers.dev` (subdominio `ordenessura`, Version ID 06df9e68-69b3-427d-aba7-ed691d34231a). `WORKER_URL` de `app.js` actualizado con esa URL; README y MEMORY actualizados. Verificado desde el navegador: Pages 200, preflight CORS correcto, Worker reenvía a SURA (401 sin cookies). Usuario confirmó que funciona correctamente.
- 2026-12-20: `Guia_Usuario.pdf` regenerada (3 páginas) con el despliegue real (Pages + Worker, sin flecha Unicode incompatible con Latin-1). Añadido `.gitignore` para `.wrangler/` y `node_modules/`. Commit `17ee143` subido.

## Decisiones / trampas
- El endpoint SURA devuelve `infoBytesPdfGenerado` (PDF en base64); sin cookies válidas responde 401.
- `document.cookie` no expone las cookies HttpOnly: hay que pegar la cabecera `Cookie` completa desde DevTools → Red.
- El viejo `python -m http.server` daba 501 en POST; usar siempre `python proxy.py`.
- En GitHub Pages hay que reemplazar `TU_CUENTA` en `WORKER_URL` tras desplegar el Worker.
