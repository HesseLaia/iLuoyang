"""Tiny bilingual lexical baseline, not semantic/vector retrieval or generation."""
import argparse
import json
from pathlib import Path
import re
import sys

CORPUS = Path(__file__).resolve().parents[1] / 'data' / 'fengxian.seed.json'


def tokens(text):
    text = text.casefold()
    latin = re.findall(r'[a-z0-9]+', text)
    chinese = re.findall(r'[\u4e00-\u9fff]+', text)
    return set(latin + [part[i:i+2] for part in chinese for i in range(len(part)-1)])


def search(query, area='longmen', location='fengxian', limit=3):
    corpus = json.loads(CORPUS.read_text(encoding='utf-8'))
    expanded = query.casefold()
    for term in corpus['terminology']:
        names = [term['canonical'], *term['aliases']]
        if any(name.casefold() in expanded for name in names):
            expanded += ' ' + ' '.join(names)
    query_tokens = tokens(expanded)
    sources = {s['sourceId']: s for s in corpus['sources']}
    hits = []
    for chunk in corpus['chunks']:
        if chunk['areaId'] != area or chunk['locationId'] not in (None, location):
            continue
        searchable = ' '.join([chunk['zh'], chunk['en'], *chunk['topics']])
        overlap = query_tokens & tokens(searchable)
        # Scores only rank lexical matches; they do not establish sufficient evidence.
        if overlap:
            hits.append({**chunk, 'score': len(overlap), 'source': sources[chunk['sourceId']]})
    return sorted(hits, key=lambda h: (-h['score'], h['chunkId']))[:limit]


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('query')
    parser.add_argument('--area', default='longmen')
    parser.add_argument('--location', default='fengxian')
    args = parser.parse_args()
    print(json.dumps({'retrievalMode': 'lexical', 'query': args.query,
                      'hits': search(args.query, args.area, args.location)}, ensure_ascii=False, indent=2))
