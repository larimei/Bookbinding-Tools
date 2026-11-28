import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";
import { readFileSync, readdirSync } from "node:fs";

const pdfJsRoot = new URL("./node_modules/pdfjs-dist/", import.meta.url);

// https://vite.dev/config/
export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "pdf-license-notices",
      apply: "build",
      generateBundle() {
        const licenses = ["LICENSE", "cmaps/LICENSE"];
        for (const folder of ["standard_fonts", "wasm"]) {
          for (const filename of readdirSync(
            new URL(`${folder}/`, pdfJsRoot),
          )) {
            if (filename.startsWith("LICENSE_"))
              licenses.push(`${folder}/${filename}`);
          }
        }
        const notices = licenses.map(
          (path) =>
            `pdfjs-dist/${path}\n\n${readFileSync(new URL(path, pdfJsRoot), "utf8")}`,
        );
        notices.push(
          `pdf-lib/LICENSE.md\n\n${readFileSync(new URL("./node_modules/pdf-lib/LICENSE.md", import.meta.url), "utf8")}`,
        );
        this.emitFile({
          type: "asset",
          fileName: "pdf-licenses.txt",
          source: notices.join("\n\n"),
        });
      },
    },
    {
      name: "font-license-notices",
      apply: "build",
      generateBundle() {
        for (const name of ["fraunces-OFL.txt", "inter-OFL.txt"]) {
          const url = new URL(
            `./design-system/bookbinding-tools/fonts/${name}`,
            import.meta.url,
          );
          this.emitFile({ type: "asset", fileName: name, source: readFileSync(url) });
        }
      },
    },
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
