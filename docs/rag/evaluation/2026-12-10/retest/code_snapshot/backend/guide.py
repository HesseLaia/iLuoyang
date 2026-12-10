"""Curated locations and zero-model-cost visitor actions. No map integration."""
import json
from pathlib import Path
import re
from urllib.parse import urlparse

CONFIG = Path(__file__).resolve().parent / 'data' / 'guide-config.json'
LINK_HOSTS = {'www.lmsk.cn', 'www.gumumuseum.com', 'www.laojunshan.cn'}


def config():
    return json.loads(CONFIG.read_text(encoding='utf-8'))


def location_info(area, location):
    for item in config()['locations']:
        if (item['areaId'], item['locationId']) == (area, location):
            return item
    raise ValueError('Unknown area/location combination.')


def inventory():
    data = config()
    return {'configVersion': data['configVersion'], 'mapsEnabled': False,
            'areas': [{'areaId': key, 'name': value['name'], 'defaultLocationId': value['defaultLocationId']}
                      for key, value in data['areas'].items()],
            'locations': [{k: item[k] for k in ('areaId', 'locationId', 'name')}
                          for item in data['locations']]}


def _contains(text, name):
    pattern = re.escape(name)
    if name.isascii():
        pattern = r'(?<![A-Za-z])' + pattern + r'(?![A-Za-z])'
    return bool(re.search(pattern, text, re.I))


def _mentions(text, data):
    places = [p for p in data['locations'] if any(_contains(text, n) for n in p['aliases'])]
    areas = {p['areaId'] for p in places}
    areas.update(a for a, item in data['areas'].items() if any(_contains(text, n) for n in item['aliases']))
    targets = []
    for area in data['areas']:
        if area in areas:
            local = [p for p in places if p['areaId'] == area]
            targets.append((area, local[0]['locationId'] if len(local) == 1 else None))
    return targets


def build_actions(area, location, question=None, history=(), sources=(), lang='zh'):
    """Explicit current subject wins, then cited subject, history, finally page."""
    location_info(area, location)
    if lang not in ('zh', 'en'):
        raise ValueError('Invalid language.')
    data = config()
    targets = _mentions(question, data) if question else []
    basis = 'question'
    if question and not targets:
        cited_areas = {s.get('areaId') for s in sources} & data['areas'].keys()
        targets = [(a, None) for a in data['areas'] if a in cited_areas]
        basis = 'cited_sources'
        if len(targets) == 1:
            locations = {s.get('locationId') for s in sources if s.get('areaId') == targets[0][0] and s.get('locationId')}
            if len(locations) == 1:
                candidate = next(iter(locations))
                if any(p['areaId'] == targets[0][0] and p['locationId'] == candidate for p in data['locations']):
                    targets = [(targets[0][0], candidate)]
        if not targets:
            for message in reversed(history):
                if message.get('role') == 'user':
                    targets = _mentions(message.get('content', ''), data)
                    if targets:
                        basis = 'history'
                        break
    if not targets:
        targets, basis = [(area, location)], 'page'
    actions = []
    for target_area, target_location in targets[:2]:
        ticket = data['areas'][target_area]['ticket']
        item = {'id': 'ticket:' + target_area, 'type': ticket['type'],
                'label': ticket['label'][lang], 'areaId': target_area,
                'locationId': target_location, 'verifiedAt': data['verifiedAt'],
                'sourceUrl': ticket['sourceUrl'], 'verification': ticket['verification']}
        if len(targets) > 1:
            item['label'] = data['areas'][target_area]['name'][lang] + ' · ' + item['label']
        if ticket['type'] == 'open_url':
            parsed = urlparse(ticket['url'])
            if parsed.scheme != 'https' or parsed.hostname not in LINK_HOSTS or parsed.username or parsed.port:
                raise ValueError('Invalid configured guide link.')
            item.update(url=ticket['url'], description=ticket['description'][lang])
        else:
            item['text'] = ticket['text'][lang]
        actions.append(item)
    if len(targets) == 1:
        target_area, target_location = targets[0]
        if target_location:
            prompts = location_info(target_area, target_location)['questions']
        else:
            name = data['areas'][target_area]['name'][lang]
            prompts = [{lang: f'{name}有哪些主要看点？' if lang == 'zh' else f'What are the main things to see at {name}?'}]
        for index, prompt in enumerate(prompts):
            text = prompt[lang]
            if text != question:
                actions.append({'id': f'ask:{target_area}:{target_location or "area"}:{index}',
                                'type': 'ask', 'label': text, 'question': text,
                                'areaId': target_area, 'locationId': target_location})
    return {'actions': actions, 'actionContext': {'basis': basis, 'targets': [
        {'areaId': a, 'locationId': loc} for a, loc in targets]},
        'guideConfigVersion': data['configVersion']}


def guide_config(area, location, lang='zh'):
    place = location_info(area, location)
    return {'areaId': area, 'locationId': location, 'name': place['name'][lang],
            **build_actions(area, location, lang=lang)}
