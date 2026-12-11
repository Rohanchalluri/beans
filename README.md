# beans

A site for daily use. Everyday file, text and dev tools that run fully in the browser, so nothing you open ever gets uploaded anywhere.

I built this because I kept using random online converters for things like merging PDFs or compressing photos, and didn't love handing personal documents to some server I know nothing about.

## What's in it

- **Images**: photo editor, compressor, format converter
- **PDF**: merge, split, compress
- **Data**: CSV viewer/editor with sort, search and export
- **Dev**: JSON formatter, Base64, URL encoding, UUIDs, timestamps
- **Text**: word counter, case converter
- **Security**: password generator, hashes
- **Other**: unit converter, zip/unzip

Plus search (Ctrl+K), favorites, recently used, dark mode, and it works offline once loaded. Favorites and history are kept in localStorage only.

## Running it

```bash
npm install
npm run dev
```

`npm run build` outputs a static site to `dist/`. Pushing to `main` deploys it to GitHub Pages.

## Stack

React + TypeScript + Vite. pdf-lib and pdf.js for PDFs, JSZip, Papa Parse, browser-image-compression. Everything else is plain browser APIs (canvas, Web Crypto, File API).

## Adding a tool

1. Make a component in `src/tools/`
2. Register it in `src/registry.ts`

That's it, it shows up in search and its category automatically.
