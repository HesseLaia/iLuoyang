"""Small offline regression set; no claims about general retrieval accuracy."""
import unittest

from search_corpus import search


class RetrievalTests(unittest.TestCase):
    def test_seed_questions(self):
        cases = [
            ('卢舍那大佛有多高？', 'fengxian-buddha-01'),
            ('How tall is Lushena Buddha?', 'fengxian-buddha-01'),
            ('奉先寺是什么朝代建的？', 'fengxian-period-01'),
            ('Which figures make up the ensemble?', 'fengxian-ensemble-01'),
        ]
        for query, expected in cases:
            with self.subTest(query=query):
                self.assertEqual(search(query)[0]['chunkId'], expected)

    def test_location_isolation(self):
        self.assertEqual(search('Lushena height', 'museum', 'murals'), [])

    def test_sources_and_deduplication(self):
        hits = search('Fengxian Buddha ensemble')
        self.assertEqual(len(hits), len({h['contentGroupId'] for h in hits}))
        self.assertTrue(all(h['sourceId'] == h['source']['sourceId'] for h in hits))


if __name__ == '__main__':
    unittest.main()
