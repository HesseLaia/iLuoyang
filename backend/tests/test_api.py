import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend import app as api
from backend.providers import ServiceError


class ApiTests(unittest.TestCase):
    def setUp(self):
        api.calls = 0
        self.client = TestClient(api.app)
        self.payload = {'areaId': 'longmen', 'locationId': 'fengxian', 'question': 'How tall is Buddha?'}

    def test_health_and_schema(self):
        self.assertEqual(self.client.get('/health').status_code, 200)
        self.assertIn('/chat', self.client.get('/openapi.json').json()['paths'])
        result = self.client.get('/')
        self.assertEqual(result.status_code, 200)
        self.assertIn('text/html', result.headers['content-type'])

    def test_body_limit(self):
        result = self.client.post('/chat', content=b'x'*32001, headers={'Content-Type': 'application/json'})
        self.assertEqual(result.status_code, 413)

    def test_invalid_input(self):
        self.assertEqual(self.client.post('/chat', json={**self.payload, 'question': ''}).status_code, 422)
        self.assertEqual(self.client.post('/chat', json={**self.payload, 'uiLanguage': 'zh'}).status_code, 422)
        self.assertEqual(self.client.post('/chat', json={**self.payload, 'locationId': 'murals'}).status_code, 422)

    def test_cors_origin(self):
        result = self.client.options('/chat', headers={'Origin': 'http://localhost:3000', 'Access-Control-Request-Method': 'POST'})
        self.assertEqual(result.headers.get('access-control-allow-origin'), 'http://localhost:3000')
        result = self.client.options('/chat', headers={'Origin': 'https://unlisted.example', 'Access-Control-Request-Method': 'POST'})
        self.assertNotIn('access-control-allow-origin', result.headers)

    def test_service_error_is_distinct_and_english(self):
        with patch.object(api, 'answer', side_effect=ServiceError('embedding_timeout')):
            result = self.client.post('/chat', json=self.payload)
        self.assertEqual(result.status_code, 503)
        self.assertEqual(result.json()['errorCode'], 'embedding_timeout')
        self.assertEqual(result.json()['answerLanguage'], 'en')

    def test_merged_frontend_ports_can_read_location_config(self):
        for origin in ('http://127.0.0.1:5120', 'http://localhost:5121', 'http://127.0.0.1:5122'):
            result = self.client.get('/guide-config', params={
                'areaId': 'longmen', 'locationId': 'lotus', 'language': 'en'
            }, headers={'Origin': origin})
            self.assertEqual(result.status_code, 200)
            self.assertEqual(result.headers.get('access-control-allow-origin'), origin)

    def test_debug_removed(self):
        with patch.object(api, 'answer', return_value={'status': 'ok', 'text': 'Answer', 'sources': [], 'debug': {'query': 'internal'}}):
            result = self.client.post('/chat', json=self.payload)
        self.assertEqual(result.status_code, 200)
        self.assertNotIn('debug', result.json())

    def test_upstream_status_is_available_without_provider_body(self):
        with patch.object(api, 'answer', side_effect=ServiceError('embedding_http_error', 403)):
            result = self.client.post('/chat', json=self.payload)
        self.assertEqual(result.status_code, 503)
        self.assertEqual(result.json()['upstreamStatus'], 403)
        self.assertNotIn('upstreamMessage', result.json())

    def test_missing_corpus_returns_200_insufficient(self):
        with patch('backend.rag.retrieve', return_value=([], {})):
            result = self.client.post('/narration', json={'areaId': 'museum', 'locationId': 'murals'})
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json()['status'], 'insufficient_evidence')

    def test_process_call_cap(self):
        api.calls = api.max_calls
        self.assertEqual(self.client.post('/chat', json=self.payload).status_code, 429)


if __name__ == '__main__':
    unittest.main()
