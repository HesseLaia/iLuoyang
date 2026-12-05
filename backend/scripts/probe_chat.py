"""One short live DeepSeek request. No automatic retries; never log credentials."""
import json
import sys
from urllib.parse import urlparse

import httpx

from check_environment import read_config


def probe():
    config = read_config()
    base = config.get('CHAT_BASE_URL', '').rstrip('/')
    key = config.get('CHAT_API_KEY') or config.get('DEEPSEEK_API_KEY')
    model = config.get('CHAT_MODEL')
    if urlparse(base).hostname != 'api.deepseek.com' or not base.startswith('https://'):
        return {'status': 'configuration_error', 'message': 'Expected official HTTPS DeepSeek endpoint.'}
    if not key or not model:
        return {'status': 'configuration_error', 'message': 'Missing key or model.'}
    try:
        with httpx.Client(timeout=30, follow_redirects=False) as client:
            headers = {'Authorization': f'Bearer {key}'}
            models = client.get(base + '/models', headers=headers)
            if models.status_code != 200:
                return {'status': 'models_error', 'httpStatus': models.status_code}
            available = [m['id'] for m in models.json().get('data', [])]
            if model not in available:
                return {'status': 'model_unavailable', 'configuredModel': model,
                        'availableModels': available}
            response = client.post(base + '/chat/completions', headers=headers, json={
                'model': model,
                'messages': [{'role': 'user', 'content': 'Reply with exactly: API OK'}],
                'max_tokens': 32,
                'stream': False,
                'thinking': {'type': 'disabled'},
            })
            if response.status_code != 200:
                return {'status': 'chat_error', 'httpStatus': response.status_code,
                        'model': model}
            data = response.json()
            message = data['choices'][0]['message']['content']
            return {'status': 'ok', 'requestedModel': model, 'returnedModel': data.get('model'),
                    'replyMatchesExpected': message.strip() == 'API OK',
                    'usage': data.get('usage'), 'requests': {'models': 1, 'chat': 1}}
    except httpx.HTTPError as exc:
        return {'status': 'network_error', 'errorType': type(exc).__name__}
    except (KeyError, ValueError, TypeError):
        return {'status': 'invalid_response'}


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    result = probe()
    print(json.dumps(result, ensure_ascii=False, indent=2))
    sys.exit(0 if result['status'] == 'ok' else 1)
