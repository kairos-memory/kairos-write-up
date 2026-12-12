# Kairos write-up

The website for the Kairos case study: a home page and the case study page. Built with Vite and React.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## Publishing

`.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages on every push to `main`.
It needs one repository setting: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Where things live

- `src/Home.jsx`: home page
- `src/CaseStudy.jsx`: case study text and table of contents
- `src/figures/`: diagrams and benchmark charts
- `src/minimal.css`: colour tokens for light and dark mode
