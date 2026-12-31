# Portfolio profesional — Pía Borgoglio

Portfolio personal de desarrollo Full Stack: proyectos, casos técnicos, experiencia y demostración interactiva. Las ilustraciones y la demo de SOS utilizan datos ficticios y no están conectadas al sistema real.

## Estructura

- `dist/`: sitio estático (HTML, CSS, JavaScript y recursos visuales).
- `netlify.toml`: configuración para publicar el directorio `dist` en Netlify, sin paso de compilación.

## Desarrollo local

```bash
python -m http.server 8000 --directory dist
```

Abrir `http://localhost:8000`.

## Bilingual portfolio

- Spanish: `dist/index.html` (canonical source).
- English: `dist/en/index.html` (generated from the Spanish page).
- Public CV downloads: `dist/cv/` (Spanish and English PDFs, with professional contact email).
- The language selector preserves the section anchor; project videos, galleries and technical cases remain available in expandable sections.

To update the English version after changing the Spanish page, maintain the phrase and accessibility-label mappings in `tools/translations.json` and run:

```bash
pip install -r tools/requirements.txt
python tools/build_english.py
```

## Responsive and functional QA

```bash
python -m playwright install chromium
python tools/qa_portfolio.py
```

The smoke-test suite serves the static site locally and exercises both languages at six viewport sizes (320, 390, 430, 768, 1024 and 1440 px). It verifies navigation, collapsible sections, hash links, the interactive simulation, layout overflow, JavaScript errors and both PDF resources. Screenshots are written to the local `qa/` folder. Set `PORTFOLIO_URL` to test a deployed site, or `CHROMIUM_PATH` to use an existing Chromium executable.

