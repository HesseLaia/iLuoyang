"""Small API clients with bounded requests and redacted errors."""
import logging
import math
import re
from urllib.parse import urlparse

import httpx

from backend.scripts.check_environment import read_config

logger = logging.getLogger('uvicorn.error')


def upstream_error_summary(response, secret):
    """Only log structured provider errors, never HTML pages or request payloads."""
    try:
        body = response.json()
    except ValueError:
        return 'non-JSON upstream error'
    if not isinstance(body, dict):
        return 'unrecognized upstream error'
    error = body.get('error', body)
    if not isinstance(error, dict):
        return 'unrecognized upstream error'
    summary = ' '.join(str(error.get(field, '')) for field in ('code', 'type', 'message'))
    summary = summary.replace(secret, '[REDACTED]') if secret else summary
    summary = re.sub(r'(?i)bearer\s+\S+|sk-[A-Za-z0-9_-]+', '[REDACTED]', summary)
    return summary[:500].strip() or 'unspecified upstream error'


class ServiceError(Exception):
    def __init__(self, code, http_status=None):
        self.code = code
        self.http_status = http_status
        super().__init__(code)


def post_service(kind, path, payload):
    config = read_config()
    prefix = 'EMBEDDING' if kind == 'embedding' else 'CHAT'
    base = config.get(prefix + '_BASE_URL', '').rstrip('/')
    key = config.get(prefix + '_API_KEY')
    if kind == 'chat':
        key = key or config.get('DEEPSEEK_API_KEY')
    # Both embedding endpoints are published by SiliconFlow. Select explicitly
    # through configuration; never switch models or paid tiers automatically.
    expected = ({'api.siliconflow.cn', 'api-st.siliconflow.cn'} if kind == 'embedding'
                else {'api.deepseek.com'})
    if urlparse(base).hostname not in expected or not base.startswith('https://') or not key:
        raise ServiceError(kind + '_configuration_error')
    try:
        timeout = min(max(float(config.get('REQUEST_TIMEOUT_SECONDS', '30')), 1), 60)
        response = httpx.post(base + path, headers={'Authorization': f'Bearer {key}'},
                              json=payload, timeout=timeout, follow_redirects=False)
        if response.status_code != 200:
            logger.warning('Upstream %s HTTP %s: %r', kind, response.status_code,
                           upstream_error_summary(response, key))
            raise ServiceError(kind + '_http_error', response.status_code)
        return response.json()
    except httpx.TimeoutException:
        raise ServiceError(kind + '_timeout') from None
    except httpx.HTTPError:
        raise ServiceError(kind + '_network_error') from None
    except ValueError:
        raise ServiceError(kind + '_invalid_response') from None


def embed(texts):
    config = read_config()
    model = config.get('EMBEDDING_MODEL')
    # Only the explicitly selected free model is used, with no paid fallback.
    if model != 'BAAI/bge-m3':
        raise ServiceError('embedding_model_not_allowed')
    if not texts or len(texts) > 32 or any(not t.strip() or len(t) > 4000 for t in texts):
        raise ValueError('Embedding batch must contain 1–32 nonempty short texts.')
    data = post_service('embedding', '/embeddings', {'model': model, 'input': texts,
                                                     'encoding_format': 'float'})
    try:
        if data.get('model', model) != model:
            raise ValueError()
        rows = sorted(data['data'], key=lambda r: r['index'])
        if [r['index'] for r in rows] != list(range(len(texts))):
            raise ValueError()
        vectors = [r['embedding'] for r in rows]
        if any(len(v) != 1024 or not all(isinstance(x, (int, float)) and
                not isinstance(x, bool) and math.isfinite(x) for x in v) for v in vectors):
            raise ValueError()
        if any(sum(x*x for x in v) == 0 for v in vectors):
            raise ValueError()
        return vectors, data.get('usage', {})
    except (KeyError, ValueError, TypeError):
        raise ServiceError('embedding_invalid_response') from None


def chat(messages, max_tokens=600):
    config = read_config()
    if sum(len(m['content']) for m in messages) > 16000:
        raise ValueError('Model context exceeds project limit.')
    data = post_service('chat', '/chat/completions', {
        'model': config.get('CHAT_MODEL'), 'messages': messages,
        'max_tokens': min(max_tokens, int(config.get('MAX_OUTPUT_TOKENS', '600')), 900),
        'stream': False, 'thinking': {'type': 'disabled'},
        'response_format': {'type': 'json_object'},
    })
    try:
        if data['choices'][0].get('finish_reason') != 'stop':
            raise ValueError()
        return data['choices'][0]['message']['content'], data.get('usage', {})
    except (KeyError, IndexError, TypeError, ValueError):
        raise ServiceError('chat_invalid_response') from None
