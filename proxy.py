#!/usr/bin/env python3
"""
Proxy local para descargar ordenes de EPS SURA.

Sirve la SPA (index.html, app.js, styles.css) y reenvia POST /api/orden al
endpoint de SURA anadiendo las cookies de sesion que pase el navegador.

Uso:
    python proxy.py
    Abrir http://localhost:8000
"""

import json
import os
import http.server
import urllib.request
import urllib.error

PORT = 8000
SURA_URL = (
    "https://portaleps.epssura.com/"
    "TramitesUnClickNet/api/AutorizacionOrdenes/ObtenerOrdenPBS"
)
DIRECTORIO = os.path.dirname(os.path.abspath(__file__))

# Campos que el navegador envia y que SI se reenvian a SURA.
CAMPOS_SURA = (
    "tipoDocumentoAfiliado",
    "numeroDocumentoAfiliado",
    "numeroSolicitud",
    "numeroAutorizacion",
    "fuenteOrden",
)


class ProxyHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORIO, **kwargs)

    def do_GET(self):
        if self.path in ("/", "/index.html"):
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        if self.path != "/api/orden":
            self._json(404, {"error": "Ruta no encontrada"})
            return

        try:
            length = int(self.headers.get("Content-Length", 0))
            payload = json.loads(self.rfile.read(length) or b"{}")
        except (ValueError, json.JSONDecodeError):
            self._json(400, {"error": "Body JSON invalido"})
            return

        # Las cookies vienen en el body (el navegador no manda las de SURA
        # a localhost). Si no, se usan las cookies del propio proxy.
        cookies = (payload.get("cookies") or "").strip() or self.headers.get(
            "Cookie", ""
        )
        body = {campo: str(payload.get(campo, "") or "").strip() for campo in CAMPOS_SURA}

        requisito = urllib.request.Request(
            SURA_URL,
            data=json.dumps(body).encode("utf-8"),
            method="POST",
            headers={
                "Content-Type": "application/json",
                "Accept": "application/json",
                # Sin esto SURA responde gzip y urllib no lo descomprime.
                "Accept-Encoding": "identity",
                "Cookie": cookies,
                "Origin": "https://portaleps.epssura.com",
                "Referer": "https://portaleps.epssura.com/ServiciosUnClick/",
                "User-Agent": (
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                    "AppleWebKit/537.36 (KHTML, like Gecko) "
                    "Chrome/131.0.0.0 Safari/537.36"
                ),
            },
        )

        try:
            with urllib.request.urlopen(requisito, timeout=30) as resp:
                datos = resp.read()
            self._json(200, datos)
        except urllib.error.HTTPError as e:
            detalle = e.read()[:1000]
            self._json(e.code, {
                "error": f"SURA respondio {e.code} {e.reason}",
                "detalle": detalle.decode("utf-8", errors="replace"),
            })
        except Exception as e:
            self._json(502, {"error": f"No se pudo contactar SURA: {e}"})

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def _json(self, codigo, contenido):
        if isinstance(contenido, (bytes, bytearray)):
            cuerpo, tipo = contenido, "application/json"
        else:
            cuerpo = json.dumps(contenido, ensure_ascii=False).encode("utf-8")
            tipo = "application/json; charset=utf-8"
        self.send_response(codigo)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(cuerpo)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(cuerpo)

    def log_message(self, formato, *args):
        # Solo lo que realmente importa: el resultado de cada pedido.
        print(f"{self.command} {self.path} -> {args[-1] if args else ''}")


if __name__ == "__main__":
    server = http.server.ThreadingHTTPServer(("0.0.0.0", PORT), ProxyHandler)
    print(f"Proxy corriendo en http://localhost:{PORT}")
    print("Abre esa URL en tu navegador. Ctrl+C para detener.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nDetenido.")
    finally:
        server.server_close()