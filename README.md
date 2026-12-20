# OrdenesSURA - Descarga automática de órdenes EPS SURA

Pequeña aplicación SPA con proxy local en Python para descargar las órdenes de autorización del portal EPS SURA.

El proxy evita problemas de CORS y permite reenviar las cookies de sesión de SURA para autenticar la petición.

## Estructura

- `index.html` — Formulario con credenciales, datos del body JSON y campo para cookies de sesión.
- `styles.css` — Estilos básicos.
- `app.js` — Lógica: envía la petición al proxy local, recibe el `infoBytesPdfGenerado` (base64), lo decodifica y descarga el PDF como `Orden_No_[NumeroSolicitud].pdf`.
- `proxy.py` — Servidor proxy en Python que reenvía la petición a SURA usando tus cookies de sesión.
- `README.md` — Este archivo.

## Uso

### 1. Ejecutar el proxy

Abre una terminal en la carpeta `OrdenesSURA` y ejecuta:

```bash
python proxy.py
```

Verás: `Proxy corriendo en http://localhost:8000`

### 2. Abrir la app

Abre tu navegador en:

```
http://localhost:8000/index.html
```

### 3. Obtener las cookies de sesión de SURA

1. Inicia sesión en el portal EPS SURA:
   https://login.sura.com/sso/servicelogin.aspx?continueTo=https%3A%2F%2Fportaleps.epssura.com%2FServiciosUnClick%2F&service=epssura

   Usuario: `1043323934`
   Contraseña: `0607`

2. Una vez dentro, abre las Herramientas de Desarrollo (F12).

3. Ve a la pestaña **Red** (Network).

4. Haz cualquier petición al portal (o recarga la página).

5. Busca una petición a `portaleps.epssura.com`, haz clic en ella.

6. En **Cabeceras de solicitud** (Request Headers), busca la línea `Cookie`.

7. Copia el valor completo (ej: `ASP.NET_SessionId=xxx; .ASPXAUTH=yyy; ...`).

8. Pégalo en el campo **Cookies de sesión de SURA** del formulario.

### 4. Llenar los datos de la orden

| Campo | Valor de ejemplo |
|---|---|
| Tipo documento afiliado | `TI` |
| Número documento afiliado | `1043323934` |
| Número solicitud | `285977833` |
| Número autorización | `2264-351252502` |
| Fuente orden | `6` |

### 5. Descargar

Haz clic en **Descargar PDF**. El archivo se guardará como:

```
Orden_No_285977833.pdf
```

## Datos precargados

El formulario viene con los valores de tu ejemplo ya llenados, excepto las cookies que debes pegar tú.

## Endpoint consultado (a través del proxy)

```
POST https://portaleps.epssura.com/TramitesUnClickNet/api/AutorizacionOrdenes/ObtenerOrdenPBS
Content-Type: application/json
```

El campo de respuesta clave es `infoBytesPdfGenerado`, que contiene el PDF codificado en Base64.

---

> **Nota:** Mantén la sesión del portal EPS SURA activa en el navegador mientras usas la app. Las cookies expiran con la sesión.

## Conversión manual (script Python)

Si prefieres guardar primero el texto base64 en un archivo `pdf.txt` y luego convertirlo con Python:

```python
import re
import base64

with open('pdf.txt', 'r') as f:
    contenido = f.read()

match = re.search(r'JVBER[^"]+', contenido)
if match:
    base64_str = match.group(0)
    pdf_bytes = base64.b64decode(base64_str)
    with open('Orden_No_.pdf', 'wb') as f:
        f.write(pdf_bytes)
    print("✅ PDF creado exitosamente!")
else:
    print("❌ No se encontró contenido Base64 válido")
```