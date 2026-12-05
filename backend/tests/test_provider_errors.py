import unittest
from unittest.mock import patch

import httpx

from backend.providers import ServiceError, post_service, upstream_error_summary


class ProviderErrorTests(unittest.TestCase):
    def test_official_overseas_endpoint_is_supported(self):
        config = {'EMBEDDING_BASE_URL': 'https://api-st.siliconflow.cn/v1',
                  'EMBEDDING_API_KEY': 'private-key'}
        with patch('backend.providers.read_config', return_value=config), \
                patch('backend.providers.httpx.post', return_value=httpx.Response(200, json={'data': []})) as send:
            self.assertEqual(post_service('embedding', '/embeddings', {}), {'data': []})
        self.assertEqual(send.call_args.args[0], 'https://api-st.siliconflow.cn/v1/embeddings')

    def test_unlisted_endpoint_never_receives_credentials(self):
        for base in ('https://api-st.siliconflow.cn.example.com/v1',
                     'http://api-st.siliconflow.cn/v1'):
            with self.subTest(base=base), \
                    patch('backend.providers.read_config', return_value={
                        'EMBEDDING_BASE_URL': base, 'EMBEDDING_API_KEY': 'private-key'}), \
                    patch('backend.providers.httpx.post') as send:
                with self.assertRaisesRegex(ServiceError, 'embedding_configuration_error'):
                    post_service('embedding', '/embeddings', {})
                send.assert_not_called()

    def test_structured_error_redacts_credentials(self):
        response = httpx.Response(403, json={'error': {
            'code': 'denied', 'message': 'Denied token private-key and Bearer other-token sk-test-secret'}})
        summary = upstream_error_summary(response, 'private-key')
        self.assertIn('denied', summary)
        for secret in ('private-key', 'other-token', 'sk-test-secret'):
            self.assertNotIn(secret, summary)

    def test_html_error_is_not_logged(self):
        response = httpx.Response(403, text='<html>private proxy page</html>')
        self.assertEqual(upstream_error_summary(response, ''), 'non-JSON upstream error')

    def test_http_failure_logs_status_and_preserves_exception(self):
        config = {'EMBEDDING_BASE_URL': 'https://api.siliconflow.cn/v1',
                  'EMBEDDING_API_KEY': 'private-key'}
        response = httpx.Response(429, json={'code': 123, 'message': 'rate limited'})
        with patch('backend.providers.read_config', return_value=config), \
                patch('backend.providers.httpx.post', return_value=response), \
                self.assertLogs('uvicorn.error', level='WARNING') as logs:
            with self.assertRaises(ServiceError) as caught:
                post_service('embedding', '/embeddings', {})
        self.assertEqual(caught.exception.http_status, 429)
        self.assertIn('rate limited', logs.output[0])
        self.assertNotIn('private-key', logs.output[0])


if __name__ == '__main__':
    unittest.main()
