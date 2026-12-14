#!/usr/bin/env python3
"""Local-only inquiry mail service. Uses Python's standard library."""
import ipaddress
import json
import logging
import os
import re
import smtplib
import ssl
import threading
import time
import uuid
from collections import deque
from email.message import EmailMessage
from email.utils import formatdate, make_msgid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

RECIPIENT = 'info@vzora.com'
ORIGINS = {'https://vzora.com', 'https://www.vzora.com'}
SERVICES = {
    'email-marketing': 'Email & SMS Marketing',
    'sales': 'AI Sales Assistants & Chatbots',
    'search': 'SEO & AI Search Visibility',
    'workflows': 'AI Integration & Workflow Automation',
    'analytics': 'Business Intelligence & Reporting',
    'knowledge-base': 'AI Knowledge Bases & Team Support',
    'social-media': 'Social Media Strategy & Management',
    'web-design': 'Website Design & Development',
    'unsure': 'Help me decide',
}
OPTIONS = {'': 'Help me decide', 'starter': 'Starter', 'growth': 'Growth', 'ongoing': 'Ongoing'}
EMAIL = re.compile(r"[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}\Z")
log = logging.getLogger('vzora-contact')


def validate(data):
    if not isinstance(data, dict):
        raise ValueError('Please check the form and try again.')
    values = {}
    for key, maximum in [('name', 120), ('email', 254), ('service', 40), ('option', 20), ('message', 5000), ('website', 200)]:
        value = data.get(key, '')
        if not isinstance(value, str) or len(value) > maximum:
            raise ValueError('Please check the form fields and their lengths.')
        if any(ord(char) < 32 and char not in '\n\t\r' for char in value):
            raise ValueError('Please remove unsupported characters.')
        values[key] = value.strip()
    if values['website']:
        raise ValueError('Please email info@vzora.com directly.')
    if not values['name'] or any(char in values['name'] for char in '\r\n'):
        raise ValueError('Please enter your name on one line.')
    if not EMAIL.fullmatch(values['email']):
        raise ValueError('Please enter a valid email address.')
    if values['service'] not in SERVICES or values['option'] not in OPTIONS:
        raise ValueError('Please select a service and project type.')
    if not values['message']:
        raise ValueError('Please tell us what you would like to improve.')
    return values


class RateLimit:
    """Bounded, process-local rolling window: 5 per IP / 15 min, 60 total / hour."""
    def __init__(self):
        self.events = deque(maxlen=1000)
        self.lock = threading.Lock()

    def allow(self, client):
        now = time.monotonic()
        with self.lock:
            while self.events and self.events[0][0] <= now - 3600:
                self.events.popleft()
            recent = sum(1 for timestamp, address in self.events if address == client and timestamp > now - 900)
            if len(self.events) >= 60 or recent >= 5:
                return False
            self.events.append((now, client))
            return True


def smtp_connection(config):
    context = ssl.create_default_context()
    if config['port'] == 465:
        connection = smtplib.SMTP_SSL(config['host'], 465, timeout=15, context=context)
    else:
        connection = smtplib.SMTP(config['host'], 587, timeout=15)
        try:
            connection.ehlo()
            connection.starttls(context=context)
            connection.ehlo()
        except Exception:
            connection.close()
            raise
    try:
        connection.login(config['user'], config['password'])
    except Exception:
        connection.close()
        raise
    return connection


def send_inquiry(config, values, inquiry_id):
    mail = EmailMessage()
    mail['From'] = config['user']
    mail['To'] = RECIPIENT
    mail['Reply-To'] = values['email']
    mail['Subject'] = '[VZORA inquiry] ' + SERVICES[values['service']]
    mail['Date'] = formatdate(localtime=False)
    mail['Message-ID'] = make_msgid(domain='vzora.com')
    mail.set_content('\n'.join([
        'New inquiry from vzora.com', '',
        'Reference: ' + inquiry_id,
        'Name: ' + values['name'],
        'Email: ' + values['email'],
        'Service: ' + SERVICES[values['service']],
        'Project type: ' + OPTIONS[values['option']], '',
        'Message:', values['message'], '',
        'Reply to this email to contact the visitor.',
    ]))
    connection = smtp_connection(config)
    try:
        refused = connection.send_message(mail, from_addr=config['user'], to_addrs=[RECIPIENT])
        if refused:
            raise smtplib.SMTPRecipientsRefused(refused)
    finally:
        # QUIT failure must not turn an already accepted message into a failed submission.
        connection.close()


class InquiryHandler(BaseHTTPRequestHandler):
    server_version = 'VZORA'

    def setup(self):
        super().setup()
        self.connection.settimeout(15)

    def log_message(self, *_args):
        pass  # Never put visitor data, headers or email credentials in logs.

    def reply(self, status, payload):
        content = json.dumps(payload).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(content)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Connection', 'close')
        if status == 429:
            self.send_header('Retry-After', '900')
        self.end_headers()
        self.close_connection = True
        try:
            self.wfile.write(content)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_GET(self):
        if self.path == '/health':
            self.reply(200, {'ok': True})
        else:
            self.reply(404, {'ok': False})

    def do_POST(self):
        if self.path != '/api/inquiry':
            self.reply(404, {'ok': False})
            return
        if self.headers.get('Origin') not in ORIGINS:
            self.reply(403, {'ok': False, 'message': 'Please submit from vzora.com.'})
            return
        if self.headers.get_content_type() != 'application/json' or self.headers.get('Transfer-Encoding'):
            self.reply(415, {'ok': False, 'message': 'Please refresh the page and try again.'})
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
        except ValueError:
            length = 0
        if not 0 < length <= 32768:
            self.reply(413, {'ok': False, 'message': 'Please shorten your message and try again.'})
            return
        try:
            client = str(ipaddress.ip_address(self.headers.get('X-Real-IP', self.client_address[0])))
        except ValueError:
            self.reply(400, {'ok': False, 'message': 'Please refresh the page and try again.'})
            return
        if not self.server.limiter.allow(client):
            self.reply(429, {'ok': False, 'message': 'Too many attempts. Please wait 15 minutes or email info@vzora.com.'})
            return
        try:
            values = validate(json.loads(self.rfile.read(length)))
        except (ValueError, UnicodeError):
            self.reply(400, {'ok': False, 'message': 'Please check your name, email, service and message.'})
            return
        inquiry_id = uuid.uuid4().hex[:12]
        try:
            self.server.sender(self.server.config, values, inquiry_id)
        except Exception as error:
            log.error('inquiry=%s delivery_failed type=%s', inquiry_id, type(error).__name__)
            self.reply(502, {'ok': False, 'message': 'We could not send your inquiry. Your details are still here. Please retry or email info@vzora.com.'})
            return
        log.info('inquiry=%s accepted_by_mail_server', inquiry_id)
        self.reply(200, {'ok': True, 'reference': inquiry_id})


class InquiryServer(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 16

    def __init__(self, address, config, sender=send_inquiry):
        super().__init__(address, InquiryHandler)
        self.config = config
        self.sender = sender
        self.limiter = RateLimit()
        self.slots = threading.BoundedSemaphore(16)

    def process_request(self, request, client_address):
        if not self.slots.acquire(blocking=False):
            self.shutdown_request(request)
            return
        try:
            super().process_request(request, client_address)
        except Exception:
            self.slots.release()
            raise

    def process_request_thread(self, request, client_address):
        try:
            super().process_request_thread(request, client_address)
        finally:
            self.slots.release()


def load_config():
    config = {
        'host': os.environ.get('SMTP_HOST', '').strip(),
        'port': int(os.environ.get('SMTP_PORT', '465')),
        'user': os.environ.get('SMTP_USER', '').strip(),
        'password': os.environ.get('SMTP_PASSWORD', ''),
    }
    if not config['host'] or not EMAIL.fullmatch(config['user']) or not config['password'] or config['port'] not in (465, 587):
        raise ValueError('Configure SMTP_HOST, SMTP_PORT (465/587), SMTP_USER and SMTP_PASSWORD.')
    return config


if __name__ == '__main__':
    logging.basicConfig(level=logging.INFO, format='%(levelname)s %(message)s')
    InquiryServer(('127.0.0.1', 8787), load_config()).serve_forever()
