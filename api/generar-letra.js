const MAX_FIELD_LENGTH = 2000;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { tema, genero, tono } = req.body || {};
  if (
    typeof tema !== 'string' || !tema.trim() ||
    typeof genero !== 'string' || !genero.trim() ||
    typeof tono !== 'string' || !tono.trim() ||
    tema.length > MAX_FIELD_LENGTH ||
    genero.length > MAX_FIELD_LENGTH ||
    tono.length > MAX_FIELD_LENGTH
  ) {
    return res.status(400).json({ error: 'Tema, género y tono son obligatorios y deben tener menos de 2000 caracteres.' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Falta ANTHROPIC_API_KEY en el servidor.' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514',
        max_tokens: 1200,
        system: 'Eres un compositor creativo. Escribe letras originales en español, evita imitar a artistas existentes y estructura la canción con secciones claras.',
        messages: [{
          role: 'user',
          content: `Escribe una letra original para una canción de ${genero}. Tema: ${tema}. Tono: ${tono}. Incluye versos y un coro memorable.`
        }]
      })
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      return res.status(response.status).json({
        error: error.error?.message || 'Error al generar la letra con Anthropic.'
      });
    }

    const data = await response.json();
    const letra = data.content?.filter((item) => item.type === 'text').map((item) => item.text).join('\n').trim();
    if (!letra) {
      return res.status(502).json({ error: 'Anthropic devolvió una respuesta vacía.' });
    }
    return res.status(200).json({ letra });
  } catch {
    return res.status(502).json({ error: 'Error conectando con Anthropic.' });
  }
}
