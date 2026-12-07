"""Local demonstration API; public deployment needs shared rate/cost controls."""
import threading
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from pydantic import BaseModel, ConfigDict, Field

from backend.providers import ServiceError
from backend.rag import INDEX, answer, language
from backend.guide import build_actions, guide_config, inventory
from backend.scripts.check_environment import read_config

app = FastAPI(title='iLuoyang RAG', version='0.1.0')
# A fresh checkout works with the documented local frontend ports. An explicit
# CORS_ORIGINS (including an empty value) still replaces this local-only default.
LOCAL_FRONTEND_ORIGINS = ','.join(
    f'http://{host}:{port}'
    for host in ('localhost', '127.0.0.1')
    for port in (3000, 5120, 5121, 5122)
)
app.add_middleware(CORSMiddleware,
    allow_origins=[o.strip() for o in read_config().get('CORS_ORIGINS', LOCAL_FRONTEND_ORIGINS).split(',') if o.strip()],
    allow_methods=['GET', 'POST'], allow_headers=['Content-Type'])
gate = threading.BoundedSemaphore(1)
counter_lock = threading.Lock()
calls = 0
max_calls = max(1, int(read_config().get('DEMO_MAX_REQUESTS', '20')))


class Location(BaseModel):
    model_config = ConfigDict(extra='forbid')
    areaId: str = Field(max_length=40)
    locationId: str = Field(max_length=40)
    hotspotId: str | None = Field(default=None, max_length=80)


class Message(Location):
    role: Literal['user', 'assistant']
    content: str = Field(min_length=1, max_length=1000)


class ChatRequest(Location):
    question: str = Field(min_length=1, max_length=1000)
    history: list[Message] = Field(default_factory=list, max_length=6)


class NarrationRequest(Location):
    narrationLanguage: Literal['zh', 'en'] = 'zh'


@app.middleware('http')
async def body_limit(request: Request, call_next):
    # Read a bounded body even if Content-Length is absent or misleading.
    body = bytearray()
    async for chunk in request.stream():
        body.extend(chunk)
        if len(body) > 32000:
            return JSONResponse(status_code=413, content={'errorCode': 'request_too_large'})
    request._body = bytes(body)
    return await call_next(request)


def execute(payload, question=None, history=(), narration_language='zh'):
    global calls
    lang = language(question, history) if question else narration_language
    if not gate.acquire(blocking=False):
        return JSONResponse(status_code=429, content={'errorCode': 'busy', 'message':
            '请稍后重试。' if lang == 'zh' else 'Please try again shortly.'})
    try:
        # Local single-process demonstration cap; no private token in the frontend.
        with counter_lock:
            if calls >= max_calls:
                return JSONResponse(status_code=429, content={'errorCode': 'demo_limit', 'message':
                    '本次演示请求次数已用完。' if lang == 'zh' else 'The demonstration request limit has been reached.'})
            calls += 1
        result = answer(payload.areaId, payload.locationId, question, history,
                        narration_language, payload.hotspotId)
        result.update(build_actions(payload.areaId, payload.locationId, question, history,
                                    result.get('sources', []), result.get('answerLanguage', lang)))
        result.pop('debug', None)
        return result
    except ValueError:
        return JSONResponse(status_code=422, content={'errorCode': 'invalid_input', 'message':
            '请检查地点与输入内容。' if lang == 'zh' else 'Please check the location and input.'})
    except ServiceError as exc:
        return JSONResponse(status_code=503, content={'errorCode': exc.code, 'answerLanguage': lang,
            'upstreamStatus': exc.http_status,
            'message': '服务暂时不可用，请稍后重试。' if lang == 'zh' else 'The service is temporarily unavailable. Please try again later.'})
    finally:
        gate.release()


@app.get('/health')
def health():
    return {'status': 'ok', 'indexExists': INDEX.exists(), 'liveServicesCheckedByHealth': False}


@app.get('/locations')
def locations():
    return inventory()


@app.get('/guide-config')
def visitor_config(areaId: str, locationId: str, language: Literal['zh', 'en'] = 'zh'):
    try:
        return guide_config(areaId, locationId, language)
    except ValueError:
        return JSONResponse(status_code=422, content={'errorCode': 'invalid_input'})


@app.get('/', include_in_schema=False)
def playground():
    return FileResponse(Path(__file__).resolve().parent / 'static' / 'playground.html', media_type='text/html')


@app.post('/chat')
def qa(payload: ChatRequest):
    return execute(payload, payload.question, [m.model_dump() for m in payload.history])


@app.post('/narration')
def narration(payload: NarrationRequest):
    return execute(payload, narration_language=payload.narrationLanguage)
