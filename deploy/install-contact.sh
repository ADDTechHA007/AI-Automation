#!/usr/bin/env bash
set -euo pipefail
if [ "$(id -u)" -ne 0 ]; then
    echo 'Run this installer as root.' >&2
    exit 1
fi
repo_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
command -v python3 >/dev/null
command -v nginx >/dev/null
nginx -t

# Verify SMTP access before switching the website away from its existing form.
python3 "$repo_dir/deploy/configure-mail.py"
if ! id vzora-contact >/dev/null 2>&1; then
    useradd --system --home-dir /nonexistent --no-create-home --shell /usr/sbin/nologin vzora-contact
fi
install -d -m 755 /opt/vzora-contact /etc/nginx/snippets
install -m 644 "$repo_dir/server/contact_server.py" /opt/vzora-contact/contact_server.py
install -m 644 "$repo_dir/deploy/vzora-contact.service" /etc/systemd/system/vzora-contact.service
systemctl daemon-reload
systemctl enable vzora-contact.service
systemctl restart vzora-contact.service
python3 - <<'PY'
import time
import urllib.request
for attempt in range(20):
    try:
        with urllib.request.urlopen('http://127.0.0.1:8787/health', timeout=2) as response:
            assert response.status == 200
        break
    except Exception:
        if attempt == 19:
            raise SystemExit('Mail service did not start. Run: journalctl -u vzora-contact -n 30 --no-pager')
        time.sleep(0.5)
PY

install -m 644 "$repo_dir/deploy/nginx-contact.conf" /etc/nginx/snippets/vzora-contact.conf
nginx_backup="/root/nginx-default.contact.$(date +%Y%m%d-%H%M%S).bak"
cp -p /etc/nginx/sites-available/default "$nginx_backup"
python3 - <<'PY'
from pathlib import Path
import re
path = Path('/etc/nginx/sites-available/default')
text = path.read_text()
include = 'include /etc/nginx/snippets/vzora-contact.conf;'
text = re.sub(r'^\s*include /etc/nginx/snippets/vzora-contact\.conf;\s*$', '', text, flags=re.M)
pattern = r'^(\s*)server_name\s+([^;]+);([^\n]*)$'
count = 0
def add_include(match):
    global count
    names = match[2].split()
    if 'vzora.com' not in names and 'www.vzora.com' not in names:
        return match[0]
    count += 1
    return match[0] + '\n' + match[1] + include
updated = re.sub(pattern, add_include, text, flags=re.M)
if not count:
    raise SystemExit('No VZORA server_name found. Configure vzora.com and HTTPS first; website files were not changed.')
path.write_text(updated)
print('Added mail routing to', count, 'VZORA server block(s).')
PY
if ! nginx -t; then
    cp -p "$nginx_backup" /etc/nginx/sites-available/default
    echo 'Nginx configuration restored; website files were not changed.' >&2
    exit 1
fi
systemctl reload nginx

# Publish only public website files; never publish the server code or deployment files.
for page in "$repo_dir"/*.html; do
    install -m 644 "$page" /var/www/html/
done
install -m 644 "$repo_dir/site.js" "$repo_dir/style.css" /var/www/html/
cp -R "$repo_dir/assets" "$repo_dir/services" /var/www/html/
echo 'Inquiry service installed. Send one test from https://vzora.com/#contact and confirm receipt in info@vzora.com.'
echo 'SMTP acceptance is not an inbox-delivery guarantee. Check spam if the message is missing.'
echo "Nginx backup: $nginx_backup"
