# Health Engine (營養小火車) — Promotional & Legal Website

Official bilingual (**繁體中文 / English**) handcrafted papercraft promotional website, Privacy Policy, Terms of Service, and Support pages for **Health Engine (營養小火車)**.

## Live URLs (GitHub Pages)

- Landing Page: `https://genki-product-development.github.io/health-engine-web/`
- Privacy Policy: `https://genki-product-development.github.io/health-engine-web/privacy/`
- Terms of Service: `https://genki-product-development.github.io/health-engine-web/terms/`
- Support & Help: `https://genki-product-development.github.io/health-engine-web/support/`

## Structure

- `index.html` — Bilingual promotional landing page (hero, 3-carriage train journey, 4 features, 5-screen interactive showcase, plans & quotas, CNY 2027 launch band, FAQ)
- `privacy/index.html` — Bilingual Privacy Policy (HK PDPO, Apple App Store & Google Play disclosures)
- `terms/index.html` — Bilingual Terms of Service & non-medical disclaimer
- `support/index.html` — Bilingual Support & Troubleshooting center
- `assets/css/styles.css` — Pure matte papercraft design system (zero build step)
- `assets/js/site.js` — Language switcher (`?lang=tc|en` + `localStorage`), mobile menu, screen showcase tabs, mailto handoff
- `assets/img/` — Verified Health Engine papercraft artwork & clean Penpot app screen previews

## Local Preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

## Attaching a Custom Domain Later

1. Add a `CNAME` file at the repository root containing your domain (e.g., `healthengine.hk`).
2. Configure DNS `CNAME` / `A` records pointing to GitHub Pages.
3. Update `og:image`, `og:url`, `robots.txt`, and `sitemap.xml` URLs to match the custom domain.
4. Set the `APP_SUPPORT_EMAIL` environment variable on Appwrite `profile_api` (and optional `APP_WEBSITE_URL`, `APP_PRIVACY_URL`, `APP_TERMS_URL`, `APP_SUPPORT_URL`), then register this site's hostname (e.g. `genki-product-development.github.io` or your custom domain) as a **Web Platform** in Appwrite Console so browser requests to `config/public` pass CORS. Both this website and the mobile app read the same support email from Appwrite (`config/public`). You can also override `endpoint`, `projectId`, or `configUrl` via `window.HEALTH_ENGINE_CONFIG` or URL params (`?projectId=...&configUrl=...`).
