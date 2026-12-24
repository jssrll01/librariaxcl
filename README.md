# librariaxcl

Libraria is a personal digital library for writing, organizing and reading your own books. It runs fully in the browser.

## Install and run
    npm install
    npm run dev
Open http://localhost:5173/librariaxcl/

## Build and preview
    npm run build
    npm run preview

## Deploy
In the GitHub repository, set Settings > Pages > Source to "GitHub Actions". Every push to main then deploys.

## Use
- Create a book, open Pages, and add pages. Writing saves automatically.
- Read a book, bookmark pages, and continue where you stopped.
- Use "Import and export" to back up or restore your library as JSON.

## Storage limits
Books are stored in this browser's IndexedDB. The "folders" are virtual records, not real directories.
Clearing site data or removing the browser deletes them, so back up often.
