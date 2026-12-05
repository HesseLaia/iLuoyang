"""Offline configuration inventory. Never print credentials or make API calls."""
import importlib.util
import json
import os
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]


def read_config():
    config = {}
    path = ROOT / '.env'
    if path.exists():
        for line in path.read_text(encoding='utf-8-sig').splitlines():
            line = line.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            key, value = line.split('=', 1)
            config[key.strip()] = value.strip().strip('\"\'')
    config.update(os.environ)
    return config


def report():
    config = read_config()
    chat_key = config.get('CHAT_API_KEY') or config.get('DEEPSEEK_API_KEY')
    return {
        'python': sys.version.split()[0],
        'python_supported': sys.version_info >= (3, 11),
        'dependencies': {name: importlib.util.find_spec(name) is not None
                         for name in ('fastapi', 'uvicorn', 'httpx', 'pydantic')},
        'local_env_exists': (ROOT / '.env').exists(),
        'chat': {
            'base_url_configured': bool(config.get('CHAT_BASE_URL')),
            'model_configured': bool(config.get('CHAT_MODEL')),
            'key_configured': bool(chat_key),
            'live_verified': False,
        },
        'embedding': {
            'base_url_configured': bool(config.get('EMBEDDING_BASE_URL')),
            'model_configured': bool(config.get('EMBEDDING_MODEL')),
            'key_configured': bool(config.get('EMBEDDING_API_KEY')),
            'live_verified': False,
        },
        'note': 'Offline inventory only; no service availability or billing is inferred.',
    }


if __name__ == '__main__':
    print(json.dumps(report(), ensure_ascii=False, indent=2))
