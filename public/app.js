const navButtons = document.querySelectorAll('.nav-btn');
const tabs = document.querySelectorAll('.tab');

navButtons.forEach((button) => {
  button.addEventListener('click', () => {
    navButtons.forEach((item) => {
      item.classList.remove('active');
      item.removeAttribute('aria-current');
    });
    tabs.forEach((tab) => tab.classList.remove('active'));

    button.classList.add('active');
    button.setAttribute('aria-current', 'page');
    document.getElementById(button.dataset.target).classList.add('active');
    if (button.dataset.target === 'tab-catalogo') renderCatalogo();
  });
});

function setStatus(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle('error', isError);
}

async function readError(response, fallback) {
  try {
    const data = await response.json();
    return data.error || fallback;
  } catch {
    return fallback;
  }
}

document.getElementById('btn-generar-letra').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  const status = document.getElementById('estado-letra');
  const tema = document.getElementById('tema').value.trim();
  const genero = document.getElementById('genero').value;
  const tono = document.getElementById('tono').value.trim() || 'Directo y pegajoso';

  if (!tema) {
    setStatus(status, 'Escribe primero el tema o idea.', true);
    return;
  }

  button.disabled = true;
  button.textContent = 'Escribiendo...';
  setStatus(status, '');

  try {
    const response = await fetch('/api/generar-letra', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tema, genero, tono })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'No se pudo generar la letra.');
    document.getElementById('resultado-letra').value = data.letra;
    setStatus(status, 'Letra generada.');
  } catch (error) {
    setStatus(status, error.message || 'Error al conectar con el servidor.', true);
  } finally {
    button.disabled = false;
    button.textContent = 'Generar Letra con Claude';
  }
});

document.getElementById('btn-generar-voz').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  const status = document.getElementById('estado-voz');
  const texto = document.getElementById('texto-voz').value.trim();

  if (!texto) {
    setStatus(status, 'Pega el texto que quieres convertir en voz.', true);
    return;
  }

  button.disabled = true;
  button.textContent = 'Generando audio...';
  setStatus(status, '');

  try {
    const response = await fetch('/api/generar-voz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto })
    });
    if (!response.ok) {
      throw new Error(await readError(response, 'No se pudo generar el audio.'));
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const player = document.getElementById('audio-player');
    const download = document.getElementById('btn-descargar-audio');
    if (player.dataset.objectUrl) URL.revokeObjectURL(player.dataset.objectUrl);
    player.dataset.objectUrl = url;
    player.src = url;
    download.href = url;
    document.getElementById('audio-container').hidden = false;
    setStatus(status, 'Audio generado.');
  } catch (error) {
    setStatus(status, error.message || 'No se pudo generar el audio.', true);
  } finally {
    button.disabled = false;
    button.textContent = 'Generar Audio (ElevenLabs)';
  }
});

document.getElementById('btn-guardar-tema').addEventListener('click', () => {
  const letra = document.getElementById('resultado-letra').value.trim();
  const status = document.getElementById('estado-letra');
  if (!letra) {
    setStatus(status, 'No hay letra para guardar.', true);
    return;
  }

  try {
    const guardados = JSON.parse(localStorage.getItem('mis_temas') || '[]');
    if (!Array.isArray(guardados)) throw new Error('Formato de catálogo inválido.');
    guardados.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      tema: document.getElementById('tema').value.trim() || 'Sin título',
      genero: document.getElementById('genero').value,
      letra
    });
    localStorage.setItem('mis_temas', JSON.stringify(guardados));
    setStatus(status, 'Tema guardado en tu catálogo.');
  } catch {
    setStatus(status, 'No se pudo guardar el tema en este dispositivo.', true);
  }
});

function renderCatalogo() {
  const container = document.getElementById('lista-catalogo');
  container.replaceChildren();

  let guardados;
  try {
    guardados = JSON.parse(localStorage.getItem('mis_temas') || '[]');
    if (!Array.isArray(guardados)) throw new Error('Formato de catálogo inválido.');
  } catch {
    const message = document.createElement('p');
    message.className = 'empty-state';
    message.textContent = 'No se pudo leer el catálogo guardado en este dispositivo.';
    container.append(message);
    return;
  }

  if (!guardados.length) {
    const message = document.createElement('p');
    message.className = 'empty-state';
    message.textContent = 'Aún no tienes temas guardados.';
    container.append(message);
    return;
  }

  guardados.forEach((tema) => {
    const item = document.createElement('article');
    item.className = 'tema-item';

    const title = document.createElement('strong');
    title.textContent = tema.tema || 'Sin título';
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = tema.genero || 'Sin género';
    const lyrics = document.createElement('pre');
    lyrics.textContent = `${(tema.letra || '').slice(0, 220)}${tema.letra?.length > 220 ? '...' : ''}`;

    item.append(title, badge, lyrics);
    container.append(item);
  });
}
