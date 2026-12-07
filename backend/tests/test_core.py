import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from backend import rag
from backend.providers import ServiceError, embed


class CoreTests(unittest.TestCase):
    def test_language_switch_and_proper_names(self):
        cases = [('How tall is 卢舍那?', 'en'), ('Fengxian 是什么朝代建的？', 'zh'),
                 ('请用英文回答：主尊是谁？', 'en'), ('Who is the central Buddha?', 'en')]
        for question, expected in cases:
            with self.subTest(question=question):
                self.assertEqual(rag.language(question), expected)
        self.assertEqual(rag.language('Why?', [{'role': 'user', 'content': 'Who is the Buddha?'}]), 'en')
        self.assertEqual(rag.language('Why?', [{'role': 'user', 'content': '主尊是谁？'}]), 'en')
        self.assertEqual(rag.language('它多高？', [{'role': 'user', 'content': 'Who is the Buddha?'}]), 'zh')

    def test_citation_unknown_rejected(self):
        with self.assertRaises(ServiceError):
            rag.validate_answer(json.dumps({'status': 'ok', 'text': 'Fact [made-up]', 'citations': ['made-up']}), [])

    def test_chinese_output_rejected_for_english_request(self):
        raw = json.dumps({'status': 'ok', 'text': '通高17.14米[known]', 'citations': ['known']})
        with self.assertRaises(ServiceError):
            rag.validate_answer(raw, [{'chunkId': 'known'}], 'en')

    def test_generation_repair_is_bounded(self):
        hits = [{'chunkId': 'known', 'zh': '证据', 'en': 'Evidence', 'kind': 'fact', 'score': 0.8}]
        with patch.object(rag, 'retrieve', return_value=(hits, {})), \
                patch.object(rag, 'chat', return_value=('{"status":"bad"}', {})) as upstream:
            with self.assertRaises(ServiceError):
                rag.answer('longmen', 'fengxian', 'How tall is Buddha?')
            self.assertEqual(upstream.call_count, 2)

    def test_citation_must_match_text(self):
        hit = {'chunkId': 'known'}
        with self.assertRaises(ServiceError):
            rag.validate_answer(json.dumps({'status': 'ok', 'text': 'Uncited fact', 'citations': ['known']}), [hit])
        self.assertEqual(rag.validate_answer(json.dumps({'status': 'ok', 'text': 'Fact [known]',
                         'citations': ['known']}), [hit])['status'], 'ok')

    def test_no_sources_is_not_upstream_error(self):
        with patch.object(rag, 'retrieve', return_value=([], {})):
            result = rag.answer('museum', 'murals')
        self.assertEqual(result['status'], 'insufficient_evidence')
        self.assertEqual(result['sources'], [])

    def test_wrong_location_and_history_size(self):
        with self.assertRaises(ValueError):
            rag.answer('longmen', 'murals', 'hello')
        with self.assertRaises(ValueError):
            rag.answer('longmen', 'fengxian', 'hello', history=[{}]*7)

    def test_cross_page_history_can_rewrite(self):
        foreign = [{'areaId': 'longmen', 'locationId': 'fengxian', 'role': 'user', 'content': 'Who is Lushena?'}]
        with patch.object(rag, 'retrieve', return_value=([], {})) as retrieval, patch.object(rag, 'chat', return_value=('{"query":"Lushena Buddha height"}', {})) as upstream, patch.object(rag, 'model_supplement', return_value={}):
            rag.answer('museum', 'murals', 'How tall is he?', history=foreign)
            upstream.assert_called_once()
            self.assertEqual(retrieval.call_args.args[0], 'Lushena Buddha height')
            self.assertTrue(retrieval.call_args.kwargs['global_scope'])

    def test_same_location_followup_rewrites(self):
        history = [{'areaId': 'longmen', 'locationId': 'fengxian', 'role': 'user', 'content': 'Who is the Buddha?'}]
        with patch.object(rag, 'chat', return_value=('{"query":"Lushena Buddha meaning"}', {})), \
                patch.object(rag, 'retrieve', return_value=([], {})) as retrieval, patch.object(rag, 'model_supplement', return_value={'answerLanguage':'en'}):
            result = rag.answer('longmen', 'fengxian', 'Why?', history=history)
            self.assertEqual(result['answerLanguage'], 'en')
            self.assertEqual(retrieval.call_args.args[0], 'Lushena Buddha meaning')

    def test_service_failure_propagates(self):
        with patch.object(rag, 'retrieve', side_effect=ServiceError('embedding_network_error')):
            with self.assertRaisesRegex(ServiceError, 'embedding_network_error'):
                rag.answer('longmen', 'fengxian', 'How tall is Buddha?')

    def test_index_is_chinese_and_reused(self):
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder)/'index.json'
            vectors = [[1.0] + [0.0]*1023]*len(rag.corpus()[0]['chunks'])
            with patch.object(rag, 'INDEX', target), patch.object(rag, 'embed', side_effect=lambda texts: (vectors[:len(texts)], {})) as service:
                rag.build_index()
                self.assertTrue(all('Buddha' not in t for call in service.call_args_list for t in call.args[0]))
                with patch.object(rag, 'embed', return_value=([vectors[0]], {})) as query_service:
                    rag.retrieve('English question', 'longmen', 'fengxian')
                    query_service.assert_called_once_with(['English question'])
                index = json.loads(target.read_text(encoding='utf-8'))
                index['corpusHash'] = 'old'
                target.write_text(json.dumps(index), encoding='utf-8')
                with self.assertRaisesRegex(ServiceError, 'index_stale'):
                    rag.retrieve('test', 'longmen', 'fengxian')

    def test_embedding_dimensions_validated(self):
        with patch('backend.providers.read_config', return_value={'EMBEDDING_MODEL': 'BAAI/bge-m3'}), \
                patch('backend.providers.post_service', return_value={'data': [{'index': 0, 'embedding': [1.0]}]}):
            with self.assertRaisesRegex(ServiceError, 'embedding_invalid_response'):
                embed(['hello'])

    def test_index_batches_and_preserves_vector_order(self):
        chunks = [{'chunkId': str(i), 'zh': '中文' + str(i)} for i in range(35)]
        data = {'corpusVersion': 'batch-test', 'chunks': chunks}
        first = [1.0] + [0.0]*1023
        last = [0.0, 1.0] + [0.0]*1022
        with tempfile.TemporaryDirectory() as folder, patch.object(rag, 'INDEX', Path(folder)/'index.json'), \
                patch.object(rag, 'corpus', return_value=(data, 'hash')), \
                patch.object(rag, 'embed', side_effect=[([first]*32, {'total_tokens': 32}),
                                                       ([last]*3, {'total_tokens': 3})]) as service:
            result = rag.build_index()
            index = json.loads(rag.INDEX.read_text(encoding='utf-8'))
            self.assertEqual([len(c.args[0]) for c in service.call_args_list], [32, 3])
            self.assertEqual(index['chunkIds'], [str(i) for i in range(35)])
            self.assertEqual(index['vectors'][31], first)
            self.assertEqual(index['vectors'][32], last)
            self.assertEqual(result['usage']['total_tokens'], 35)

    def test_failed_batch_leaves_existing_index_untouched(self):
        data = {'corpusVersion': 'batch-test', 'chunks': [{'chunkId': str(i), 'zh': '中文'} for i in range(33)]}
        vector = [1.0] + [0.0]*1023
        with tempfile.TemporaryDirectory() as folder, patch.object(rag, 'INDEX', Path(folder)/'index.json'), \
                patch.object(rag, 'corpus', return_value=(data, 'hash')), \
                patch.object(rag, 'embed', side_effect=[([vector]*32, {}), ServiceError('embedding_timeout')]):
            rag.INDEX.write_text('old-index', encoding='utf-8')
            with self.assertRaisesRegex(ServiceError, 'embedding_timeout'):
                rag.build_index()
            self.assertEqual(rag.INDEX.read_text(encoding='utf-8'), 'old-index')

    def test_hybrid_preserves_semantic_and_lexical_candidates(self):
        chunks = rag.corpus()[0]['chunks']
        semantic = [1.0, 0.0] + [0.0]*1022
        other = [0.0, 1.0] + [0.0]*1022
        vectors = [semantic if c['chunkId']=='fengxian-layout-01' else other for c in chunks]
        with tempfile.TemporaryDirectory() as folder, patch.object(rag, 'INDEX', Path(folder)/'index.json'):
            remaining = iter(vectors)
            with patch.object(rag, 'embed', side_effect=lambda texts: ([next(remaining) for _ in texts], {})):
                rag.build_index()
            with patch.object(rag, 'embed', return_value=([semantic], {})):
                hits, _ = rag.retrieve('Who is the central Buddha?', 'longmen', 'fengxian')
            self.assertTrue({'fengxian-layout-01','fengxian-buddha-01'} <= {h['chunkId'] for h in hits})
            self.assertEqual(len(hits), 3)
            with patch.object(rag, 'embed', return_value=([semantic], {})):
                global_hits, _ = rag.retrieve('Who is the central Buddha?', 'museum', 'murals', global_scope=True)
                local_hits, _ = rag.retrieve('Who is the central Buddha?', 'museum', 'murals')
            self.assertTrue(global_hits)
            self.assertTrue(local_hits)
            self.assertTrue(all(h['areaId'] == 'museum' for h in local_hits))


if __name__ == '__main__':
    unittest.main()
