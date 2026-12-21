# Mr Accomplishment Tech — Alieu W. Seekey

A single-page, security-hardened portfolio website for **Alieu W. Seekey** (**Mr Accomplishment Tech**), built specifically for zero-build hosting on **GitHub Pages**.

## Profile Summary

- **Name:** Alieu W. Seekey
- **Brand:** Mr Accomplishment Tech
- **Location:** New Kru Town, Bushrod Island, Monrovia, Liberia
- **Phone:** +231 775 623 732
- **Email:** alieuseekey578@gmail.com

Alieu brings hands-on experience spanning **2018 – 2026** across remote Shopify e-commerce operations, retail sales, social media growth, broadcast studio operations, database/records validation, print & digital graphic design, and Generative AI workflows (Google AI Studio, CapCut, Meta Ads, Google AdSense).

### Core Competencies

1. **E-Commerce & Sales** — Shopify platform management, sales representation, CRM, lead generation.
2. **Digital Marketing & Content** — Social media management, content strategy, brand development, copywriting, Generative AI tools.
3. **Creative & Media Design** — Graphic design (CorelDRAW, adverts, branding, layouts), videography, photography, studio equipment operation.
4. **Technical & Admin Operations** — Data entry & validation, technical support, Microsoft Office Suite (Word, Excel, PowerPoint).

### Featured Projects & AI Studio Builds

- **Liberia Fresh Catch (Flagship AI Studio Build)** — Seafood and fishing gear marketplace web/mobile app prototyped in Google AI Studio with a Firebase backend, Admin Dashboard, Catch Reels, built-in Gemini AI agent, and Orange Money / Lonestar Cell MTN Mobile Money payment flows built for Bushrod Island boat vendors.
- **AgriPath (Google AI Studio Prototype)** — Three-tier hyperlocal Liberian vendor marketplace prototype featuring an Admin Dashboard, Vendor Portal, and mobile money wallet flows.
- **ZenkDrop Storefront Collaboration (Nov 2025 – Apr 2026)** — Storefront operations, product listing optimization, sales data review, and conversion-focused campaign support on Shopify.
- **Additional AI Studio Build Slots** — Reusable prototype cards for media/inventory operations and campaign landing builds, marked `Case Study Ready` until public URLs are linked.

### Experience Highlights

- **Sales Representative & E-Commerce Collaborator** — ZenkDrop (Shopify), Remote (Nov 2025 – Apr 2026)
- **Social Media Manager & Sales Associate** — Lion Stationery Store, Monrovia (2024 – 2025)
- **Studio Operator (Volunteer)** — LB Online TV, Monrovia (2023 – 2024)
- **Data Entry Specialist (Volunteer)** — Libra Group Of Companies, Monrovia (2021 – 2023)
- **Graphic Designer** — Media Law and Policy Dialogue, Monrovia (2019 – 2020)
- **Social Media Manager** — Dpreacherman Show, Monrovia (2018)

---

## Project Structure

```text
.
├── .nojekyll                 # Disables Jekyll so GitHub Pages serves assets/ cleanly
├── index.html                # Semantic HTML5 single-page layout + strict CSP meta tag
├── README.md                 # Project overview, security posture & deployment steps
├── SECURITY.md               # Security policy & responsible disclosure
└── assets/
    ├── css/
    │   └── styles.css        # Mobile-first dark slate executive design system
    ├── img/
    │   └── hero-avatar.png   # Studio portrait rendered with responsive object-cover framing
    └── js/
        ├── security.js       # Input sanitization, allow-list validation & XSS-safe helpers
        └── main.js           # Unobtrusive event listeners, timeline controls & form logic
```

## Technology Stack

- **HTML5:** Semantic landmarks (`header`, `main`, `section`, `article`, `ol`, `footer`) and ARIA accessibility attributes.
- **CSS3:** Custom properties, mobile-first Flexbox/CSS Grid, reduced-motion support, and zero inline styles.
- **Vanilla JavaScript (ES5/ES2020-compatible):** Zero frameworks, zero external runtime dependencies, zero inline event handlers.

## Security Safeguards

- **Strict Content Security Policy (CSP):** Enforced via `<meta http-equiv="Content-Security-Policy">` restricting scripts, styles, fonts, connections, and default sources to `'self'`, blocking `<object>` embeds, and enforcing `base-uri 'self'` and `form-action 'self'`.
- **Zero Inline Scripts or Event Handlers:** All interactions are attached in `assets/js/main.js` via `addEventListener`.
- **XSS-Safe DOM Updates:** Dynamic feedback, summaries, and the interactive project detail modal use `textContent` and `document.createElement` exclusively (never `innerHTML`, `outerHTML`, or `document.write`).
- **Contact Form Hardening (`assets/js/security.js`):** Control-character stripping, angle-bracket removal, Unicode/regex allow-list validation for name, email, subject, and message, a hidden honeypot spam field, client-side cooldown throttling, and safe `encodeURIComponent` `mailto:` handoff.
- **Safe Image & Link Handling:** Allow-listed URL scheme validation (`https:`, `http:`, `mailto:`, `tel:`, and `#` anchors), `rel="noopener noreferrer"` on external project links, `referrerpolicy="no-referrer"`, and a graceful portrait fallback container.

## Deploying to GitHub Pages

1. **Create a GitHub Repository** (for example, `mr-accomplishment-tech` or `<username>.github.io`).
2. **Upload the static files** to the repository root:
   - `index.html`
   - `.nojekyll` *(empty file — required so GitHub Pages skips Jekyll processing and serves the `assets/` folder cleanly without ignoring files or directories)*
   - `README.md`
   - `assets/` (including `css/styles.css`, `js/security.js`, `js/main.js`, and `img/hero-avatar.png`)
3. **Commit & push** to your `main` branch.
4. Open **Settings → Pages** in your GitHub repository.
5. Under **Build and deployment**, select **Deploy from a branch**, choose **`main`** and **`/ (root)`**, then click **Save**.
6. Wait 1–2 minutes for GitHub Pages to publish your live HTTPS site at `https://<username>.github.io/<repo-name>/` (or `https://<username>.github.io/` for a user site).

> **Note about `.nojekyll`:** Keep the empty `.nojekyll` file in the root directory of the deployed branch so GitHub Pages serves static files directly as-is without running Jekyll transforms.

## Local Preview

You can preview the static site locally with any static HTTP server from the repository root:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.
