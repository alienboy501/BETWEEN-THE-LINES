# BETWEEN THE LINES

A cinematic, interactive Christmas friendship experience built with HTML, CSS, and vanilla JavaScript.

## Project files

- `index.html` — website entry point.
- `css/style.css` — presentation and responsive layouts.
- `js/content.js` — editable story and personalization content.
- `js/script.js` — interactions and chapter transitions.

There are no build steps, package dependencies, external images, or downloaded fonts. The artwork is CSS and inline SVG; typography uses system-font fallbacks.

## Personalize the experience

Edit `js/content.js` to replace the bracketed placeholders with your own content. Keep `index.html`, `css/style.css`, and `js/script.js` at their current relative paths.

## Preview locally

Open `index.html` in a browser, or serve this folder with any static-file server. No backend is required.

## Deploy with GitHub Pages

1. Review your working tree and replace any personalization placeholders in `js/content.js`.
2. From the repository root, commit the intended changes and push the `master` branch:

   ```sh
   git add .gitignore README.md
   git commit -m "Prepare site for GitHub Pages"
   git push origin master
   ```

   Review any other local commits or changes before pushing; this publishes all commits ahead of `origin/master`.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose `master` and the `/(root)` folder, then select **Save**.
6. Wait for the Pages deployment to complete. The expected site URL is:
   <https://alienboy501.github.io/BETWEEN-THE-LINES/>

The site uses relative asset paths, so the stylesheet and scripts load when hosted from the repository subdirectory. Changes pushed to the selected branch and folder will be deployed automatically. No workflow file or build configuration is needed.

## Current experience scope

The implemented path includes the opening, The Little Things room, Christmas letter, and The Signature reveal. The Unwritten Pages/journal chapter is currently content placeholders only; there is no journal screen or navigation to test yet.
