"""Small live multi-area ingestion check, not a general accuracy benchmark."""
from datetime import datetime,timezone
import hashlib,json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]))
from backend.rag import ROOT,answer,corpus
from backend.providers import ServiceError

def run():
 data,digest=corpus();rows=[];history=[]
 report=dict(recordedAt=datetime.now(timezone.utc).isoformat(),corpusVersion=data['corpusVersion'],corpusHash=digest,codeHash=hashlib.sha256((ROOT/'rag.py').read_bytes()).hexdigest(),cases=rows)
 cases=[('temple','exchange',None,'zh','temple'),('mountain','summit',None,'zh','mountain'),('museum','murals',None,'zh','museum'),('museum','murals','白马寺的印度佛殿是什么时候建成的？','zh','temple'),('museum','murals','那老君山金顶有什么值得看？','zh','mountain'),('temple','exchange',"What can I see in Song Silang's tomb?",'en','museum')]
 lines=['# 四景区入库实测','','这是六个开发样本的真实回答，不是完整 RAG 评估。检查正常返回、语言及使用来源的景区；事实与口吻另行人工阅读。','']
 for i,(area,loc,q,lang,target) in enumerate(cases):
  row=dict(page=area,question=q,expectedArea=target)
  try:
   r=answer(area,loc,q,history=history if i==4 else [],narration_language=lang);row['actual']=r
   row['checks']=dict(status=r['status']=='ok',language=r['answerLanguage']==lang,sourceArea=bool(r['sources']) and all(s['areaId']==target for s in r['sources']))
   if i==3:history=[{'role':'user','content':q},{'role':'assistant','content':r['text']}]
   body=r['text']
   for n,s in enumerate(r['sources'],1):body=body.replace('['+s['chunkId']+']','['+str(n)+']('+s['url']+')')
   lines+=['## '+(q or area+' 页面开场讲解'),'',body,'','检查：'+json.dumps(row['checks'],ensure_ascii=False),''];print(json.dumps(dict(question=q or area,checks=row['checks'],text=r['text']),ensure_ascii=False),flush=True)
  except ServiceError as exc:row['errorCode']=exc.code;lines+=['## '+(q or area),'','运行失败：'+exc.code,''];print(json.dumps(row,ensure_ascii=False),flush=True)
  rows.append(row);(ROOT/'artifacts'/'areas-v5.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');(ROOT.parent/'docs'/'rag'/'evaluation'/'MULTI_AREA_ANSWERS.md').write_text('\n'.join(lines),encoding='utf-8')
 return report
if __name__=='__main__':
 sys.stdout.reconfigure(encoding='utf-8');run()
