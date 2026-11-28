# Bookbing Tools

Bookbing Tools is a small web app for people who enjoy binding their own books. The idea is to bring two practical bookbinding tools together in one place.

## Features

### PDF & Booklet

- Create, merge and edit PDFs
- Reorder, rotate, remove and add pages
- Create print-ready booklets with custom signatures
- Preview and export PDFs

### Cover Board Calculator

- Calculate cover board and spine dimensions
- Account for board thickness, squares and hinge gaps
- Display measurements in a diagram and cutting list

The interface is designed to be simple and easy to use, with a pastel lavender color scheme. PDF processing is intended to happen locally in the browser, keeping files on your device.

## GitHub Pages

In repository Settings → Pages, select **GitHub Actions** as the source. Push
the deployment workflow to `main` to build and publish the site automatically.
The workflow builds for `/Bookbinding-Tools/`; change `VITE_BASE_PATH` in
`.github/workflows/pages.yml` if the repository name changes. Routes use URL
fragments (for example `/#/booklet`) so direct links and refreshes work on
GitHub Pages. PDF files are processed in the browser, not uploaded.

## Tech Stack

React, TypeScript, Vite, Tailwind CSS and shadcn/ui. PDF processing and previews will use pdf-lib and PDF.js.
