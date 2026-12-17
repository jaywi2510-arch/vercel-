# vercel-
proyecto
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Estudio Musical Móvil</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header>
    <h1>Estudio Móvil</h1>
    <span class="badge">Claude + ElevenLabs</span>
  </header>

  <main>
    <!-- PESTAÑA 1: LETRAS -->
    <section id="tab-letras" class="tab active">
      <label>Género / Ritmo</label>
      <select id="genero">
        <option value="Dembow">Dembow</option>
        <option value="Hip Hop Urbano">Hip Hop Urbano</option>
        <option value="Trap Romántico">Trap Romántico</option>
        <option value="Perico Ripiao">Perico Ripiao</option>
        <option value="Reggaetón">Reggaetón</option>
      </select>

      <label>Tono / Vibra</label>
      <input type="text" id="tono" placeholder="Ej: Callejero, motivacional, romántico..." />

      <label>Tema o idea de la canción</label>
      <textarea id="tema" rows="3" placeholder="Dicta o escribe de qué trata el tema..."></textarea>

      <button id="btn-generar-letra" class="btn-primary">Generar Letra con Claude</button>

      <div class="card">
        <div class="card-header">
          <span>Resultado</span>
          <button id="btn-guardar-tema" class="btn-small">Guardar</button>
        </div>
        <textarea id="resultado-letra" rows="12" placeholder="Aquí aparecerá tu letra..."></textarea>
      </div>
    </section>

    <!-- PESTAÑA 2: VOZ -->
    <section id="tab-voz" class="tab">
      <label>Texto para Intro, Tag o Coro hablado</label>
      <textarea id="texto-voz" rows="4" placeholder="Pega aquí la barra, intro o tag de productor..."></textarea>

      <button id="btn-generar-voz" class="btn-primary">Generar Audio (ElevenLabs)</button>

      <div class="card" id="audio-container" style="display:none;">
        <audio id="audio-player" controls style="width:100%;"></audio>
        <a id="btn-descargar-audio" class="btn-secondary" download="voz-estudio.mp3">Descargar MP3</a>
      </div>
    </section>

    <!-- PESTAÑA 3: CATÁLOGO -->
    <section id="tab-catalogo" class="tab">
      <h2>Mis Temas Guardados</h2>
      <div id="lista-catalogo"></div>
    </section>
  </main>

  <nav class="bottom-nav">
    <button class="nav-btn active" data-target="tab-letras">Letras</button>
    <button class="nav-btn" data-target="tab-voz">Cabina Voz</button>
    <button class="nav-btn" data-target="tab-catalogo">Catálogo</button>
  </nav>

  <script src="app.js"></script>
</body>
</html>
// Navegación entre pestañas
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.target).classList.add('active');
    if (btn.dataset.target === 'tab-catalogo') renderCatalogo();
  });
});

// 1. Generar Letra con Claude
document.getElementById('btn-generar-letra').addEventListener('click', async () => {
  const btn = document.getElementById('btn-generar-letra');
  const genero = document.getElementById('genero').value;
  const tono = document.getElementById('tono').value || 'Directo y pegajoso';
  const tema = document.getElementById('tema').value;

  if (!tema.trim()) return alert('Escribe primero el tema o idea.');
  btn.textContent = 'Escribiendo...';
  btn.disabled = true;

  try {
    const res = await fetch('/api/generar-letra', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tema, genero, tono })
    });
    const data = await res.json();
    document.getElementById('resultado-letra').value = data.letra || data.error;
  } catch (e) {
    alert('Error al conectar con el servidor.');
  } finally {
    btn.textContent = 'Generar Letra con Claude';
    btn.disabled = false;
  }
});

// 2. Generar Voz con ElevenLabs
document.getElementById('btn-generar-voz').addEventListener('click', async () => {
  const btn = document.getElementById('btn-generar-voz');
  const texto = document.getElementById('texto-voz').value;

  if (!texto.trim()) return alert('Pega el texto que quieres convertir en voz.');
  btn.textContent = 'Generando audio...';
  btn.disabled = true;

  try {
    const res = await fetch('/api/generar-voz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto })
    });

    if (!res.ok) throw new Error('Falló la generación de audio');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    document.getElementById('audio-player').src = url;
    document.getElementById('btn-descargar-audio').href = url;
    document.getElementById('audio-container').style.display = 'block';
  } catch (e) {
    alert('No se pudo generar el audio. Revisa tu clave de ElevenLabs.');
  } finally {
    btn.textContent = 'Generar Audio (ElevenLabs)';
    btn.disabled = false;
  }
});

// 3. Guardar y ver Catálogo (en el navegador del móvil)
document.getElementById('btn-guardar-tema').addEventListener('click', () => {
  const letra = document.getElementById('resultado-letra').value;
  const genero = document.getElementById('genero').value;
  const tema = document.getElementById('tema').value || 'Sin título';
  if (!letra.trim()) return alert('No hay letra para guardar.');

  const guardados = JSON.parse(localStorage.getItem('mis_temas') || '[]');
  guardados.unshift({ id: Date.now(), tema, genero, letra });
  localStorage.setItem('mis_temas', JSON.stringify(guardados));
  alert('Tema guardado en tu Catálogo.');
});

function renderCatalogo() {
  const cont = document.getElementById('lista-catalogo');
  const guardados = JSON.parse(localStorage.getItem('mis_temas') || '[]');
  if (!guardados.length) {
    cont.innerHTML = '<p style="color:#9ca3af;">Aún no tienes temas guardados.</p>';
    return;
  }
  cont.innerHTML = guardados.map(t => `
    <div class="tema-item">
      <strong>${t.tema}</strong> <span class="badge">${t.genero}</span>
      <pre style="white-space:pre-wrap; font-size:0.85rem; color:#d1d5db; margin-top:8px;">${t.letra.slice(0, 220)}...</pre>
    </div>
  `).join('');
}

* { box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif; }
body {
  margin: 0;
  background: #0d0f14;
  color: #f3f4f6;
  padding-bottom: 80px;
}
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #161922;
  border-bottom: 1px solid #262b38;
}
header h1 { margin: 0; font-size: 1.2rem; }
.badge {
  font-size: 0.7rem;
  background: #7c3aed;
  padding: 4px 8px;
  border-radius: 99px;
}
main { padding: 16px; }
.tab { display: none; }
.tab.active { display: block; }
label { display: block; font-size: 0.85rem; color: #9ca3af; margin: 12px 0 6px; }
input, select, textarea {
  width: 100%;
  padding: 12px;
  background: #161922;
  border: 1px solid #2c3242;
  border-radius: 10px;
  color: #fff;
  font-size: 1rem;
}
.btn-primary {
  width: 100%;
  margin-top: 14px;
  padding: 14px;
  background: #7c3aed;
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
}
.btn-secondary {
  display: block;
  text-align: center;
  margin-top: 12px;
  padding: 12px;
  background: #10b981;
  color: #0d0f14;
  text-decoration: none;
  border-radius: 10px;
  font-weight: 600;
}
.btn-small {
  background: #2c3242;
  color: #fff;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
}
.card {
  margin-top: 16px;
  background: #161922;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid #262b38;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.tema-item {
  background: #161922;
  padding: 12px;
  border-radius: 10px;
  margin-bottom: 10px;
  border: 1px solid #262b38;
}
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  background: #161922;
  border-top: 1px solid #262b38;
}
.nav-btn {
  flex: 1;
  padding: 16px 8px;
  background: transparent;
  color: #9ca3af;
  border: none;
  font-size: 0.9rem;
  font-weight: 600;
}
.nav-btn.active { color: #a78bfa; border-top: 2px solid #7c3aed; }
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { texto, voiceId } = req.body;
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const selectedVoice = voiceId || process.env.ELEVENLABS_VOICE_ID || 'JBFqnCBsd6RMkjVDRZzb';

  if (!apiKey) {
    return res.status(500).json({ error: 'Falta ELEVENLABS_API_KEY en el servidor' });
  }

  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${selectedVoice}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey
      },
      body: JSON.stringify({
        text: texto,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.75
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: errText });
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader('Content-Type', 'audio/mpeg');
    res.status(200).send(buffer);
  } catch (error) {
    res.status(500).json({ error: 'Error conectando con ElevenLabs', detalle: error.message });
  }
}

