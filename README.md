# Photo Gallery

An Angular 22 photo library with an infinite random feed and persistent favorites.

**Live demo:** [cheerful-heliotrope-391729.netlify.app](https://cheerful-heliotrope-391729.netlify.app/)

- `/` — scroll through random photos and select one to save it.
- `/favorites` — view every saved photo.
- `/photos/:id` — view one photo and add or remove it from favorites.

## Run locally

Prerequisites:

- Node.js 20.19+, 22.12+, or 24+
- npm, included with Node.js

From the project root, install the locked dependency versions and start the development server:

```bash
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200). The development server reloads after source
changes. No API key, environment file, or backend is required.

## Quality checks

```bash
npm test          # Vitest unit tests
npm run build     # strict production build
npm run format:check
```

The deployable browser files are written to `dist/photo-gallery/browser`.

## Netlify

The repository includes `netlify.toml`, so a repository-based Netlify site can use the detected build
settings without additional configuration. For a manual deployment, run `npm run build` and upload
the contents of `dist/photo-gallery/browser` rather than the parent `dist` directory.

The generated artifact includes a `_redirects` fallback so Angular routes such as `/favorites` and
`/photos/:id` resolve to `index.html` when opened or refreshed directly.

### Why this is not an Nx workspace

I considered Nx to better represent a larger production monorepo through project boundaries,
affected commands, and computation caching. I did not go for it because this repository has
one small application and no shared libraries; the extra workspace configuration would not demonstrate
a real boundary or scaling need. Nx would become appropriate once multiple applications or reusable
libraries share the repository.
