# MEMORY.md — OrdenesSURA

## Qué es
App para descargar el PDF de autorización de órdenes PBS del portal EPS SURA. SPA estática responsive + proxy para evitar CORS. Las credenciales NO se introducen en la app: solo se pega la Cookie de sesión.

## Estructura
- `index.html`, `styles.css`, `app.js` — SPA responsive (raíz, se publica en GitHub Pages).
- `PRODUCT.md` — verdad del producto para Impeccable.
- `proxy.py` — proxy local Python (sirve SPA y reenvía POST a SURA con cookies).
- `worker/index.js` + `wrangler.toml` — proxy en Cloudflare Worker para el despliegue en línea.
- `Guia_Usuario.pdf` — guía de usuario.
- `README.md` — instrucciones.

## Historial fechado
- 2026-12-20: Creada la app en `Apps REA/OrdenesSURA`. Corregidos acentos del form. Generada `Guia_Usuario.pdf`. Creado enlace simbólico desde `D:\Info Usuarios\JeysonZG\Escritorio\Matthew\Descarga_de_ordenes\nuevaFormaDescargaOrdenes` → carpeta de la app.
- 2026-12-20: Validado que GitHub Pages no ejecuta Python y que el fetch directo a SURA falla por CORS (`Failed to fetch`). Creado repo `JZGSena/ordenes-sura` y activado Pages en `master:/` → https://jzgsena.github.io/ordenes-sura/ (build OK, status 200). Añadido `worker/index.js` (Cloudflare Worker) y `app.js` detecta local vs Worker.
- 2026-12-20: Usuario desplegó el Worker en `https://ordenes-sura-proxy.ordenessura.workers.dev` (subdominio `ordenessura`, Version ID 06df9e68-69b3-427d-aba7-ed691d34231a). `WORKER_URL` de `app.js` actualizado con esa URL; README y MEMORY actualizados. Verificado desde el navegador: Pages 200, preflight CORS correcto, Worker reenvía a SURA (401 sin cookies). Usuario confirmó que funciona correctamente.
- 2026-12-20: `Guia_Usuario.pdf` regenerada (3 páginas) con el despliegue real (Pages + Worker, sin flecha Unicode incompatible con Latin-1). Añadido `.gitignore` para `.wrangler/` y `node_modules/`. Commit `17ee143` subido.
- 2026-12-20: Impeccable v4.13.16 instalado aquí (`npx impeccable install --providers=opencode --scope=project --yes`) y hooks activados (`npx impeccable hooks on` → `.impeccable/config.json` + `config.local.json`). Creado `PRODUCT.md` con la verdad del producto confirmada por el usuario (plataforma web, conservar datos precargados, campos de orden, cookies y flujo de descarga). `impeccable doctor --json` sin hallazgos. Elegido "responsive design" para la primera tarea. Se eliminó la instalación hecha por error en MultiPointFull (`.opencode/`, `.impeccable/`) y la sesión se movió a esta carpeta. Archivos nuevos (`.opencode/`, `.impeccable/`, `PRODUCT.md`) quedan sin commitear.

- 2026-12-20: Rediseño completo con frontend-design + Impeccable: eliminados los campos de usuario/contraseña del form (el usuario inicia sesión en SURA y pega solo la Cookie); paleta tinta `#123047`, azul clínico `#0C6E8A`, ámbar `#E8892B`, papel `#F5F8FA`; IBM Plex Sans/Mono; icono SVG de documento con check como favicon y marca; layout de una columna en móvil, dos columnas desde 640 px (campos) y 900 px (intro/formulario). Verificado sin desbordamiento horizontal a 390/820/1440 px. Detector de Impeccable: primero avisó `border-accent-on-rounded`, corregido quitando `border-radius` de `.panel`; segundo pase sin hallazgos.
- 2026-12-20: Repo transferido de `JZGSena/ordenes-sura` a `jzgapps/ordenes-sura` con `POST /repos/{owner}/{repo}/transfer` (el endpoint es `/transfer`, no `/transfers`; `gh` de esta máquina no trae `repo transfer`). Remoto local actualizado. Pages conservado en `master:/` → https://jzgapps.github.io/ordenes-sura/. `ORIGENES_PERMITIDOS` del Worker cambiado a `https://jzgapps.github.io` y redesplegado (Version ID `db949414-1441-4d81-a617-4761a5fee9f4`). Actualizados README, PRODUCT.md, Guia_Usuario.pdf y MEMORY.

- 2026-12-20: **v1.0.1** (SemVer): el nombre del PDF pasa de `Orden_No_<NumeroSolicitud>.pdf` a `Orden_No_<NumeroAutorizacion>.pdf`, conservando los guiones (ej. `Orden_No_7-511045600.pdf`). `numeroSolicitud` sigue enviándose a SURA; solo cambia el nombre del archivo. Añadido `CHANGELOG.md` con v1.0.0 (rediseño + migración) y v1.0.1. Versión visible en el pie de la interfaz, en README y en `Guia_Usuario.pdf`. Actualizados `AGENTS.md`, `PRODUCT.md`, `index.html`, `app.js`, `styles.css` y la guía. Etiqueta git `v1.0.1`.

- 2026-12-20: **v1.1.0** (SemVer):
  - Combo `#tipoDocumentoAfiliado` alineado con los 14 tipos oficiales de SURA según `json/tiposdocbh.json` del portal: CC, CE, CD, CN, NU, PA, PE, PF, PT, PC, RC, SC, TI, NI (etiquetas separadas con `·` tras el detector Impeccable).
  - Descartado el login automático en el Worker: el OAuth del portal `/TramitesUnClickNet/oauth/public/token` exige `tokenCaptcha` de reCAPTCHA (validado en servidor) y el SSO `login.sura.com` usaría credenciales de SURA.
  - Explicado al usuario que un botón de la SPA no puede leer la cabecera `Cookie` de otra pestaña (bloqueo entre orígenes y cookies HttpOnly). El usuario eligió la alternativa **marcador para SURA**.
  - Añadido botón `#btnMarcador` («Copiar marcador para SURA») y `<details class="ayuda-marcador">` en `index.html`; en `app.js` se añadieron `leerOrden()`, `mostrarResultado()`, `crearMarcador()` (bookmarklet que hace POST mismo-origen con `credentials:"include"` y descarga `Orden_No_<NumeroAutorizacion>.pdf`) y `copiarAlPortapapeles()` con fallback `execCommand`. Estilos de botón secundario y ayuda en `styles.css`. La versión del pie pasa a `v1.1.0`.
  - Probado: `node --check app.js`, simulación del bookmarklet con `fetch`/DOM simulados (body, POST con credenciales y nombre de archivo correctos), clic real en la SPA local (copiado al portapapeles y mensaje de éxito), responsive sin desbordamiento a 390/820/1440 px y detector Impeccable sin hallazgos. `Guia_Usuario.pdf` regenerada (v1.1.0) con el modo móvil y los 14 tipos. Actualizados `README.md`, `PRODUCT.md`, `CHANGELOG.md`, `AGENTS.md`.
  - Publicado en GitHub Pages: commit `eba5d63`, etiqueta `v1.1.0`, build `built`; verificado en vivo que `index.html`, `app.js` y `styles.css` responden 200 con `v1.1.0`, el botón del marcador, las 14 opciones y la copia del marcador en móvil (390 px, sin desbordamiento).

## Decisiones / trampas
- El endpoint SURA devuelve `infoBytesPdfGenerado` (PDF en base64); sin cookies válidas responde 401.
- `document.cookie` no expone las cookies HttpOnly: hay que pegar la cabecera `Cookie` completa desde DevTools → Red.
- Una página web no puede leer la cabecera `Cookie` de otra pestaña de otro origen, y las cookies de sesión de SURA son HttpOnly; el login automático del portal exige reCAPTCHA. Para móvil sin DevTools se usa el marcador generado por la app, que ejecuta la petición dentro del origen de SURA con la sesión del navegador. Algunas versiones de Chrome Android no ejecutan marcadores con JavaScript; Safari iOS sí.
- El Worker no interviene en el modo marcador: la petición sale de la pestaña de `portaleps.epssura.com` y usa sus cookies directamente.
- El viejo `python -m http.server` daba 501 en POST; usar siempre `python proxy.py`.
- Si cambia el dominio de Pages, actualizar `ORIGENES_PERMITIDOS` en `worker/index.js` y redesplegar con `npx wrangler deploy`; si cambia el subdominio del Worker, actualizar `WORKER_URL` en `app.js`.
- Impeccable en OpenCode no cablea hooks automáticos (`hooks on` avisa "No design harness is wired"): el detector se ejecuta a mano con `.opencode\skills\impeccable\scripts\impeccable.cmd detect --json --changed` tras editar la UI. Cada tarea de diseño va en un chat nuevo en esta misma carpeta.
- No verificar el diseño con imágenes: este modelo no puede leer imágenes; usar mediciones de `browse.eval` (scrollWidth vs clientWidth y gridTemplateColumns) en 390/820/1440 px.
- Versionado SemVer: MAJOR.MINOR.PATCH en `CHANGELOG.md`; cada release lleva etiqueta git `vX.Y.Z`. La versión se muestra en el pie de `index.html` y debe actualizarse a mano en README, CHANGELOG y la guía PDF.
