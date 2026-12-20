// Proxy en Cloudflare Worker: reenvía la petición a SURA con las cookies de sesión.
// Equivale a proxy.py pero corre en el edge (GitHub Pages solo sirve estáticos).

const SURA_URL =
  "https://portaleps.epssura.com/TramitesUnClickNet/api/AutorizacionOrdenes/ObtenerOrdenPBS";

const CAMPOS = [
  "tipoDocumentoAfiliado",
  "numeroDocumentoAfiliado",
  "numeroSolicitud",
  "numeroAutorizacion",
  "fuenteOrden",
];

const ORIGENES_PERMITIDOS = [
  "https://jzgapps.github.io",
  "http://localhost:8000",
];

function cors(origin) {
  const permitido = ORIGENES_PERMITIDOS.includes(origin) ? origin : ORIGENES_PERMITIDOS[0];
  return {
    "Access-Control-Allow-Origin": permitido,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  };
}

export default {
  async fetch(request) {
    const headers = cors(request.headers.get("Origin") || "");

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Método no permitido" }),
        { status: 405, headers: { ...headers, "Content-Type": "application/json" } }
      );
    }

    try {
      const data = await request.json();
      const cookies = String(data.cookies || "").trim();
      const body = {};
      for (const campo of CAMPOS) body[campo] = String(data[campo] || "").trim();

      const resp = await fetch(SURA_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "Accept-Encoding": "identity",
          Cookie: cookies,
          Origin: "https://portaleps.epssura.com",
          Referer: "https://portaleps.epssura.com/ServiciosUnClick/",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        },
        body: JSON.stringify(body),
      });

      const texto = await resp.text();
      return new Response(texto, {
        status: resp.status,
        headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ error: `No se pudo contactar SURA: ${err.message}` }),
        { status: 502, headers: { ...headers, "Content-Type": "application/json" } }
      );
    }
  },
};
