"""Rebuild the offline evaluation tables from preserved observations and review.

This script makes no network or model calls and does not modify original runs.
"""
import argparse
import csv
import json
import math
import statistics
from collections import Counter
from pathlib import Path


def summarize(root):
    review = json.loads((root / 'review.json').read_text(encoding='utf-8'))
    runs = {name: json.loads((root / name / 'run.json').read_text(encoding='utf-8'))
            for name in ('baseline', 'retest')}
    dataset = json.loads((root / 'baseline/dataset.json').read_text(encoding='utf-8'))
    questions = {c['id']: c for c in dataset['cases']}
    results, rows = {}, []
    for name, run in runs.items():
        cases = run['cases']
        seconds = sorted(c['seconds'] for c in cases)
        tokens = {kind: {'prompt_tokens': 0, 'completion_tokens': 0, 'total_tokens': 0}
                  for kind in ('chat', 'embedding')}
        for c in cases:
            for call in c['providerCalls']:
                for key in tokens[call['kind']]:
                    tokens[call['kind']][key] += call.get('usage', {}).get(key, 0)
            r = review[name][c['id']]
            rows.append({'run': name, 'id': c['id'], 'category': c['category'],
                         'language': questions[c['id']]['language'],
                         'question': questions[c['id']].get('question') or '(narration)',
                         'http': c['httpStatus'], 'mode': c['actual'].get('answerMode', 'knowledge_base'),
                         'seconds': c['seconds'], 'verdict': r['verdict'], 'note': r['note'],
                         'answer': c['actual']['text']})
        primary = [c for c in cases if c['category'] in ('knowledge', 'followup', 'cross_area')]
        checks = {}
        for key in sorted({key for c in cases for key in c.get('checks', {})}):
            selected = [c['checks'][key] for c in cases if key in c.get('checks', {})]
            checks[key] = {'passed': sum(selected), 'total': len(selected)}
        results[name] = {
            'cases': len(cases), 'automaticChecks': checks,
            'primaryEvidenceCoverage': {key: {'passed': sum(c['retrievalChecks'][key] for c in primary),
                                               'total': len(primary)}
                                        for key in ('hybridCoverage', 'semanticCoverage')},
            'contentReview': dict(Counter(review[name][c['id']]['verdict'] for c in cases)),
            'answerModes': dict(Counter(c['actual'].get('answerMode', 'knowledge_base') for c in cases)),
            'latencySeconds': {'mean': round(statistics.mean(seconds), 3),
                               'median': round(statistics.median(seconds), 3),
                               'p95NearestRank': seconds[math.ceil(.95*len(seconds))-1],
                               'min': seconds[0], 'max': seconds[-1],
                               'note': 'Local in-process latency; includes mixed answer routes and live providers, excludes Render and browser.'},
            'calls': run['metadata']['calls'], 'tokens': tokens,
            'balance': {k: run['metadata'].get(k) for k in ('startingBalanceCNY', 'endingBalanceCNY', 'observedBalanceChangeCNY')}
        }
    output = {'reviewer': review['reviewer'], 'uniqueCases': len(questions),
              'repeatedCases': len(runs['retest']['cases']), 'runs': results}
    (root/'summary.json').write_text(json.dumps(output, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    with (root/'case_review.csv').open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    lines = ['# 逐题证据审阅', '', '审阅者：助手。没有独立人工评分，也没有调用付费裁判模型。自动检查通过不等于每个陈述均有证据。', '',
             '判定：通过=关键要点及主要描述有据且没有明显跑题；部分通过=核心正确但有证据、精确性或聚焦问题；失败=关键错误或边界失守。', '',
             '首轮和复测分开列示，原始输出不做事后修改。每题预设参考要点在 baseline/dataset.json，实际检索证据和模型原始输出在各轮 run.json。', '']
    for q in dataset['cases']:
        cid = q['id']
        lines.extend([f'## {cid} · {q["category"]} · {q["language"]}', '',
                      '**问题/场景：** '+(q.get('question') or f'{q["areaId"]}/{q["locationId"]} 开场讲解'), '',
                      '**预设参考要点：** '+json.dumps(q.get('referencePoints', []), ensure_ascii=False), '',
                      '**必要证据组：** '+json.dumps(q.get('goldGroups', []), ensure_ascii=False), ''])
        for name, run in runs.items():
            c = next((c for c in run['cases'] if c['id'] == cid), None)
            if c is None:
                continue
            r = review[name][cid]
            lines.extend([f'### {name} — {r["verdict"]}', '',
                          f'HTTP {c["httpStatus"]}；{c["actual"].get("answerMode", "knowledge_base")}；{c["seconds"]}秒。', '',
                          c['actual']['text'], '', '**审阅：** '+r['note'], ''])
            if c['retrievals']:
                hit = c['retrievals'][-1]
                lines.extend(['实际检索 query：`'+hit['query']+'`', '',
                              '混合 Top-K：`'+', '.join(hit['hybridTopK'])+'`', '',
                              '纯语义 Top-K：`'+', '.join(hit['semanticTopK'])+'`', ''])
    (root/'CASE_REVIEW.md').write_text('\n'.join(lines)+'\n', encoding='utf-8')
    return output


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    args = parser.parse_args()
    print(json.dumps(summarize(args.directory), ensure_ascii=True, indent=2))
