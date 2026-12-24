# Fleet Fuel Recovery

Multi-page static site for [fleetfuelrecovery.com](https://fleetfuelrecovery.com).

Fleet Fuel Recovery helps commercial fleets, haulers, and contractors across Michigan recover motor fuel taxes already paid at the pump on eligible Power Take-Off (PTO) commercial trucks and clear (undyed) tax-paid off-road diesel equipment.

This repository is a zero-build-step static site at the repository root:

- `index.html` — Home
- `calculator.html` — Michigan PTO and off-road refund estimator
- `eligibility.html` — Eligibility and published rates
- `how-it-works.html` — Filing process and FAQ
- `contact.html` — Fleet review intake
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

Fleet Fuel Recovery provides fuel-tax refund documentation and filing preparation services and is not a law firm or CPA firm. Estimates on this site are illustrative and based on published statutory rates. Actual refunds depend on verified receipts, equipment eligibility, and Michigan Treasury / IRS review.
