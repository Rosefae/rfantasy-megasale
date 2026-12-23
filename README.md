# rfantasy-megasale

Page listing all the books for the r/fantasy MegaSale because Reddit posts have limits, and Google Sheets is not a good browsing experience.

`nvm use 26`, `npm start`, and `localhost:8080`

## To-dos for 2026

### Architecture / Optimization

- [x] Render cards after randomizing
- [ ] Fix lazy-load to actually be lazy (be sure to test on iOS!)

### UI Changes

- [x] Tags for awards, r/fantasy bingo
- [x] itch.io as its own storefront instead of direct sale link
- [x] Update footer to say "Listing page coded by 🖐️" or similar
- [x] Move Amazon links to below wide (both book card and filter)
- [ ] Make the search more forgiving of spaces / punctuation (nice to have) (look for fuzzy search libraries/packages?) -- Stretch goal / nice to have
- [ ] Check if the ugly white square can be removed / reduced now that we're no longer pulling images from Amazon

## To-dos for 2027

- [ ] Improved data sanitization from CSV files (check if URLs are in URL format, etc)

### Modernize Codebase

- [ ] Fresh update/install of 11ty and other node packages
- [ ] Update `.elevety.js` to be ESM instead of CommonJS
- [ ] Abandoning SCSS/gulp in favor of modern nested CSS

## Scripts

- `npm run serve`: Runs `eleventy --serve`. Compiles templates in `src` into `dist`, as well as copying over `_assets` and `_scripts` as-is. Also watches and serves the site to `localhost:8080`.
- `npm run once`: Compiles templates and copies over `_assets` and `_scripts` once.
- `npm run scss`: Runs `gulp`. Watches `src/_styles` and compiles `styles.scss` into `dist/_styles`.
- `npm run oncescss`: Compiles SCSS files once.
- `npm run prodscss`: Compiles SCSS files once without sourcemap.
- `npm start`: Runs `serve` and `scss` concurrently.

## File structure

```
src/
|- _assets/
|- _data/
|- _scripts/
|- _styles/
   |- _normalize.scss
   |- styles.scss
|- index.liquid
```
