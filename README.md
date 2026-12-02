# OctoHelp website

A responsive static landing page for OctoHelp, an independent Chrome extension for universal dropdown selection and Octopod attendance/payroll assistance.

## Run locally

Open `index.html` in a browser, or run `python -m http.server 8000` in this directory and visit `http://localhost:8000`.

## Deploy

- GitHub Pages: Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save. The actual deployment URL appears in Pages settings. 
- Vercel: import this repository, choose the Other framework preset, leave the build command empty and use the repository root as the output directory. Deploy.

No build dependencies, API keys, databases, analytics, or backend services are needed.

## Website content

Feature descriptions, a sample-data-only dropdown playground with preview/apply/undo/reset, installation guidance, privacy overview, FAQ, and related administrative resources. The website is not the extension source code; install the extension from its [Chrome Web Store listing](https://chromewebstore.google.com/detail/octohelp/glmbdjljifnkmjcompeedcjbpbkmjfpo).

The sample playground cannot access external websites or official records. The website uses a simple inline octopus mark; update it to the chosen final extension logo when available. The package version stated on the landing page is v3.6.6, not a claim of live store approval.

OctoHelp is independently developed, not an official EMRS, NESTS or Octopod product. Use with authorization and verify all entries before saving.

Made with ❤️ by Akggautam.
