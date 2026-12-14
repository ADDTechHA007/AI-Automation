import http.client
import json
import sys
import threading
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'server'))
import contact_server as contact

DATA = {'name': 'Test Visitor', 'email': 'visitor@example.com', 'service': 'sales',
        'option': 'starter', 'message': 'A test inquiry.\nPlease reply.', 'website': ''}


class InquiryTests(unittest.TestCase):
    def setUp(self):
        self.deliveries = []
        self.server = contact.InquiryServer(('127.0.0.1', 0), {},
            lambda config, data, reference: self.deliveries.append((data, reference)))
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()

    def post(self, data=None, origin='https://vzora.com', content_type='application/json'):
        client = http.client.HTTPConnection('127.0.0.1', self.server.server_port, timeout=5)
        client.request('POST', '/api/inquiry', json.dumps(DATA if data is None else data),
            {'Content-Type': content_type, 'Origin': origin, 'X-Real-IP': '192.0.2.1'})
        response = client.getresponse()
        status, payload = response.status, json.loads(response.read())
        client.close()
        return status, payload

    def test_valid_submission_and_reply_reference(self):
        status, body = self.post()
        self.assertEqual(status, 200)
        self.assertTrue(body['ok'])
        self.assertEqual(self.deliveries[0][0]['email'], DATA['email'])
        self.assertEqual(self.deliveries[0][1], body['reference'])

    def test_invalid_and_header_injection_never_send(self):
        for change in ({'email': 'visitor@example.com\r\nBcc: another@example.com'},
                       {'service': 'unknown'}, {'message': ''}, {'name': 'a\nb'},
                       {'website': 'bot.example'}):
            with self.subTest(change=change):
                self.assertEqual(self.post({**DATA, **change})[0], 400)
        self.assertEqual(self.deliveries, [])

    def test_external_origin_and_wrong_content_type_rejected(self):
        self.assertEqual(self.post(origin='https://other.example')[0], 403)
        self.assertEqual(self.post(content_type='text/plain')[0], 415)
        self.assertEqual(self.deliveries, [])

    def test_rate_limit(self):
        for _ in range(5):
            self.assertEqual(self.post()[0], 200)
        self.assertEqual(self.post()[0], 429)
        self.assertEqual(len(self.deliveries), 5)

    def test_global_limit_and_large_input(self):
        limiter = contact.RateLimit()
        for number in range(60):
            self.assertTrue(limiter.allow('192.0.2.' + str(number)))
        self.assertFalse(limiter.allow('198.51.100.1'))
        self.assertEqual(self.post({**DATA, 'message': 'x' * 5001})[0], 400)
        self.assertEqual(self.post({**DATA, 'message': 'x' * 33000})[0], 413)
        self.assertEqual(self.deliveries, [])

    def test_failure_does_not_report_success(self):
        def fail(*args):
            raise OSError('private server error')
        self.server.sender = fail
        status, body = self.post()
        self.assertEqual(status, 502)
        self.assertFalse(body['ok'])
        self.assertNotIn('private server error', json.dumps(body))

    def test_fixed_recipient_from_and_reply_to(self):
        class FakeSMTP:
            def send_message(inner, message, **envelope):
                self.message, self.envelope = message, envelope
                return {}
            def close(inner):
                pass
        config = {'user': 'info@vzora.com'}
        with patch.object(contact, 'smtp_connection', return_value=FakeSMTP()):
            contact.send_inquiry(config, DATA, 'test-reference')
        self.assertEqual(str(self.message['To']), 'info@vzora.com')
        self.assertEqual(str(self.message['From']), 'info@vzora.com')
        self.assertEqual(str(self.message['Reply-To']), DATA['email'])
        self.assertEqual(self.envelope['to_addrs'], ['info@vzora.com'])


if __name__ == '__main__':
    unittest.main()
