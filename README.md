# Bookbing Tools

Bookbing Tools is a small web app for people who enjoy binding their own books. The idea is to bring two practical bookbinding tools together in one place.

**Open the app:** [larimei.github.io/Bookbinding-Tools](https://larimei.github.io/Bookbinding-Tools/) (available once the GitHub Pages deployment succeeds).

- [PDF Studio](https://larimei.github.io/Bookbinding-Tools/#/booklet)
- [Cover calculator](https://larimei.github.io/Bookbinding-Tools/#/cover-calculator)

## Features

### PDF & Booklet

- Import and edit a PDF locally
- Reorder, rotate, remove and add pages
- Create print-ready booklets with custom signatures
- Preview and export PDFs

### Cover Board Calculator

- Calculate cover board and spine dimensions
- Account for board thickness, squares and hinge gaps
- Display measurements in a diagram and download them as a PDF

The interface is designed to be simple and easy to use, with a pastel lavender color scheme. PDF processing happens locally in the browser, keeping files on your device.

## GitHub Pages

In repository Settings → Pages, select **GitHub Actions** as the source. Push
the deployment workflow to `main` to build and publish the site automatically.
The workflow builds for `/Bookbinding-Tools/`; change `VITE_BASE_PATH` in
`.github/workflows/pages.yml` if the repository name changes. Routes use URL
fragments (for example `/#/booklet`) so direct links and refreshes work on
GitHub Pages. Check the **Actions** tab for deployment status and errors.

## Tech Stack

React, TypeScript, Vite, Tailwind CSS and shadcn/ui. PDF processing and previews use pdf-lib and PDF.js.
