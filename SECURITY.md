# Security Policy

## Static Security Posture

This portfolio for **Alieu W. Seekey (Mr Accomplishment Tech)** is a static, client-side website built for **GitHub Pages**.

- **No backend or server-side storage:** Form submissions are never transmitted to or stored on a server, database, or third-party form processor. After passing validation, visitors may launch a pre-filled `mailto:` message directly from their own email client.
- **No accounts, cookies, or tracking:** The site sets no session cookies, loads no analytics pixels, and requires no login credentials.
- **No secrets or keys:** Zero API keys, access tokens, private keys, or hardcoded passwords are included in the repository.

## Implemented Client-Side Protections

- **Content Security Policy (CSP):** `index.html` enforces a strict meta CSP:
  `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests;`
- **Unobtrusive Scripts & Safe Styling:** Zero inline JavaScript event handlers (`onclick`, `onsubmit`, etc.), zero inline `style` attributes, and zero external CDN or font dependencies.
- **XSS-Safe DOM Updates:** All dynamic UI feedback, character counts, and project modal details are created with `textContent` and `document.createElement` exclusively (never `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, or `eval`).
- **Contact Form Hardening (`assets/js/security.js` & `assets/js/main.js`):**
  - Control-character stripping, angle-bracket removal, and strict length limits (`name`: 80, `email`: 120, `subject`: 120, `message`: 1,500 characters).
  - Allow-list validation for names, email addresses, subjects, phone numbers, and URL schemes (`https:`, `http:`, `mailto:`, `tel:`, and `#` anchors).
  - Hidden honeypot field (`website_url`) to filter automated spam submissions.
  - Client-side 30-second submission cooldown between messages to deter rapid repeat submissions.
- **Safe External Links:** Dynamically created external links (`target="_blank"`) enforce `rel="noopener noreferrer"`, and images use `referrerpolicy="no-referrer"`.

## Hosting Recommendations

When deploying on GitHub Pages:

- Enable **Enforce HTTPS** under **Settings → Pages**.
- Keep the empty `.nojekyll` file in the repository root so static files are served without Jekyll processing.
- Because HTML `<meta>` CSP tags cannot set server-only headers such as `Strict-Transport-Security` or `frame-ancestors`, configure those headers at your CDN or reverse proxy if you later move behind a custom domain proxy.

## Reporting a Vulnerability

If you discover a security issue in this site or repository, please report it privately before opening a public issue:

- **Email:** alieuseekey578@gmail.com
- **Subject:** `Security Report — Mr Accomplishment Tech Portfolio`
- **Include:** A clear description of the issue, the affected file or URL, and minimal steps to reproduce.

Valid reports are acknowledged and reviewed as promptly as possible, typically within **3–5 business days**.
