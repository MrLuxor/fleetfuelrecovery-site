# Fleet Fuel Recovery

Multi-page static site for [fleetfuelrecovery.com](https://fleetfuelrecovery.com).

Fleet Fuel Recovery, LLC helps commercial fleets across Michigan recover overpaid diesel fuel taxes on PTO equipment and off-road clear diesel.

This repository is a zero-build-step static site at the repository root:

- `index.html` — Home
- `calculator.html` — Estimated refund range
- `eligibility.html` — Fleet types we serve
- `how-it-works.html` — Three-step process and FAQ
- `contact.html` — Fleet review intake
- `privacy.html` — Privacy Policy
- `terms.html` — Terms of Service
- `sources.html` — High-level sources
- `sitemap.xml` — Public page list
- `styles.css` and `app.js` — shared presentation and behavior
- `assets/logo.png` — site logo, favicon, and share image

## GitHub Pages deployment

GitHub Pages serves this site directly from the `main` branch, repository root.

1. Push the site files to `main`.
2. In the GitHub repository, open **Settings → Pages**.
3. Set **Source** to **Deploy from a branch**.
4. Set **Branch** to `main` and folder to `/ (root)`.
5. Save. GitHub Pages publishes the root files.

The empty `.nojekyll` file tells GitHub Pages to skip Jekyll processing. The `CNAME` file sets the custom domain to `fleetfuelrecovery.com`.

After Pages is enabled, the site is also available at `https://mrluxor.github.io/fleetfuelrecovery-site/` until DNS is pointed at GitHub Pages.

## Custom domain DNS (Squarespace)

Point `fleetfuelrecovery.com` at GitHub Pages with these Squarespace DNS records.

### Apex / root domain (`fleetfuelrecovery.com`)

Create four **A** records for the host `@`:

| Type | Host | Value |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

### `www` subdomain

| Type | Host | Value |
| --- | --- | --- |
| CNAME | `www` | `mrluxor.github.io` |

Then, in **Settings → Pages**, confirm the custom domain is `fleetfuelrecovery.com` and enable **Enforce HTTPS** after DNS has propagated.

## Local preview

From the repository root:

```bash
python3 -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080).

## Contact

- Email: [info@fleetfuelrecovery.com](mailto:info@fleetfuelrecovery.com)
- Service area: commercial fleets across Michigan

## Compliance note

Fleet Fuel Recovery, LLC provides fuel-tax recovery services and is not a law firm or CPA firm. Estimates on this site are illustrative. Actual refunds depend on verified records, eligibility, and agency review.
