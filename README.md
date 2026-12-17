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

