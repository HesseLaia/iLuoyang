"""Small fixed-set evaluation: real providers, in-process FastAPI, bounded cost.

Instrumentation observes existing retrieval/provider functions without changing
their results. No judge model, automatic retries, or production deployment.
"""
import argparse
import hashlib
import json
import math
import re
import subprocess
import sys
import time
from datetime import datetime, timezone
from decimal import Decimal
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
import httpx
from fastapi.testclient import TestClient
from backend import app as api, rag, providers
from backend.scripts.check_environment import read_config

REPO = Path(__file__).resolve().parents[2]
CODE_FILES = ['backend/app.py', 'backend/rag.py', 'backend/providers.py',
              'backend/guide.py', 'backend/official_info.py',
              'backend/scripts/evaluate_project.py']


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def balance():
    cfg = read_config()
    key = cfg.get('CHAT_API_KEY') or cfg.get('DEEPSEEK_API_KEY')
    response = httpx.get('https://api.deepseek.com/user/balance',
                        headers={'Authorization': 'Bearer ' + key}, timeout=20)
    response.raise_for_status()
    rows = [r for r in response.json()['balance_infos'] if r['currency'] == 'CNY']
    if len(rows) != 1:
        raise RuntimeError('A single CNY balance is required for the cost guard.')
    return Decimal(rows[0]['total_balance'])


def semantic_top(query_vector, area, location, limit, global_scope):
    data, _ = rag.corpus()
    index = json.loads(rag.INDEX.read_text(encoding='utf-8'))
    vectors = dict(zip(index['chunkIds'], index['vectors']))
    norm = math.sqrt(sum(x*x for x in query_vector))
    query_vector = [x/norm for x in query_vector]
    candidates = [c for c in data['chunks'] if global_scope or
                  (c['areaId'] == area and c['locationId'] in (None, location))]
    candidates.sort(key=lambda c: (-sum(a*b for a, b in zip(query_vector, vectors[c['chunkId']])), c['chunkId']))
    selected, groups = [], set()
    for chunk in candidates:
        if chunk['contentGroupId'] not in groups:
            selected.append(chunk['chunkId'])
            groups.add(chunk['contentGroupId'])
        if len(selected) >= limit:
            break
    return selected


def evidence_covered(ids, groups):
    return all(bool(set(group) & set(ids)) for group in groups)


def run(dataset_path, out, selected=None):
    out = out.resolve()
    if out.exists():
        raise RuntimeError('Output already exists; keep original runs immutable and choose a new folder.')
    dataset_bytes = dataset_path.read_bytes()
    dataset = json.loads(dataset_bytes)
    cases = dataset['cases']
    if selected:
        cases = [c for c in cases if c['id'] in selected.split(',')]
        if not cases:
            raise RuntimeError('No selected cases.')
    data, corpus_hash = rag.corpus()
    index = json.loads(rag.INDEX.read_text(encoding='utf-8'))
    if index['corpusHash'] != corpus_hash:
        raise RuntimeError('Index does not match corpus; do not rebuild implicitly.')
    start_balance = balance()
    out.mkdir(parents=True)
    (out/'dataset.json').write_bytes(dataset_bytes)
    (out/'corpus_snapshot.json').write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
    for name in CODE_FILES:
        dest = out/'code_snapshot'/name
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes((REPO/name).read_bytes())
    cfg = read_config()
    metadata = {
        'startedAt': datetime.now(timezone.utc).isoformat(),
        'execution': 'In-process FastAPI TestClient with live upstream APIs; not browser, Render, or network-load testing.',
        'datasetSha256': hashlib.sha256(dataset_bytes).hexdigest(),
        'gitHead': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=REPO).decode().strip(),
        'codeHashes': {name: digest(REPO/name) for name in CODE_FILES},
        'corpusVersion': data['corpusVersion'], 'corpusHash': corpus_hash,
        'chunkCount': len(data['chunks']), 'chatModel': cfg.get('CHAT_MODEL'),
        'embeddingModel': cfg.get('EMBEDDING_MODEL'),
        'embeddingBaseUrl': cfg.get('EMBEDDING_BASE_URL'),
        'maxOutputTokens': cfg.get('MAX_OUTPUT_TOKENS', '600'),
        'startingBalanceCNY': str(start_balance), 'balanceStopThresholdCNY': '0.50',
        'maxModelCalls': 32, 'maxEmbeddingCalls': 32,
        'reviewStatus': 'Raw observations plus automated checks; independent human review not performed.',
        'note': 'Balance changes may include other account activity and may be rounded or delayed. They are not exact per-request invoices.',
    }
    report = {'metadata': metadata, 'cases': []}
    current = None
    totals = {'modelCalls': 0, 'embeddingCalls': 0}
    last_vector = None
    original_post = providers.post_service
    original_retrieve = rag.retrieve
    original_official = rag.official_hits

    def save():
        temp = out/'run.tmp'
        temp.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
        temp.replace(out/'run.json')

    def observed_post(kind, path, payload):
        nonlocal last_vector
        counter = 'embeddingCalls' if kind == 'embedding' else 'modelCalls'
        if totals[counter] >= metadata['maxEmbeddingCalls' if kind == 'embedding' else 'maxModelCalls']:
            raise RuntimeError('Evaluation call budget exhausted.')
        totals[counter] += 1
        entry = {'kind': kind, 'payload': payload, 'seconds': None}
        current['providerCalls'].append(entry)
        started = time.perf_counter()
        try:
            result = original_post(kind, path, payload)
            entry['usage'] = result.get('usage', {})
            if kind == 'embedding':
                rows = sorted(result.get('data', []), key=lambda r: r['index'])
                last_vector = rows[0]['embedding'] if len(rows) == 1 else None
                entry['responseSummary'] = {'vectors': len(rows), 'dimensions': len(rows[0]['embedding']) if rows else 0}
            else:
                entry['response'] = result
            return result
        except providers.ServiceError as exc:
            entry['errorCode'], entry['upstreamStatus'] = exc.code, exc.http_status
            raise
        finally:
            entry['seconds'] = round(time.perf_counter()-started, 3)

    def observed_retrieve(query, area, location, limit=3, global_scope=False):
        nonlocal last_vector
        last_vector = None
        started = time.perf_counter()
        hits, usage = original_retrieve(query, area, location, limit=limit, global_scope=global_scope)
        semantic = semantic_top(last_vector, area, location, limit, global_scope) if last_vector else []
        current['retrievals'].append({'query': query, 'areaId': area, 'locationId': location,
            'k': limit, 'globalScope': global_scope, 'hybridTopK': [h['chunkId'] for h in hits],
            'semanticTopK': semantic, 'hits': hits, 'seconds': round(time.perf_counter()-started, 3)})
        return hits, usage

    def observed_official(*args, **kwargs):
        started = time.perf_counter()
        hits, targets = original_official(*args, **kwargs)
        current['officialReads'].append({'hits': hits, 'targets': targets,
                                        'seconds': round(time.perf_counter()-started, 3)})
        return hits, targets

    api.calls = 0
    try:
        with patch.object(providers, 'post_service', observed_post), \
                patch.object(rag, 'retrieve', observed_retrieve), \
                patch.object(rag, 'official_hits', observed_official), TestClient(api.app) as client:
            for case in cases:
                now_balance = balance()
                if start_balance-now_balance >= Decimal('0.50'):
                    metadata['stoppedReason'] = 'Balance stop threshold reached before next case.'
                    break
                history = case.get('history', [])
                if case.get('historyFrom'):
                    previous = next((x for x in report['cases'] if x['id'] == case['historyFrom']), None)
                    if not previous or previous.get('httpStatus') != 200:
                        report['cases'].append({'id': case['id'], 'skippedReason': 'Prerequisite interaction was not available.'})
                        save()
                        continue
                    loc = {k: previous['request'][k] for k in ('areaId','locationId')}
                    history = [{**loc,'role':'user','content':previous['request']['question']},
                               {**loc,'role':'assistant','content':previous['actual']['text'][:1000]}]
                request = {'areaId': case['areaId'], 'locationId': case['locationId']}
                if case['category'] == 'narration':
                    endpoint = '/narration'
                    request['narrationLanguage'] = case['language']
                else:
                    endpoint = '/chat'
                    request.update(question=case['question'], history=history)
                current = {'id': case['id'], 'category': case['category'], 'endpoint': endpoint,
                           'request': request, 'providerCalls': [], 'retrievals': [], 'officialReads': []}
                started = time.perf_counter()
                try:
                    response = client.post(endpoint, json=request)
                    actual = response.json()
                    current.update(httpStatus=response.status_code, actual=actual)
                    is_ok = response.status_code == 200
                    mode = actual.get('answerMode', 'knowledge_base')
                    current['checks'] = {
                        'apiSuccess': is_ok,
                        'language': is_ok and actual.get('answerLanguage') == case['language'] and rag.text_language_matches(actual.get('text',''), case['language']),
                        'route': is_ok and mode in case['allowedModes'],
                        'status': is_ok and actual.get('status') in case['allowedStatuses'],
                    }
                    if case.get('goldGroups') and current['retrievals']:
                        retrieval = current['retrievals'][-1]
                        current['retrievalChecks'] = {name: evidence_covered(retrieval[key], case['goldGroups'])
                            for name,key in [('hybridCoverage','hybridTopK'),('semanticCoverage','semanticTopK')]}
                    if mode == 'knowledge_base' and is_ok and actual.get('status') == 'ok':
                        inline = set(re.findall(r'\[([^\[\]]+)\]', actual['text']))
                        current['checks']['citationStructure'] = bool(inline) and inline == {s['chunkId'] for s in actual.get('sources',[])}
                    elif mode == 'model_supplement' and is_ok:
                        notice = 'Model supplement' if case['language'] == 'en' else '模型补充'
                        current['checks']['supplementLabel'] = notice in actual.get('text','') and not actual.get('sources')
                    elif mode.startswith('official') and is_ok:
                        current['checks']['officialCheckDate'] = bool(actual.get('checkedAt'))
                except Exception as exc:
                    current['exception'] = {'type': type(exc).__name__, 'message': str(exc)[:300]}
                current['seconds'] = round(time.perf_counter()-started, 3)
                report['cases'].append(current)
                metadata['calls'] = dict(totals)
                save()
                print(json.dumps({'id': case['id'], 'http': current.get('httpStatus'), 'checks': current.get('checks'),
                                  'retrieval': current.get('retrievalChecks'), 'seconds': current['seconds']}, ensure_ascii=False), flush=True)
    finally:
        metadata['calls'] = totals
        metadata['finishedAt'] = datetime.now(timezone.utc).isoformat()
        try:
            end = balance()
            metadata['endingBalanceCNY'] = str(end)
            metadata['observedBalanceChangeCNY'] = str(start_balance-end)
        except Exception:
            metadata['endingBalanceCNY'] = None
        save()
    return report


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dataset', type=Path, default=REPO/'backend/data/project-eval-v1.json')
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--only')
    args = parser.parse_args()
    run(args.dataset, args.output, args.only)
