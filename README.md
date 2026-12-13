# Orbit Fit site

Public product homepage and illustrated icon library for Orbit Fit. The catalog is designed to be consumed by the browser and iPhone app in a future integration.

## Structure

- `site/` contains the homepage, real app screenshot, brand assets, shared styles and searchable gallery.
- `artwork/` contains publishable full-size transparent WebPs. `catalog.json` holds the editable metadata and permanent gallery numbers. Existing app IDs and optical offsets carry over.
- `scripts/` imports artwork, builds the distributable site, and prepares a local Pages release.
- `dist/` is generated. The public API lives at `catalog/v1/catalog.json` under the deployed site. Resolve the thumbnail and image paths relative to that manifest.

## Local development

Use Node 22+, ImageMagick 7 (`magick`), and Python 3 for the preview server, and rsync for preparing Pages releases. From the repository root:

```sh
npm run build
npm run preview
```

Open http://127.0.0.1:8783/ or visit /icons/ for the gallery. The source catalog and the public manifest have different roles. Always preview the built site.

## Artwork

```sh
npm run icon:import -- ./new-art.png "Goblet squat" strength
npm run build
```

Types are strength, timed, equipment and muscle. The importer accepts transparent PNG or WebP, calculates optical offsets, and assigns the next number. Review the result at gallery size. To revise existing artwork, keep its ID and number, replace its WebP and update its offsets as needed. Retire a listing by marking it retired in the source catalog. Preserve its row and number. The build hashes images and thumbnails and generates a revision from the complete public catalog.

## Release to GitHub Pages

The source remote is `git@github.com:cengebretson/orbit-fit-site.git`. For the first release, push the committed source with `git push -u origin main`. With a clean source checkout and an up-to-date origin, run:

```sh
git fetch origin
npm run pages:prepare
git push -u origin gh-pages
```

The prepare command creates a local gh-pages commit in an ignored .pages worktree. It never pushes. The first release creates the branch. For later releases, fast-forward an existing local gh-pages branch to origin/gh-pages before preparing if another maintainer published changes. Prior content-addressed assets stay available to older clients.

In GitHub Settings → Pages, select **Deploy from a branch**, **gh-pages**, **/(root)**. The expected project URL is https://cengebretson.github.io/orbit-fit-site/. Check the homepage, gallery search, and catalog/v1/catalog.json there after deployment. Verify public cross-origin access from the app before shipping the client integration.
