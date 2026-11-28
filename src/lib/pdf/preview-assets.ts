const assets = import.meta.glob<string>(
  "/node_modules/pdfjs-dist/{cmaps,standard_fonts,wasm}/*.{bcmap,pfb,ttf,wasm}",
  { eager: true, import: "default", query: "?url&no-inline" },
);
const folders: Record<string, string> = {
  cMapUrl: "cmaps",
  standardFontDataUrl: "standard_fonts",
  wasmUrl: "wasm",
};

// PDF.js asks for these resources by their original names. Vite serves the
// corresponding local assets (with hashed names in the production build).
export class LocalPdfAssets {
  async fetch({ kind, filename }: { kind: string; filename: string }) {
    const url = assets[`/node_modules/pdfjs-dist/${folders[kind]}/${filename}`];
    if (!url) throw new Error("Unbekannte PDF-Vorschauressource.");
    const response = await fetch(url);
    if (!response.ok)
      throw new Error("PDF-Vorschauressource konnte nicht geladen werden.");
    return new Uint8Array(await response.arrayBuffer());
  }
}
