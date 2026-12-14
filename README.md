# VZORA

An English-language website for an independent digital marketing and AI services company. The homepage connects to eight service pages covering search visibility, email and SMS marketing, sales assistants and chatbots, workflows, knowledge bases, reporting, social media, and website design.

The current design uses white page backgrounds and orange accents, a Services dropdown, switchable Outlook assistant illustrations, three newsletter examples with hover-to-flip analytics (tap on mobile), and project engagement options. The former Team section and navigation have been removed. About Us is a separate page with original brand artwork, a homepage introduction and links throughout the site. Service pages include illustrative sales, search, reporting and social media scenarios. The analytics figures are explicitly labeled as sample data and do not represent measured campaign results.

## Local preview

Download and extract the repository ZIP, then open `index.html` in a browser. Keep the `services` and `assets` folders beside it. No build or dependency installation is required.

Alternatively, serve this directory with Python:

```sh
python -m http.server 8765
```

Then visit `http://localhost:8765/`.

The site uses plain HTML, CSS and JavaScript. Google Fonts loads when an internet connection is available; local fallback fonts are included in the CSS. The inquiry form sends to info@vzora.com through a same-origin Python/SMTP service on the production server. Plain static previews cannot deliver inquiries. See [Contact form setup](deploy/CONTACT.md) for installation, private SMTP settings and inbox verification. SMTP credentials are never stored in the repository or browser code. Deploy only public site files; do not publish the entire repository with git archive.

Branding uses the original supplied VZORA logo. The navy and orange variant is used on white backgrounds; the light variant is retained in assets/brand.
