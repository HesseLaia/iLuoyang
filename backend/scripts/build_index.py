"""Build once, reuse at runtime. Uses the selected free embedding API."""
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from backend.providers import ServiceError
from backend.rag import build_index

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    try:
        print(json.dumps(build_index(), ensure_ascii=False, indent=2))
    except ServiceError as exc:
        print(json.dumps({'status': 'error', 'errorCode': exc.code, 'httpStatus': exc.http_status}))
        sys.exit(1)
