"""Small live acceptance sample; manual factual review remains necessary."""
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[2]))
from backend.rag import ROOT, answer, corpus
from backend.providers import ServiceError
CASES=[
 ('expand','奉先寺展开讲解一下','zh',['fengxian-viewing-01','fengxian-characters-01']),
 ('commission','奉先寺大佛是怎么建的，是皇帝发起的吗','zh',['fengxian-commission-01']),
 ('niche','大卢舍那像龛是什么','zh',['fengxian-niche-explained-01']),
 ('viewing','不懂佛教，除了大佛我还能看些什么？','zh',['fengxian-viewing-01','fengxian-characters-01']),
 ('colour','奉先寺的佛像以前也都是灰色的吗？','zh',['fengxian-colour-eyes-01']),
 ('english','What is the Great Lushena Buddha Niche?','en',['fengxian-niche-explained-01']),
 ('intro',None,'zh',[]),
]
def run():
 data,digest=corpus()
 report=dict(recordedAt=datetime.now(timezone.utc).isoformat(),corpusVersion=data['corpusVersion'],corpusHash=digest,codeHash=hashlib.sha256((ROOT/'rag.py').read_bytes()).hexdigest(),chatModel='deepseek-flash',embeddingModel='BAAI/bge-m3',cases=[],scope='Authored development sample, not a held-out benchmark; automatic checks are not factual certification.')
 out=ROOT/'artifacts'/'fengxian-v3-acceptance.json';out.parent.mkdir(exist_ok=True)
 lines=['# 奉先寺入库问答实测（开发样本）','','语料版本：'+data['corpusVersion'],'','下文为真实模型输出；引用改为链接方便阅读。自动检查只验证运行、语言与参考证据是否检出，不代表事实已全部通过人工审核。','']
 for ident,q,lang,expected in CASES:
  row=dict(id=ident,question=q,expectedLanguage=lang,referenceEvidence=expected)
  try:
   result=answer('longmen','fengxian',question=q,narration_language=lang);row['actual']=result
   found={h['chunkId'] for h in result['debug']['hits']}
   row['checks']=dict(status=result['status']=='ok',language=result['answerLanguage']==lang,referenceEvidence=not expected or bool(found & set(expected)))
   print(json.dumps(dict(id=ident,checks=row['checks'],text=result['text']),ensure_ascii=False),flush=True)
   body=result['text']
   for n,s in enumerate(result['sources'],1):body=body.replace('['+s['chunkId']+']','['+str(n)+']('+s['url']+')')
   lines+=['## '+(q or '打开页面的初始讲解'),'',body,'','自动检查：'+json.dumps(row['checks'],ensure_ascii=False),'']
  except ServiceError as exc:
   row.update(errorCode=exc.code,httpStatus=exc.http_status);lines+=['## '+(q or '初始讲解'),'','运行失败：'+exc.code,''];print(json.dumps(row,ensure_ascii=False),flush=True)
  report['cases'].append(row);out.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
  (ROOT.parent/'docs'/'rag'/'evaluation'/'FENGXIAN_V3_ANSWERS.md').write_text('\n'.join(lines),encoding='utf-8')
 return report
if __name__=='__main__':
 sys.stdout.reconfigure(encoding='utf-8');r=run();sys.exit(0 if all(all(c.get('checks',{'error':False}).values()) for c in r['cases']) else 2)
