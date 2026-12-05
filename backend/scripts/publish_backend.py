"""Publish this RAG batch from a normal local terminal. Default is read-only review."""
import argparse
from datetime import datetime, timezone, timedelta
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
DOCS = ['BAIMA_RESEARCH_DRAFT.md', 'FENGXIAN_CORPUS.md', 'FENGXIAN_RESEARCH_DRAFT.md', 'FENGXIAN_STYLE_ANSWERS.md', 'FENGXIAN_TOURISM_DRAFT.md', 'FENGXIAN_V3_ANSWERS.md', 'LAOJUN_RESEARCH_DRAFT.md', 'LOCATION_COVERAGE.md', 'LOCATION_GAP_ANSWERS.md', 'LOCATION_GAP_RESEARCH_DRAFT.md', 'MULTI_AREA_ANSWERS.md', 'MULTI_AREA_CORPUS.md', 'OTHER_AREAS_RESEARCH.md', 'RAG_ACTIONS_PLAN.md', 'RAG_ANSWER_STYLE.md', 'RAG_BACKEND_INTEGRATION.md', 'RAG_FLOW.md', 'RAG_PROGRESS.md', 'RAG_RESEARCH_AND_EVALUATION.md', 'RAG_TASK_PROMPT.md', 'RAG_USER_FEEDBACK.md', 'RAG_VALIDATION_2026-12-05.md', 'TOMB_MUSEUM_RESEARCH_DRAFT.md', 'VISIT_ORDER_RESEARCH.md']

def git(*args, data=None):
    result = subprocess.run(['git', *args], cwd=ROOT, input=data, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if result.returncode:
        raise RuntimeError(result.stderr.decode('utf-8', errors='replace').strip() or result.stdout.decode('utf-8', errors='replace').strip())
    return result.stdout.decode('utf-8', errors='replace').strip()

def readme_for_commit():
    base = git('show', 'HEAD:README.md') + '\n'
    working = (ROOT/'README.md').read_text(encoding='utf-8')
    marker = '## RAG 后端与前后端分工'
    if marker not in base:
        section = working[working.index(marker):working.index('## 项目资料')]
        base = base.replace('## 项目资料', section + '## 项目资料', 1)
    if '| `backend/` |' not in base:
        base = base.replace('| `prototype/` |', '| `backend/` | 独立 FastAPI RAG 后端、语料与测试 | 是；密钥和生成文件除外 |\n| `extensions/` | 资料研究代理规范与记录 | 是 |\n| `prototype/` |', 1)
    return base

def run(push):
    remote = git('remote', 'get-url', 'origin')
    if remote.rstrip('/').lower() not in ('https://github.com/hesselaia/iluoyang.git', 'git@github.com:hesselaia/iluoyang.git'):
        raise RuntimeError('Unexpected origin. Review the remote before publishing.')
    scopes = ['backend', 'extensions/cultural-researcher', *['docs/'+name for name in DOCS]]
    files = git('ls-files', '--cached', '--others', '--exclude-standard', '--', *scopes).splitlines()
    files = sorted(set(files))
    if not files:
        raise RuntimeError('No RAG source files found.')
    patterns = [r'sk-[A-Za-z0-9_-]{16,}', r'gh[pousr]_[A-Za-z0-9]{20,}', r'github_pat_[A-Za-z0-9_]{20,}', r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----']
    for name in files:
        path = ROOT/name
        if path.name == '.env' or any(part in ('.venv', 'artifacts', '__pycache__') for part in path.parts):
            raise RuntimeError('Excluded local file found in release: '+name)
        text = path.read_text(encoding='utf-8-sig')
        if any(re.search(pattern, text) for pattern in patterns):
            raise RuntimeError('Possible credential found in '+name+'; publishing stopped.')
    readme = readme_for_commit()
    print(f'Reviewed {len(files)} RAG files plus a scoped README update. Frontend source and docs/HANDOVER.md excluded.')
    if not push:
        print('Read-only review complete. Use --push in your normal terminal to commit and push.')
        return
    if git('diff', '--cached', '--name-only'):
        raise RuntimeError('Existing staged changes detected. Unstage or commit those separately first.')
    git('fetch', 'origin')
    branch = 'rag/backend-' + datetime.now(timezone(timedelta(hours=8))).strftime('%Y%m%d-%H%M%S')
    git('switch', '-c', branch, 'origin/main')
    # Original working README edits stay local; only the RAG additions enter this commit.
    readme = readme_for_commit()
    git('add', '--', *scopes)
    blob = git('hash-object', '-w', '--stdin', data=readme.encode('utf-8'))
    git('update-index', '--add', '--cacheinfo', '100644', blob, 'README.md')
    changed = git('diff', '--cached', '--name-only').splitlines()
    if any(not (name == 'README.md' or name.startswith('backend/') or name.startswith('extensions/cultural-researcher/') or name in ['docs/'+d for d in DOCS]) for name in changed):
        raise RuntimeError('Unexpected staged path; publishing stopped.')
    print(git('diff', '--cached', '--stat'))
    print(git('commit', '-m', 'Add bilingual RAG backend and cultural research workflow'))
    git('push', '-u', 'origin', branch)
    head = git('rev-parse', 'HEAD')
    published = git('ls-remote', '--heads', 'origin', 'refs/heads/'+branch).split()[0]
    if head != published:
        raise RuntimeError('Remote verification failed.')
    print('Published and verified: https://github.com/HesseLaia/iLuoyang/tree/'+branch)
    print('Commit: '+head)
    print('Frontend source unchanged. Original unrelated README changes remain local.')

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--push', action='store_true', help='Create a new branch, commit the reviewed RAG paths and push.')
    args = parser.parse_args()
    try:
        run(args.push)
    except (RuntimeError, OSError, UnicodeError) as exc:
        print('Publishing stopped: '+str(exc), file=sys.stderr)
        sys.exit(1)
