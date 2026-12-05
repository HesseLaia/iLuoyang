"""Three real turns, feeding actual assistant replies into the next request."""
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from backend.rag import ROOT, answer, corpus


def run():
    history, rows = [], []
    questions = ['Who is the central Buddha?', 'How tall is he?', '那他是哪一年完成的？']
    for question in questions:
        result = answer('longmen', 'fengxian', question, history=history)
        rows.append({'question': question, 'actual': result})
        history.extend([{'role': 'user', 'content': question, 'areaId': 'longmen', 'locationId': 'fengxian'},
                        {'role': 'assistant', 'content': result['text'], 'areaId': 'longmen', 'locationId': 'fengxian'}])
        print(json.dumps({'question': question, 'status': result['status'],
                          'language': result['answerLanguage'], 'text': result['text']}, ensure_ascii=False), flush=True)
    report = {'recordedAt': datetime.now(timezone.utc).isoformat(), 'corpusVersion': corpus()[0]['corpusVersion'],
              'codeHash': hashlib.sha256((ROOT/'rag.py').read_bytes()).hexdigest(), 'turns': rows}
    report['passed'] = (all(r['actual']['status'] == 'ok' for r in rows)
                        and [r['actual']['answerLanguage'] for r in rows] == ['en', 'en', 'zh']
                        and '17.14' in rows[1]['actual']['text'] and '675' in rows[2]['actual']['text'])
    (ROOT/'artifacts'/'dialogue-final.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    return report


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(0 if run()['passed'] else 2)
