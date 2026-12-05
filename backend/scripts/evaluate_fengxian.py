"""Run small live reference cases; results need manual factual review."""
import argparse
import hashlib
from datetime import datetime, timezone
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from backend.providers import ServiceError
from backend.rag import ROOT, answer, corpus, text_language_matches


def run(only=None, report_name='fengxian-eval.json'):
    cases = json.loads((ROOT/'data'/'fengxian.eval.json').read_text(encoding='utf-8'))
    if only:
        cases = [c for c in cases if c['id'] in only.split(',')]
    data, digest = corpus()
    output = {'recordedAt': datetime.now(timezone.utc).isoformat(), 'corpusVersion': data['corpusVersion'],
              'corpusHash': digest, 'codeHash': hashlib.sha256((ROOT/'rag.py').read_bytes()).hexdigest(),
              'chatModel': 'deepseek-flash', 'embeddingModel': 'BAAI/bge-m3',
              'cases': [], 'scope': 'Small authored reference set. Automated assertions are not general accuracy.'}
    path = ROOT/'artifacts'/Path(report_name).name
    path.parent.mkdir(exist_ok=True)
    for case in cases:
        row = {'reference': case}
        try:
            result = answer(case.get('areaId', 'longmen'), case.get('locationId', 'fengxian'),
                            question=case.get('question'), history=case.get('history', []),
                            narration_language=case['language'])
            row['actual'] = result
            hits = {h['chunkId'] for h in result['debug']['hits']}
            row['checks'] = {'status': result['status'] == case['status'],
                             'languageField': result['answerLanguage'] == case['language'],
                             'textLanguageHeuristic': text_language_matches(result['text'], case['language']),
                             'referenceEvidenceInTopK': not case['evidence'] or bool(hits & set(case['evidence'])),
                             'referenceFacts': all(s.casefold() in result['text'].casefold() for s in case.get('mustContain', []))}
            row['passed'] = all(row['checks'].values())
        except ServiceError as exc:
            row.update({'passed': False, 'errorCode': exc.code, 'httpStatus': exc.http_status})
        output['cases'].append(row)
        output['automatedChecksPassed'] = sum(r['passed'] for r in output['cases'])
        path.write_text(json.dumps(output, ensure_ascii=False, indent=2), encoding='utf-8')
        print(json.dumps({'id': case['id'], 'passed': row['passed'], 'checks': row.get('checks'),
                          'errorCode': row.get('errorCode')}, ensure_ascii=False), flush=True)
    print(json.dumps({'report': str(path.relative_to(ROOT.parent)), 'passed': output['automatedChecksPassed'],
                      'total': len(output['cases'])}), flush=True)
    return output


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--only')
    parser.add_argument('--report', default='fengxian-eval.json')
    args = parser.parse_args()
    result = run(args.only, args.report)
    sys.exit(0 if all(r['passed'] for r in result['cases']) else 2)
