#!/usr/bin/env python3
"""Run on the server as root. Prompts without exposing the mail password."""
import getpass
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'server'))
from contact_server import EMAIL, smtp_connection

if os.geteuid() != 0:
    raise SystemExit('Run this setup as root.')

print('Use the exact SMTP server shown in Zoho Mail > Settings > Mail accounts > SMTP.')
print('This checks login only; it does not send an email. Recipient: info@vzora.com.')
host = input('SMTP host (e.g. smtppro.zoho.com): ').strip()
port = input('SMTP port [465]: ').strip() or '465'
user = input('SMTP login address [info@vzora.com]: ').strip() or 'info@vzora.com'
password = getpass.getpass('SMTP / application-specific password (hidden): ')
if not re.fullmatch(r'[A-Za-z0-9.-]+', host) or port not in ('465', '587') or not EMAIL.fullmatch(user) or not password:
    raise SystemExit('Invalid settings. No configuration was written.')
if any(char in password for char in '\r\n\0'):
    raise SystemExit('Password contains unsupported characters. No configuration was written.')
try:
    smtp_connection({'host': host, 'port': int(port), 'user': user, 'password': password}).close()
except Exception as error:
    raise SystemExit('SMTP login failed (' + type(error).__name__ + '). Check Zoho settings; no configuration was written.')

directory = Path('/etc/vzora')
directory.mkdir(mode=0o700, exist_ok=True)
os.chmod(directory, 0o700)
destination = directory / 'contact.env'
temporary = directory / 'contact.env.new'
def quote(value):
    return '"' + value.replace('\\', '\\\\').replace('"', '\\"') + '"'
settings = {'SMTP_HOST': host, 'SMTP_PORT': port, 'SMTP_USER': user, 'SMTP_PASSWORD': password}
fd = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, 'w', encoding='utf-8') as stream:
    os.fchmod(stream.fileno(), 0o600)
    for key, value in settings.items():
        stream.write(key + '=' + quote(value) + '\n')
os.replace(temporary, destination)
print('SMTP login verified. Private configuration saved outside the website and Git repository.')
