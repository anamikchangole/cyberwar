# Practical Files

A lightweight static web app to browse, preview (`View`), and directly download (`Download`) cybersecurity practical PDFs, documents, and images, ready for Vercel deployment.

## Adding More PDFs, Docs, or Images

1. Drop any `.pdf`, `.doc`, `.docx`, `.txt`, `.md`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, or `.svg` file into `files/`.
2. Run `npm run sync` to update `files-manifest.json` automatically with the exact file name, badge type, and size.
3. You can also click **+ Add Local File** in the web UI to temporarily preview and download local files right in the browser.

## Deploy to Vercel

```bash
npx vercel --prod
```

Or push this directory (`practical-files/`) to GitHub and import it in [Vercel](https://vercel.com/new) (Framework Preset: **Other**, Build Command: `npm run sync`, Output Directory: `.`).
