import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend import app as api, rag
from backend.guide import build_actions, config, inventory


class GuideTests(unittest.TestCase):
    def setUp(self):
        api.calls = 0
        self.client = TestClient(api.app)

    def test_config_endpoints_are_model_free_and_do_not_use_demo_quota(self):
        with patch('backend.rag.chat', side_effect=AssertionError('model called')), \
                patch('backend.rag.embed', side_effect=AssertionError('embedding called')):
            self.assertEqual(len(self.client.get('/locations').json()['locations']), 12)
            for loc in inventory()['locations']:
                response = self.client.get('/guide-config', params={'areaId': loc['areaId'], 'locationId': loc['locationId'], 'language': 'en'})
                self.assertEqual(response.status_code, 200)
                self.assertTrue(response.json()['actions'])
        self.assertEqual(api.calls, 0)

    def test_all_twelve_locations_accepted_and_invalid_pair_rejected(self):
        with patch.object(rag, 'retrieve', return_value=([], {})):
            for loc in inventory()['locations']:
                self.assertEqual(rag.answer(loc['areaId'], loc['locationId'])['status'], 'insufficient_evidence')
        self.assertEqual(self.client.get('/guide-config', params={'areaId': 'temple', 'locationId': 'binyang'}).status_code, 422)
        self.assertEqual(self.client.get('/guide-config', params={'areaId': 'temple', 'locationId': 'gate', 'language': 'fr'}).status_code, 422)

    def test_explicit_topic_switch_changes_ticket_target(self):
        result = build_actions('longmen', 'fengxian', '老君山怎么买票？')
        self.assertTrue(all(a['areaId'] == 'mountain' for a in result['actions']))
        self.assertIn('laojunshan.cn', result['actions'][0]['url'])
        self.assertEqual(result['actionContext']['basis'], 'question')

    def test_pronoun_follows_cited_subject_then_history(self):
        result = build_actions('longmen', 'fengxian', '这里怎么预约？', sources=[{'areaId': 'museum', 'locationId': 'jingling'}])
        self.assertEqual(result['actions'][0]['areaId'], 'museum')
        result = build_actions('longmen', 'fengxian', '那里呢？', history=[{'role': 'user', 'content': '介绍一下白马寺'}])
        self.assertEqual(result['actions'][0]['type'], 'show_info')
        self.assertNotIn('url', result['actions'][0])

    def test_multi_area_question_does_not_attach_only_original_page_ticket(self):
        result = build_actions('museum', 'murals', '白马寺和老君山有什么不同？')
        self.assertEqual({a['areaId'] for a in result['actions']}, {'temple', 'mountain'})
        self.assertTrue(all(a['type'] != 'ask' for a in result['actions']))

    def test_language_and_no_map_or_model_generated_links(self):
        actions = build_actions('temple', 'gate', 'What can I see in Lotus Cave?', lang='en')['actions']
        self.assertTrue(all(a['areaId'] == 'longmen' for a in actions))
        self.assertTrue(any(a['type'] == 'ask' and 'Lotus' in a['question'] for a in actions))
        for area in config()['areas']:
            loc = config()['areas'][area]['defaultLocationId']
            for action in build_actions(area, loc)['actions']:
                self.assertNotIn('amap', str(action))
                self.assertNotIn('key', action)

    def test_actions_attached_to_chat_and_narration_even_without_evidence(self):
        with patch.object(api, 'answer', return_value={'status': 'insufficient_evidence', 'answerLanguage': 'zh', 'text': '暂不清楚。', 'sources': []}):
            response = self.client.post('/chat', json={'areaId': 'longmen', 'locationId': 'fengxian', 'question': '老君山怎么预约？'})
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json()['actions'][0]['areaId'], 'mountain')
            response = self.client.post('/narration', json={'areaId': 'museum', 'locationId': 'buqianqiu'})
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json()['actionContext']['targets'][0]['locationId'], 'buqianqiu')



if __name__ == '__main__':
    unittest.main()
