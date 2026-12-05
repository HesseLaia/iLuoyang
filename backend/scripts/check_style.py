"""Bounded live style regression sample; inspect the Markdown report manually."""
import hashlib
import json
from pathlib import Path
import sys
from datetime import datetime, timezone
sys.path.insert(0,str(Path(__file__).resolve().parents[2]))
from backend.rag import ROOT,answer,corpus
from backend.providers import ServiceError
QUESTIONS=['那些佛像是人为破坏还是自然磨损的啊','大卢舍那像龛是什么','奉先寺展开讲解一下','网页这张AI图上大佛脸上的裂纹，是当年被人砸的吗？']
def run():
 data,digest=corpus();rows=[]
 report=dict(recordedAt=datetime.now(timezone.utc).isoformat(),corpusVersion=data['corpusVersion'],corpusHash=digest,codeHash=hashlib.sha256((ROOT/'rag.py').read_bytes()).hexdigest(),cases=rows)
 lines=['# 奉先寺导览口吻实测','','真实开发样本；以人工阅读评估切题、自然和证据边界，未使用模型裁判。','']
 for q in QUESTIONS:
  row={'question':q}
  try:
   r=answer('longmen','fengxian',q);row['actual']=r;text=r['text']
   for i,s in enumerate(r['sources'],1):text=text.replace('['+s['chunkId']+']','['+str(i)+']('+s['url']+')')
   lines+=['## '+q,'',text,''];print(json.dumps(dict(question=q,status=r['status'],text=r['text']),ensure_ascii=False),flush=True)
  except ServiceError as e:
   row['errorCode']=e.code;lines+=['## '+q,'','运行失败：'+e.code,''];print(e.code,flush=True)
  rows.append(row)
  (ROOT/'artifacts'/'fengxian-style.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
  (ROOT.parent/'docs'/'rag'/'evaluation'/'FENGXIAN_STYLE_ANSWERS.md').write_text('\n'.join(lines),encoding='utf-8')
if __name__=='__main__':
 sys.stdout.reconfigure(encoding='utf-8');run()
