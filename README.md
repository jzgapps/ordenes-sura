# OrdenesSURA — Descarga de órdenes PBS de EPS SURA

Pequeña app para descargar el PDF de autorización de una orden desde el portal EPS SURA.

- **Frontend**: SPA estática (`index.html`, `styles.css`, `app.js`), desplegada en GitHub Pages.
- **Backend**: un proxy que reenvía la petición a SURA con las cookies de sesión, porque el navegador bloquea el fetch directo por CORS.
  - En local: `proxy.py` (Python).
  - En línea: Cloudflare Worker (`worker/index.js`).

## Despliegue actual

| Elemento | URL |
|---|---|
| Repositorio | https://github.com/JZGSena/ordenes-sura |
| GitHub Pages | https://jzgsena.github.io/ordenes-sura/ |

## Uso

1. Abre la app:
   - En local: `python proxy.py` y ve a `http://localhost:8000/index.html`.
   - En línea: https://jzgsena.github.io/ordenes-sura/
2. Inicia sesión en el portal EPS SURA (usuario `1043323934`, contraseña `0607`).
3. F12 → pestaña **Red** → cualquier petición a `portaleps.epssura.com` → **Cabeceras de solicitud** → copia el valor completo de `Cookie`.
4. Pega esa `Cookie` en el campo **Cookies de sesión de SURA**.
5. Revisa los datos de la orden (vienen precargados con el ejemplo).
6. Clic en **Descargar PDF**. Se guarda como `Orden_No_<NumeroSolicitud>.pdf`.

## Desplegar / actualizar el Worker de Cloudflare

Requiere estar autenticado en Cloudflare:

```bash
npx wrangler login
npx wrangler deploy
```

El Worker ya está desplegado y configurado en:

```
https://ordenes-sura-proxy.ordenessura.workers.dev
```

Esa URL está puesta en la constante `WORKER_URL` de `app.js`. Si vuelves a
desplegar el Worker con otro subdominio, actualiza esa constante y haz:

```bash
git add app.js && git commit -m "Configurar URL del Worker" && git push
```

El `wrangler.toml` ya trae el nombre `ordenes-sura-proxy`.

## Estructura

| Archivo | Función |
|---|---|
| `index.html` | Formulario con credenciales, cookies y datos del body JSON. |
| `styles.css` | Estilos de la SPA. |
| `app.js` | Envía la petición al proxy (local o Worker), decodifica el Base64 y descarga el PDF. |
| `proxy.py` | Proxy local en Python. |
| `worker/index.js` | Proxy en Cloudflare Worker para GitHub Pages. |
| `wrangler.toml` | Configuración del Worker. |
| `Guia_Usuario.pdf` | Guía de usuario en PDF. |

## Endpoint consultado

```
POST https://portaleps.epssura.com/TramitesUnClickNet/api/AutorizacionOrdenes/ObtenerOrdenPBS
```

Respuesta: campo `infoBytesPdfGenerado` con el PDF en Base64.
