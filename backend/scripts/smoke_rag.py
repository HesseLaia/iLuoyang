"""Live integration check. --generate enables two bounded DeepSeek requests."""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from backend.providers import ServiceError
from backend.rag import INDEX, ROOT, answer, build_index, corpus, retrieve

CASES = [
    ('How tall is the central Buddha?', 'fengxian-buddha-01'),
    ('During which dynasty was Fengxian created?', 'fengxian-period-01'),
    ('What figures make up the nine statues?', 'fengxian-ensemble-01'),
    ('卢舍那大佛有多高？', 'fengxian-buddha-01'),
]


def run(generate=False):
    data, _ = corpus()
    result = {'recordedAt': datetime.now(timezone.utc).isoformat(),
              'embeddingModel': 'BAAI/bge-m3', 'corpusVersion': data['corpusVersion'],
              'indexedLanguage': 'zh', 'retrieval': [], 'generation': [],
              'note': 'Small integration sample, not general accuracy or factual support certification.'}
    if not INDEX.exists():
        result['indexBuild'] = build_index()
    for question, expected in CASES:
        hits, usage = retrieve(question, 'longmen', 'fengxian')
        result['retrieval'].append({'question': question, 'expectedTop': expected,
            'actualTop': hits[0]['chunkId'] if hits else None,
            'passed': bool(hits and hits[0]['chunkId'] == expected), 'usage': usage,
            'hits': [{'chunkId': h['chunkId'], 'score': h['score']} for h in hits]})
    if generate:
        result['generation'].append({'input': CASES[0][0],
            'output': answer('longmen', 'fengxian', question=CASES[0][0])})
        result['generation'].append({'input': {'mode': 'narration', 'language': 'zh'},
            'output': answer('longmen', 'fengxian', narration_language='zh')})
    result['retrievalCasesPassed'] = sum(r['passed'] for r in result['retrieval'])
    return result


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--generate', action='store_true')
    args = parser.parse_args()
    try:
        result = run(args.generate)
        ROOT.joinpath('artifacts').mkdir(exist_ok=True)
        ROOT.joinpath('artifacts', 'live-smoke.json').write_text(
            json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
        print(json.dumps(result, ensure_ascii=False, indent=2))
        sys.exit(0 if result['retrievalCasesPassed'] == len(CASES) else 2)
    except ServiceError as exc:
        print(json.dumps({'status': 'error', 'errorCode': exc.code, 'httpStatus': exc.http_status}))
        sys.exit(1)
