"""Targeted gap checks. Retrieval first; only three new live answers."""
import hashlib,json,sys
from datetime import datetime,timezone
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]))
from backend.rag import ROOT,answer,corpus,retrieve
from backend.providers import ServiceError
CASES=[('宾阳中洞有什么值得看？',['binyang-overview-01']),('莲花洞为什么叫莲花洞？',['lotus-overview-01']),('景陵地宫有什么建筑特点？',['jingling-space-01']),('卜千秋墓顶为什么有太阳月亮和神兽？',['buqianqiu-murals-01']),('白马寺山门的三个门洞有什么意思？',['baima-gate-01']),('天王殿前院和殿内有什么可看？',['baima-heavenly-kings-01']),('白马寺泰国和缅甸佛殿有什么区别？',['baima-thai-01','baima-myanmar-01']),('老子文化苑广场有什么值得看？',['laozi-plaza-01'])]
def run():
 d,h=corpus();report=dict(recordedAt=datetime.now(timezone.utc).isoformat(),corpusVersion=d['corpusVersion'],corpusHash=h,codeHash=hashlib.sha256((ROOT/'rag.py').read_bytes()).hexdigest(),retrieval=[],generation=[])
 lines=['# 十二地点补缺检查','','针对新增主题的开发检查，非全量准确率评估。每题先检查必要参考片段是否进入前五；三题另做真实生成。','']
 out=ROOT/'artifacts'/'location-gaps.json'
 for q,expected in CASES:
  try:
   hits,u=retrieve(q,'longmen','fengxian',limit=5,global_scope=True);ids=[x['chunkId'] for x in hits];row=dict(question=q,expected=expected,hits=ids,passed=set(expected)<=set(ids),usage=u)
  except ServiceError as e:row=dict(question=q,errorCode=e.code,passed=False)
  report['retrieval'].append(row);print(json.dumps(row,ensure_ascii=False),flush=True);out.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
 for i in (2,3,6):
  q=CASES[i][0];row={'question':q}
  try:
   r=answer('longmen','fengxian',q);row['actual']=r;body=r['text']
   for n,s in enumerate(r['sources'],1):body=body.replace('['+s['chunkId']+']','['+str(n)+']('+s['url']+')')
   lines+=['## '+q,'',body,''];print(json.dumps(row,ensure_ascii=False),flush=True)
  except ServiceError as e:row['errorCode']=e.code;lines+=['## '+q,'','运行失败：'+e.code,'']
  report['generation'].append(row);out.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
  (ROOT.parent/'docs'/'rag'/'evaluation'/'LOCATION_GAP_ANSWERS.md').write_text('\n'.join(lines),encoding='utf-8')
 return report
if __name__=='__main__':
 sys.stdout.reconfigure(encoding='utf-8');run()
