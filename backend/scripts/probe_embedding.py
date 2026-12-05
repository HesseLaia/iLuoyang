"""One free embedding call; prints no keys and no full vectors."""
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from backend.providers import ServiceError, embed


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    try:
        vectors, usage = embed(['奉先寺的主尊为卢舍那佛。', 'Who is the main Buddha at Fengxian?'])
        print(json.dumps({'status': 'ok', 'model': 'BAAI/bge-m3',
                          'vectorCount': len(vectors), 'dimensions': len(vectors[0]),
                          'usage': usage}, ensure_ascii=False, indent=2))
    except ServiceError as exc:
        print(json.dumps({'status': 'error', 'errorCode': exc.code, 'httpStatus': exc.http_status}))
        sys.exit(1)
