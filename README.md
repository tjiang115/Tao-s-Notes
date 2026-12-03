# Stats explorer

A static site of interactive statistics visuals. No build step: Vercel serves the files as they are.

## Structure

```
index.html              Home page (cards are generated from the nav list)
power-sample-size.html  Power and sample size explorer
eigenvalues.html        Eigenvalues of a 3×3 matrix, step by step
determinant.html        Determinant by cofactor expansion and row reduction
gaussian-elimination.html  Solve Ax = b step by step
inverse.html            Matrix inverse by Gauss–Jordan elimination
_template.html          Copy this to start a new page
assets/nav.js           The page list: sidebar and home cards are built from it
assets/style.css        Shared styles (light and dark mode)
assets/matrix.js        Shared tools for matrix pages: exact fractions, matrix input, row reduction with recorded steps
vercel.json             Clean URLs (/power-sample-size instead of .html)
```

## Add a new page

1. Copy `_template.html` to a new file at the top level, e.g. `confidence-intervals.html`.
2. Fill in the title, description, content and any page-specific script.
3. Open `assets/nav.js` and add one entry to `NAV`:

   ```js
   { title: "Confidence intervals", href: "confidence-intervals.html", description: "What 95% really means." }
   ```

   Put it in an existing group, or add a new group: `{ group: "Regression", pages: [ ... ] }`.

That's it: the page appears in the sidebar and on the home page.

## Preview locally

Open `index.html` in a browser. Everything uses relative links, so it works without a server.

## Deploy

Upload the whole folder (keeping `index.html` at the top level) to a GitHub repo and import it in Vercel with Framework Preset "Other" and no build command, or run `npx vercel --prod` from inside this folder.

## Matrix pages

A new matrix page can reuse `assets/matrix.js`: add `<script src="assets/matrix.js"></script>` after `nav.js`, then call `MX.setup({...})` with sizes, examples and an `onChange(M, n)` function. See `determinant.html` for a short example.
