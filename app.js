// En local se usa proxy.py; en GitHub Pages se usa el Worker de Cloudflare.
const WORKER_URL = 'https://ordenes-sura-proxy.ordenessura.workers.dev';
const API_URL = location.hostname === 'localhost' || location.hostname === '127.0.0.1'
  ? 'http://localhost:8000/api/orden'
  : WORKER_URL;

document.getElementById('formOrden').addEventListener('submit', async function (e) {
  e.preventDefault();

  const btn = document.getElementById('btnDescargar');
  const resultado = document.getElementById('resultado');
  resultado.style.display = 'none';
  resultado.className = 'resultado';

  const btnLabel = document.getElementById('btn-label');
  btn.disabled = true;
  btnLabel.textContent = 'Descargando...';

  try {
    const numeroSolicitud = document.getElementById('numeroSolicitud').value.trim();

    const body = {
      tipoDocumentoAfiliado: document.getElementById('tipoDocumentoAfiliado').value.trim(),
      numeroDocumentoAfiliado: document.getElementById('numeroDocumentoAfiliado').value.trim(),
      numeroSolicitud: numeroSolicitud,
      numeroAutorizacion: document.getElementById('numeroAutorizacion').value.trim(),
      fuenteOrden: document.getElementById('fuenteOrden').value.trim(),
      cookies: document.getElementById('cookies').value.trim(),
    };

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(`Error ${response.status}: ${errData.error || response.statusText}`);
    }

    const data = await response.json();

    if (!data || !data.infoBytesPdfGenerado) {
      throw new Error('No se recibió el campo infoBytesPdfGenerado en la respuesta.');
    }

    // Decodificar Base64 y crear blob PDF
    const base64 = data.infoBytesPdfGenerado;
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });

    // Descargar con nombre: Orden_No_[NumeroAutorizacion].pdf (conserva los guiones)
    const numeroAutorizacion = document.getElementById('numeroAutorizacion').value.trim();
    const nombreArchivo = `Orden_No_${numeroAutorizacion || 'PDF'}.pdf`;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nombreArchivo;
    link.click();
    URL.revokeObjectURL(url);

    resultado.textContent = `PDF descargado: ${nombreArchivo}`;
    resultado.className = 'resultado exito';
    resultado.style.display = 'block';
  } catch (err) {
    let msg = err.message;
    if (err.name === 'TypeError' && msg.includes('fetch')) {
      msg = location.hostname === 'localhost' || location.hostname === '127.0.0.1'
        ? 'No se pudo conectar al proxy. Ejecuta `python proxy.py` en http://localhost:8000'
        : 'No se pudo conectar al Worker de Cloudflare. Verifica WORKER_URL en app.js';
    }
    resultado.textContent = `Error: ${msg}`;
    resultado.className = 'resultado error';
    resultado.style.display = 'block';
  } finally {
    btn.disabled = false;
    btnLabel.textContent = 'Descargar PDF';
  }
});