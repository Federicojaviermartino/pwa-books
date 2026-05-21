# PWA Books

Aplicación lista-detalle de libros desarrollada en **Angular 19** y transformada en **PWA**. Consume la API pública [OpenLibrary](https://openlibrary.org/developers/api).

## Stack

- Angular 19 standalone components
- Angular Material (cards, tabla, button-toggle, spinner, tabs, expansion-panel, progress-bar, slider, chips)
- Nuevo control flow (`@if`, `@for`)
- Service Worker (`@angular/service-worker`)
- Animaciones (`@angular/animations`)

## Características

- Home con buscador y toggle **cards / tabla** (Angular Material).
- Spinner mientras se carga la respuesta.
- Animación stagger en la aparición de la lista.
- Detalle con botón **Volver**, botón **Mostrar detalles** y `MatTabGroup` + `MatExpansionPanel` + `MatProgressBar` + `MatSlider`.
- Componentes base reutilizables: `BookCardComponent` y `BookGridComponent`.
- Traducción automática de descripciones al español mediante MyMemory cuando OpenLibrary no las devuelve ya traducidas.

## PWA

- Manifest configurado con nombre, icons (8 tamaños), `theme_color`, `display: standalone`, `start_url`.
- Service worker con cuatro `dataGroups` de cache:
  - `openlibrary-search` → estrategia *freshness* (1h, 50 entradas).
  - `openlibrary-works` → estrategia *performance* (7d, 100 entradas).
  - `openlibrary-covers` → estrategia *performance* (30d, 200 entradas).
  - `mymemory-translation` → estrategia *performance* (30d, 500 entradas).
- `assetGroups` con prefetch de la shell e icons en lazy.

## Comandos

```bash
npm install
npm start             # ng serve, http://localhost:4200
npm run build         # build de producción a dist/pwa-books/browser
```

> Nota: el service worker **solo** se registra en la build de producción. Para probarlo en local, servir el dist:
>
> ```bash
> npx http-server dist/pwa-books/browser -p 8080
> ```

## Despliegue en Netlify

El archivo `netlify.toml` ya está configurado:

```toml
[build]
  command = "npm ci && npm run build -- --configuration production"
  publish = "dist/pwa-books/browser"
```

Opciones:

1. **Drag & drop**: arrastrar la carpeta `dist/pwa-books/browser` a <https://app.netlify.com/drop>.
2. **Git**: conectar este repositorio en Netlify y se buildea automáticamente.
