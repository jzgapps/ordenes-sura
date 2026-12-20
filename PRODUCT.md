# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Quien necesita descargar el PDF de autorización de una orden PBS de EPS SURA desde el navegador, pegando la Cookie de su sesión y los datos de la orden. (Inferido del repositorio: uso operativo del propio desarrollador o de personal que gestiona autorizaciones.)

## Product Purpose

Obtener el PDF de autorización del portal EPS SURA a partir de los datos de la orden (tipo y número de documento del afiliado, número de solicitud, número de autorización y fuente de la orden). El éxito es guardar el archivo `Orden_No_<NumeroAutorizacion>.pdf`, con los guiones tal cual.

## Positioning

Una sola página estática que funciona igual en GitHub Pages que en local: como el navegador bloquea el fetch directo a SURA por CORS, un proxy reenvía la petición con la Cookie de sesión (Cloudflare Worker en línea, `proxy.py` en local).

## Operating Context

El usuario abre la app en el navegador, inicia sesión en `portaleps.epssura.com`, copia la cabecera `Cookie` desde DevTools → Red → Cabeceras de solicitud, pega los datos de la orden y pulsa **Descargar PDF**. En línea se sirve desde `https://jzgapps.github.io/ordenes-sura/` y el reenvío lo hace el Worker; en local se ejecuta `python proxy.py` y se abre `http://localhost:8000/index.html`.

## Capabilities and Constraints

- Frontend SPA vanilla (`index.html`, `styles.css`, `app.js`), sin frameworks JS ni bundlers.
- El endpoint `POST /TramitesUnClickNet/api/AutorizacionOrdenes/ObtenerOrdenPBS` devuelve el PDF en Base64 en `infoBytesPdfGenerado`.
- Sin cookies válidas SURA responde `401`; las cookies HttpOnly no se leen con `document.cookie`, por eso se pega la cabecera completa.
- GitHub Pages solo sirve archivos estáticos: no puede ejecutar el proxy Python.
- Confirmado por el usuario: conservar los datos precargados del formulario, los campos de la orden, el campo de cookies y el flujo actual de descarga.
- Inferido del repositorio: los datos de la orden están precargados para uso operativo, no como sistema de cuentas. Las credenciales de SURA no se introducen en la app (el usuario inicia sesión en el portal y pega solo la Cookie).

## Brand Commitments

Nombre del proyecto `OrdenesSURA` y título «Descargar Órdenes SURA»; textos de la interfaz en español. No hay otra identidad visual confirmada.

## Evidence on Hand

`README.md`, `Guia_Usuario.pdf` (3 páginas), `index.html`, `styles.css`, `app.js`, `proxy.py`, `worker/index.js`, `wrangler.toml`; despliegue verificado en Pages y en el Worker `https://ordenes-sura-proxy.ordenessura.workers.dev`.

## Product Principles

- Conservar el flujo y los datos precargados que ya funcionan.
- Mantener el mismo comportamiento en Pages y en local.
- Nombrar el PDF con el número de autorización de la orden, conservando sus guiones.
