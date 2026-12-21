# OrdenesSURA — Descarga de órdenes PBS de EPS SURA

Pequeña app para descargar el PDF de autorización de una orden desde el portal EPS SURA.

**Versión actual: v1.1.0** (SemVer). Historial en [CHANGELOG.md](CHANGELOG.md).

- **Frontend**: SPA estática (`index.html`, `styles.css`, `app.js`), responsive (teléfono, tablet y escritorio), desplegada en GitHub Pages.
- **Backend**: un proxy que reenvía la petición a SURA con las cookies de sesión, porque el navegador bloquea el fetch directo por CORS.
  - En local: `proxy.py` (Python).
  - En línea: Cloudflare Worker (`worker/index.js`).
- **Tipos de documento**: combo con los 14 tipos oficiales del portal EPS SURA (CC, CE, CD, CN, NU, PA, PE, PF, PT, PC, RC, SC, TI, NI).
- **Modo móvil sin DevTools**: el botón **Copiar marcador para SURA** genera un marcador (bookmarklet) que descarga el PDF desde la propia pestaña del portal EPS SURA usando la sesión abierta del navegador; no hay que copiar la cookie.

## Despliegue actual

| Elemento | URL |
|---|---|
| Repositorio | https://github.com/jzgapps/ordenes-sura |
| GitHub Pages | https://jzgapps.github.io/ordenes-sura/ |
| Worker | https://ordenes-sura-proxy.ordenessura.workers.dev |

## Uso

### Opción A: desde computador (cookie)

1. Abre la app:
   - En local: `python proxy.py` y ve a `http://localhost:8000/index.html`.
   - En línea: https://jzgapps.github.io/ordenes-sura/
2. Inicia sesión en el portal EPS SURA con tu usuario y contraseña habituales (ya no se introducen en esta app).
3. F12 → pestaña **Red** → cualquier petición a `portaleps.epssura.com` → **Cabeceras de solicitud** → copia el valor completo de `Cookie`.
4. Pega esa `Cookie` en el campo **Cookie de la sesión de SURA**.
5. Revisa los datos de la orden (vienen precargados con el ejemplo).
6. Clic en **Descargar PDF**. Se guarda como `Orden_No_<NumeroAutorizacion>.pdf`, conservando los guiones del número de autorización (ejemplo: `Orden_No_7-511045600.pdf`). El número de solicitud sigue enviándose a SURA, pero ya no aparece en el nombre del archivo.

### Opción B: en móvil sin DevTools (marcador)

Un botón de la app no puede leer la cabecera `Cookie` de otra pestaña: el navegador bloquea el acceso entre orígenes y las cookies de sesión de SURA son HttpOnly. Por eso se usa un marcador que se ejecuta dentro de la pestaña de SURA, donde la sesión sí está disponible.

1. En la app, completa o revisa los datos de la orden y pulsa **Copiar marcador para SURA**. Se copia un código que empieza por `javascript:`.
2. En el navegador crea un marcador y pega ese código como URL (en escritorio también puedes usar el marcador desde la barra).
3. Inicia sesión en el portal EPS SURA y, con esa pestaña abierta, toca el marcador. La descarga se hace contra `portaleps.epssura.com` usando la sesión del navegador y el PDF se guarda como `Orden_No_<NumeroAutorizacion>.pdf`.

Funciona en Safari de iOS y en navegadores que ejecutan marcadores con JavaScript; algunas versiones de Chrome para Android no los ejecutan. En ese caso usa la opción A o un navegador compatible.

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

El `wrangler.toml` ya trae el nombre `ordenes-sura-proxy`. El Worker solo acepta
peticiones de `https://jzgapps.github.io` y de `http://localhost:8000` (lista
`ORIGENES_PERMITIDOS` en `worker/index.js`).

## Estructura

| Archivo | Función |
|---|---|
| `index.html` | Formulario con cookie y datos del body JSON; botón de marcador para móvil; interfaz responsive. |
| `styles.css` | Estilos de la SPA (paleta tinta/azul clínico/ámbar). |
| `app.js` | Envía la petición al proxy (local o Worker), decodifica el Base64 y descarga el PDF; genera el marcador para SURA. |
| `proxy.py` | Proxy local en Python. |
| `worker/index.js` | Proxy en Cloudflare Worker para GitHub Pages. |
| `wrangler.toml` | Configuración del Worker. |
| `PRODUCT.md` | Verdad del producto para Impeccable. |
| `Guia_Usuario.pdf` | Guía de usuario en PDF. |

## Endpoint consultado

```
POST https://portaleps.epssura.com/TramitesUnClickNet/api/AutorizacionOrdenes/ObtenerOrdenPBS
```

Respuesta: campo `infoBytesPdfGenerado` con el PDF en Base64.
