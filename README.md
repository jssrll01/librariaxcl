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

## Add a book
Copy `public/library/books/_template` to a new folder, edit `book.json`, add `.txt` pages in `pages/`, and an optional `assets/cover.jpg`. Push to publish.

## Features
- Search titles and the text inside every page.
- Reading progress, contents, bookmarks, favorites and page notes.
- Listen to a page with your device's voice. Swipe or use arrow keys to turn pages.
- Export and restore your shelf as a JSON file.

## Storage limits
Favorites, notes and progress are stored in this browser's IndexedDB.
Clearing site data deletes them, so export a backup now and then.
