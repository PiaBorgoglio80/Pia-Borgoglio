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
