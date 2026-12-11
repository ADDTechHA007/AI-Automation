# AI Growth Studio

An English-language website for an independent digital marketing and AI services company. The homepage connects to eight service pages covering search visibility, email and SMS marketing, sales assistants and chatbots, workflows, knowledge bases, reporting, social media, and website design.

The current design uses white page backgrounds and orange accents, a Services dropdown, switchable Outlook assistant illustrations, three newsletter examples with hover-to-flip analytics (tap on mobile), and project engagement options. Team content and navigation are currently hidden. Service pages include illustrative sales, search, reporting and social media scenarios. The analytics figures are explicitly labeled as sample data and do not represent measured campaign results.

## Local preview

Download and extract the repository ZIP, then open `index.html` in a browser. Keep the `services` and `assets` folders beside it. No build or dependency installation is required.

Alternatively, serve this directory with Python:

```sh
python -m http.server 8765
```

Then visit `http://localhost:8765/`.

The site uses plain HTML, CSS and JavaScript. Google Fonts loads when an internet connection is available; local fallback fonts are included in the CSS. The inquiry form currently prepares a downloadable draft on the visitor's device and does not send an email. Connect an authorized email or CRM endpoint before enabling live inquiry submission.
