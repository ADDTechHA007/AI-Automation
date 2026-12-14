# Contact form delivery

The form posts JSON to `/api/inquiry` on the same website. Nginx forwards it to a
Python standard-library service listening only on `127.0.0.1:8787`. The service
authenticates with Zoho SMTP over verified TLS and sends only to `info@vzora.com`.
The visitor's validated address becomes Reply-To, never From or the recipient.
No visitor auto-reply is sent. SMTP acceptance triggers the success state;
inbox delivery must still be verified. Failures preserve form input.

## Before installation

- VZORA must already work over HTTPS on `vzora.com` and `www.vzora.com`.
- Nginx uses `/etc/nginx/sites-available/default` with those server names and
  `/var/www/html` as its document root. The installer preserves the TLS config.
- In Zoho Mail > Settings > Mail accounts > SMTP, check the exact host, port and
  whether SMTP access is available for the account. Working webmail alone does
  not prove SMTP is enabled. Use port 465 (implicit TLS) or 587 (STARTTLS).
- The SMTP login address must be allowed to send as itself. It can be
  `info@vzora.com` or another authorized mailbox. The destination stays fixed.
- If needed, create a Zoho application-specific password. Enter it only into
  the server's hidden terminal prompt, never GitHub or website JavaScript.
- Keep existing email DNS records. This setup does not change MX/SPF/DKIM/DMARC.

## Install on the server

Use the existing SSH session as root:

```bash
git -C /opt/vzora-source pull --ff-only origin main
bash /opt/vzora-source/deploy/install-contact.sh
```

The installer asks for the exact SMTP host, port, login address and password.
It checks TLS/authentication before writing `/etc/vzora/contact.env` (root-only,
mode 600). No email is sent by this check. It installs an unprivileged systemd
service, adds the Nginx proxy route, checks Nginx and publishes the new form.
It leaves the existing form untouched if authentication fails.

Do **not** use the former `git archive` command to publish the whole repository.
It now contains private server-side implementation files (no credentials).
Use this installer, which publishes only HTML/CSS/JS, services and assets.
The Nginx snippet also denies public access to server/deploy/tests/.git/.env.
Do not open port 8787 to the internet.

## Acceptance check

1. Open the HTTPS contact form; hard refresh to load the updated JavaScript.
2. Submit one clearly marked test inquiry. It must display a success reference.
3. Confirm it arrives at `info@vzora.com` (including spam) with the selected
   service, project type, name, address and full message. Confirm Reply-To is
   the visitor address. Do not assume success merely from the UI.
4. If delivery fails, the form keeps its fields and shows a direct-email option.

```bash
systemctl status vzora-contact --no-pager
journalctl -u vzora-contact -n 30 --no-pager
```

Logs contain reference IDs and exception types, not email bodies or credentials.
Throttling allows five attempts per visitor IP per 15 minutes and 60 total per
hour, in memory; counters reset on service restart. A hidden trap field, input
validation, fixed recipient and required same-site Origin reduce abuse. Origin
is not bot authentication. Add a challenge service if real abuse exceeds these
initial controls. No proxy/CDN is assumed; X-Real-IP comes from Nginx's socket
peer and ignores visitor-supplied forwarding headers.

## Change SMTP credentials

```bash
python3 /opt/vzora-source/deploy/configure-mail.py
systemctl restart vzora-contact
```

Use the same installer to publish future versions. It makes a timestamped Nginx
backup on each run. Existing DNS/HTTPS and mailbox records remain in place.

## Local checks

```bash
python -m unittest discover -s tests -p 'test_contact.py' -v
```

Tests use an injected SMTP sender; they never deliver real mail. Plain static
preview servers cannot send the form; it reports failure and retains input.
