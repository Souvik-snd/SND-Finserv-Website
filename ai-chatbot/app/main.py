import os
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .guard import SENSITIVE, WARNING, unsafe_reply
from .llm import answer, rules_reply
from .track import UUID, track


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with httpx.AsyncClient(timeout=20) as client:
        app.state.client = client
        yield


app = FastAPI(title="SND AI Assistant", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=[os.getenv("ALLOWED_ORIGIN", "http://localhost:3000")],
                   allow_methods=["GET", "POST"], allow_headers=["*"])


class Chat(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    sessionId: str = Field(min_length=8, max_length=64)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/v1/ai/chat")
async def chat(body: Chat) -> dict:
    if SENSITIVE.search(UUID.sub("", body.message)):
        return {"reply": WARNING}
    client = app.state.client
    reply = await track(client, body.sessionId, body.message)
    if isinstance(reply, dict):
        return reply
    if reply is None:
        reply = await answer(client, body.message)
        if unsafe_reply(reply):
            reply = rules_reply(body.message)
    return {"reply": reply}
