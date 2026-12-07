import json
import unittest
from unittest.mock import patch

from backend import rag, official_info as official
from backend.providers import ServiceError


class AnswerPolicyTests(unittest.TestCase):
    def test_operational_topics_are_bilingual(self):
        for q in ['票价是多少','几点闭馆','怎么预约','What are the opening hours?','How much is admission?','How do I reserve?']:
            self.assertTrue(official.topics(q),q)
        self.assertFalse(official.topics('卜千秋墓的神兽有什么文化含义'))

    def test_short_visitor_followup_stays_on_official_path(self):
        self.assertEqual(official.topics('那明天呢？',[{'role':'user','content':'门票多少钱'}]),['price'])
        self.assertFalse(official.topics('那明天呢？',[{'role':'user','content':'介绍佛教艺术'}]))

    def test_failed_official_lookup_never_falls_back_to_model_memory(self):
        with patch.object(rag,'official_hits',return_value=([],[{'areaId':'museum','locationId':'buqianqiu'}])),patch.object(rag,'chat') as model,patch.object(rag,'retrieve') as retrieval:
            result=rag.answer('museum','buqianqiu','门票多少钱')
        self.assertEqual(result['answerMode'],'official_unavailable')
        self.assertIn('checkedAt',result)
        self.assertEqual(result['sources'],[])
        model.assert_not_called();retrieval.assert_not_called()

    def test_cultural_gap_is_labelled_and_has_no_invented_sources(self):
        raw=json.dumps({'status':'ok','text':'飞天是佛教艺术中的空中形象。','citations':[]})
        with patch.object(rag,'retrieve',return_value=([],{})),patch.object(rag,'chat',return_value=(raw,{})):
            result=rag.answer('longmen','fengxian','佛教文化中的飞天是什么')
        self.assertEqual(result['answerMode'],'model_supplement')
        self.assertTrue(result['text'].startswith('模型补充，未经项目资料核验'))
        self.assertEqual(result['sources'],[])

    def test_cultural_insufficiency_after_retrieval_can_supplement(self):
        hit={'chunkId':'known','zh':'相关资料','en':'Evidence','kind':'fact','score':1}
        insufficient=json.dumps({'status':'insufficient_evidence','text':'资料不足。','citations':[]})
        supplement=json.dumps({'status':'ok','text':'这是一种佛教艺术形式。','citations':[]})
        with patch.object(rag,'retrieve',return_value=([hit],{})),patch.object(rag,'chat',side_effect=[(insufficient,{}),(supplement,{})]):
            result=rag.answer('longmen','fengxian','介绍一种佛教艺术')
        self.assertEqual(result['answerMode'],'model_supplement')

    def test_supplement_cannot_fabricate_a_citation(self):
        raw=json.dumps({'status':'ok','text':'佛教艺术[official-1]','citations':['official-1']})
        with patch.object(rag,'chat',return_value=(raw,{})):
            with self.assertRaises(ServiceError):rag.model_supplement('longmen','fengxian','佛教艺术','', 'zh')

    def test_operational_question_bypasses_knowledge_retrieval_and_preserves_dates(self):
        hit={'chunkId':'official-1','zh':'测试官方票价说明','areaId':'museum','source':{'sourceId':'official-1','url':'https://www.gumumuseum.com/guide','title':'官网','publishedAt':None,'checkedAt':'2026-12-06T20:00:00+08:00','validityVerified':False}}
        raw=json.dumps({'status':'ok','text':'页面列示的测试信息适用期未注明。[official-1]','citations':['official-1']})
        with patch.object(rag,'official_hits',return_value=([hit],[{'areaId':'museum','locationId':None}])),patch.object(rag,'chat',return_value=(raw,{})),patch.object(rag,'retrieve') as retrieval:
            result=rag.answer('museum','murals','票价是多少')
        retrieval.assert_not_called()
        self.assertEqual(result['answerMode'],'official_live')
        self.assertIsNone(result['sources'][0]['publishedAt'])
        self.assertFalse(result['sources'][0]['validityVerified'])

    def test_target_resolves_named_cross_scene_then_history_then_page(self):
        self.assertEqual(official.targets('longmen','fengxian','古墓博物馆门票多少钱',[])[0]['areaId'],'museum')
        history=[{'role':'user','content':'介绍一下老君山'}]
        self.assertEqual(official.targets('longmen','fengxian','怎么预约',history)[0]['areaId'],'mountain')
        self.assertEqual(official.targets('museum','murals','怎么预约',[])[0]['areaId'],'museum')

    def test_official_fetch_rejects_arbitrary_hosts_credentials_and_local_urls(self):
        for url in ['http://www.lmsk.cn/','https://127.0.0.1/','https://evil.example/','https://key@www.lmsk.cn/','https://www.lmsk.cn:8000/']:
            self.assertFalse(official.allowed(url))
        self.assertTrue(official.allowed('https://www.gumumuseum.com/guide'))

    def test_html_parser_discards_scripts_and_copyright_is_not_a_publication_date(self):
        page=official.Page();page.feed('<title>Guide</title><script>secret junk</script><p>门票说明</p><footer>Copyright 2026</footer>')
        self.assertNotIn('secret',''.join(page.parts));self.assertIsNone(page.published)

    def test_live_source_selects_bounded_context_and_preserves_publication_scope(self):
        page={'url':'https://www.gumumuseum.com/guide','title':'2026年五一攻略','text':'2026年五一假期\n门票说明\n测试票价\n预约说明','publishedAt':'2026-04-29','checkedAt':'2026-12-06T20:00:00+08:00','links':[]}
        with patch.object(official,'fetch_page',return_value=page):
            hits,_=official.official_hits('museum','murals','票价是多少')
        self.assertEqual(hits[0]['source']['publishedAt'],'2026-04-29')
        self.assertIn('五一假期',hits[0]['zh'])
        self.assertFalse(hits[0]['source']['validityVerified'])

    def test_navigation_ticket_labels_do_not_become_price_evidence(self):
        page={'url':'https://www.lmsk.cn/Pwxx_id_1.html','title':'参观指南','text':'门票预订\n日间游览\n8:00 售票/进入\n17:00 停止检票','publishedAt':None,'checkedAt':'2026-12-06','links':[]}
        with patch.object(official,'fetch_page',return_value=page):
            hits,_=official.official_hits('longmen','fengxian','票价是多少')
        self.assertEqual(hits,[])

    def test_redirects_to_same_document_are_not_distinct_sources(self):
        page={'url':'https://www.lmsk.cn/Pwxx_id_2.html','title':'参观指南','text':'门票价格\n全价票测试元','publishedAt':None,'checkedAt':'2026-12-06','links':[]}
        with patch.object(official,'fetch_page',return_value=page):
            hits,_=official.official_hits('longmen','fengxian','票价是多少')
        self.assertEqual(len(hits),1)

if __name__=='__main__':unittest.main()
