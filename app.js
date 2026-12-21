// En local se usa proxy.py; en GitHub Pages se usa el Worker de Cloudflare.
const WORKER_URL = 'https://ordenes-sura-proxy.ordenessura.workers.dev';
const API_URL = location.hostname === 'localhost' || location.hostname === '127.0.0.1'
  ? 'http://localhost:8000/api/orden'
  : WORKER_URL;

function leerOrden() {
  return {
    tipoDocumentoAfiliado: document.getElementById('tipoDocumentoAfiliado').value.trim(),
    numeroDocumentoAfiliado: document.getElementById('numeroDocumentoAfiliado').value.trim(),
    numeroSolicitud: document.getElementById('numeroSolicitud').value.trim(),
    numeroAutorizacion: document.getElementById('numeroAutorizacion').value.trim(),
    fuenteOrden: document.getElementById('fuenteOrden').value.trim(),
  };
}

function mostrarResultado(texto, tipo) {
  const resultado = document.getElementById('resultado');
  resultado.textContent = texto;
  resultado.className = `resultado ${tipo}`;
  resultado.style.display = 'block';
}

// Marcador que se ejecuta en la pestaña de portaleps.epssura.com y usa su sesión.
function crearMarcador(body, nombreArchivo) {
  return (
    'javascript:(()=>{const b=' + JSON.stringify(body) +
    ',u="https://portaleps.epssura.com/TramitesUnClickNet/api/AutorizacionOrdenes/ObtenerOrdenPBS";' +
    'fetch(u,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)})' +
    '.then(async r=>{if(!r.ok)throw Error("SURA respondio "+r.status);const d=await r.json();' +
    'if(!d.infoBytesPdfGenerado)throw Error("Sin PDF en la respuesta");' +
    'const s=atob(d.infoBytesPdfGenerado),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);' +
    'const l=document.createElement("a");l.href=URL.createObjectURL(new Blob([a],{type:"application/pdf"}));' +
    'l.download=' + JSON.stringify(nombreArchivo) +
    ';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(l.href),1000)})' +
    '.catch(e=>alert("No se pudo descargar: "+e.message))})()'
  );
}

async function copiarAlPortapapeles(texto) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(texto);
    return;
  }
  const area = document.createElement('textarea');
  area.value = texto;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const copiado = document.execCommand('copy');
  area.remove();
  if (!copiado) throw new Error('El navegador no permitió copiar al portapapeles.');
}

document.getElementById('btnMarcador').addEventListener('click', async function () {
  const form = document.getElementById('formOrden');
  if (!form.reportValidity()) return;

  const body = leerOrden();
  const nombreArchivo = `Orden_No_${body.numeroAutorizacion || 'PDF'}.pdf`;
  try {
    await copiarAlPortapapeles(crearMarcador(body, nombreArchivo));
    mostrarResultado(
      'Marcador copiado. Pégalo como URL de un marcador y úsalo en la pestaña de EPS SURA con la sesión abierta.',
      'exito'
    );
  } catch (err) {
    mostrarResultado(`Error: ${err.message}`, 'error');
  }
});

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
    const body = {
      ...leerOrden(),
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