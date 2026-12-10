"""Bounded, credential-free reads of curated official visitor pages.

Never accepts a URL from a question/model; never forwards provider credentials.
Successful reads are cached for ten minutes, with their original check timestamp.
"""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
import re
import threading
import time
from urllib.parse import urljoin, urlparse, urldefrag

import httpx

from backend.guide import build_actions, config

PAGES = {
    'longmen': ['https://www.lmsk.cn/Pwxx_id_2.html', 'https://www.lmsk.cn/Pwxx_id_1.html'],
    'museum': ['https://www.gumumuseum.com/guide'],
    'mountain': ['https://www.laojunshan.cn/'],
    # The official account has no verified direct public web endpoint.
    'temple': [],
}
HOSTS = {'www.lmsk.cn', 'lmsk.cn', 'www.gumumuseum.com', 'gumumuseum.com', 'www.laojunshan.cn', 'laojunshan.cn'}
PATTERNS = {
    'price': r'票价|门票|票种|全价票|半价票|免费.{0,20}(开放|参观)|常设展览免费|ticket|admission|price|cost|how much',
    'hours': r'开放时间|开馆|闭馆|开园|闭园|停止入|营业时间|几点|几点钟|open(?:ing)?|clos(?:e|ing)|hours',
    'booking': r'预约|订票|购票|实名|booking|reserv|book a|buy.{0,15}ticket',
}
# Page evidence needs actual visitor facts, rather than navigation words such as
# "门票" or "售票" that also occur on unrelated opening-hours pages.
EVIDENCE_PATTERNS = {
    'price': r'票价|门票价格|全价票|半价票|\d+(?:\.\d+)?\s*元|免费.{0,20}(开放|参观)|常设展览免费',
    'hours': r'开放时间|开馆|闭馆|开园|闭园|停止入|停止检票|清场时间|夏令时|冬令时|夏季|冬季|营业时间',
    'booking': r'预约|实名|购票二维码|官方微信|订票|票务订购',
}
CACHE = {}
LOCK = threading.Lock()
# All timestamps here are current Beijing time (UTC+8), not historical dates.
# A fixed offset avoids depending on an OS timezone database on Windows.
BEIJING_TIME = timezone(timedelta(hours=8))


def topics(question, history=()):
    found = [kind for kind, pattern in PATTERNS.items() if re.search(pattern, question, re.I)]
    if not found and re.fullmatch(r'\s*(那|那么|这个|那这个|明天|后天|今天|周末|节假日|and|what about|how about)[^。.!?？]{0,18}[。.!?？]?\s*',question,re.I):
        previous = next((m['content'] for m in reversed(history) if m.get('role')=='user'), '')
        found = [kind for kind, pattern in PATTERNS.items() if re.search(pattern, previous, re.I)]
    return found


def cultural_question(question):
    return bool(re.search(r'历史|文化|艺术|建筑|造像|雕刻|壁画|神兽|神话|寓意|象征|佛|道教|朝代|考古|风格|墓|洞窟|history|historical|cultur|art\b|sculpt|architect|symbol|myth|Buddh|Taois|Daois|dynast|archaeolog', question, re.I))


def targets(area, location, question, history):
    # Reuse the same explicit-question/history/page resolution as the action links.
    return build_actions(area, location, question, history)['actionContext']['targets']


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.parts = []
        self.links = []
        self.anchor = None
        self.title = ''
        self.in_title = False
        self.published = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ('script', 'style', 'noscript', 'svg'): self.skip += 1
        if tag == 'title': self.in_title = True
        if tag == 'meta' and attrs.get('property', attrs.get('name', '')).lower() in ('article:published_time', 'pubdate', 'publishdate', 'date'):
            self.published = attrs.get('content')
        if tag in ('p','div','br','li','h1','h2','h3','h4','section','tr'): self.parts.append('\n')
        if tag == 'a': self.anchor = [attrs.get('href', ''), '']

    def handle_endtag(self, tag):
        if tag in ('script','style','noscript','svg') and self.skip: self.skip -= 1
        if tag == 'title': self.in_title = False
        if tag in ('p','div','li','h1','h2','h3','h4','section','tr'): self.parts.append('\n')
        if tag == 'a' and self.anchor:
            self.links.append(tuple(self.anchor)); self.anchor = None

    def handle_data(self, data):
        if self.skip: return
        if self.in_title: self.title += data
        self.parts.append(data)
        if self.anchor is not None: self.anchor[1] += data


def allowed(url):
    try:
        p = urlparse(url)
        return p.scheme == 'https' and p.hostname in HOSTS and not p.username and not p.password and p.port in (None,443)
    except ValueError:
        return False


def fetch_page(url):
    url = urldefrag(url)[0].rstrip('/')
    if not allowed(url): return None
    with LOCK:
        entry = CACHE.get(url)
        if entry and time.monotonic() - entry[0] < 600: return entry[1]
    try:
        with httpx.Client(timeout=8, follow_redirects=False, trust_env=False) as client:
            current = url
            for _ in range(3):
                if not allowed(current): return None
                with client.stream('GET', current, headers={'User-Agent':'iLuoyang-VisitorGuide/1.0','Accept':'text/html'}) as response:
                    if response.is_redirect:
                        current = urljoin(current, response.headers.get('location','')); continue
                    if response.status_code != 200 or 'text/html' not in response.headers.get('content-type',''): return None
                    raw = bytearray()
                    for part in response.iter_bytes():
                        raw.extend(part)
                        if len(raw) > 1_500_000: return None
                    encoding = response.encoding or 'utf-8'
                break
            else: return None
        html = raw.decode(encoding, errors='replace')
        page = Page(); page.feed(html)
        text = '\n'.join(dict.fromkeys(re.sub(r'\s+',' ',s).strip() for s in ''.join(page.parts).splitlines() if s.strip()))
        if len(text) < 40: return None
        published = page.published
        if not published:
            m = re.search(r'(?:发表时间|发布时间|发布日期)[：:\s]*(20\d{2}[-年/]\d{1,2}[-月/]\d{1,2}日?)', text)
            published = m.group(1) if m else None
        # Never interpret copyright years or a fetch date as a publication date.
        result = {'url':current,'title':page.title.strip() or '官方参观信息','text':text,
                  'publishedAt':published,'checkedAt':datetime.now(BEIJING_TIME).isoformat(timespec='seconds'),
                  'links':page.links}
        with LOCK: CACHE[url] = (time.monotonic(), result)
        return result
    except (httpx.HTTPError, ValueError, LookupError): return None


def official_hits(area, location, question, history=()):
    selected = targets(area, location, question, history)
    urls = []
    for target in selected:
        for url in PAGES.get(target['areaId'], []):
            urls.append((target['areaId'], url))
    with ThreadPoolExecutor(max_workers=4) as pool:
        pages = list(pool.map(lambda item: (item[0],fetch_page(item[1])), urls))
    # Look for the first two relevant notices linked by the official landing page.
    # Only exact official hosts are eligible; arbitrary external reservation links are not fetched.
    extra = []
    for target_area, page in pages:
        if page:
            if sum(a==target_area for a,_ in extra)>=2: continue
            for href, label in page['links']:
                if re.search(r'公告|开放|闭园|票价|票务|预约|购票|接待', label):
                    url = urldefrag(urljoin(page['url'],href))[0].rstrip('/')
                    if allowed(url) and url not in [u.rstrip('/') for _,u in urls] and url not in [u for _,u in extra]:
                        extra.append((target_area,url))
                        if sum(a==target_area for a,_ in extra)>=2: break
    with ThreadPoolExecutor(max_workers=4) as pool:
        pages += list(pool.map(lambda item:(item[0],fetch_page(item[1])),extra[:4]))
    requested = topics(question,history)
    hits = []
    remaining = 8000
    seen_pages = set()
    seen_excerpts = set()
    for target_area, page in pages:
        if not page: continue
        canonical = urldefrag(page['url'])[0].rstrip('/')
        if canonical in seen_pages: continue
        seen_pages.add(canonical)
        lines = page['text'].splitlines()
        indexes = set()
        for i,line in enumerate(lines):
            if any(re.search(EVIDENCE_PATTERNS[k],line,re.I) for k in requested):
                indexes.update(range(max(0,i-2),min(len(lines),i+4)))
        excerpt = '\n'.join(lines[i] for i in sorted(indexes))[:min(3000,remaining)]
        signature = (target_area, re.sub(r'\s+','',excerpt))
        if not excerpt or signature in seen_excerpts: continue
        seen_excerpts.add(signature)
        remaining -= len(excerpt)
        idx = len(hits)+1
        hits.append({'chunkId':f'official-{idx}','areaId':target_area,'locationId':None,
            'zh':excerpt,'en':'','kind':'official_live','score':1,
            'source':{'sourceId':f'official-{idx}','title':page['title'],'url':page['url'],
                      'publishedAt':page['publishedAt'],'checkedAt':page['checkedAt'],
                      'validityVerified':False}})
    return hits, selected


def unavailable(area, location, question, history, lang, selected=None):
    selected = selected or targets(area,location,question,history)
    names = '、'.join(config()['areas'][t['areaId']]['name'][lang] for t in selected)
    text = (f'暂未从{names or "该景区"}官方页面核实到能回答这个问题的有效信息。请通过下方官方入口核对票价、开放时间或预约安排；这里不使用模型记忆推测。' if lang=='zh' else
            f'Current visitor information for {names} could not be verified from the official pages. Please use the official entry below to confirm prices, hours or reservations.')
    return {'areaId':area,'locationId':location,'answerLanguage':lang,'status':'insufficient_evidence',
            'answerMode':'official_unavailable','text':text,'sources':[],
            'checkedAt':datetime.now(BEIJING_TIME).isoformat(timespec='seconds')}
