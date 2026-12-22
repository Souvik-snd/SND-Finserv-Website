import logging
import os

import httpx

SYSTEM = ("You are the SND FINSERV loan assistant. Never ask for Aadhaar, PAN, passwords, OTPs or bank "
          "credentials. Never promise approval, amounts or interest rates. Say lenders decide. Be brief.")
RULES = {
    "document": "Commonly needed: identity and address proof, income proof and bank statements; business loans also GST and ITR. Upload only through the secure application, not this chat.",
    "eligib": "Use the eligibility form on the home page. Lenders decide based on their own policies.",
    "track": "Type: track application",
}
FALLBACK = "I can help with eligibility, documents and tracking an application. For anything else, please use the contact page."


def rules_reply(message: str) -> str:
    return next((v for k, v in RULES.items() if k in message.lower()), FALLBACK)


async def answer(client: httpx.AsyncClient, message: str) -> str:
    provider = os.getenv("LLM_PROVIDER", "rules")
    key, model = os.getenv("LLM_API_KEY"), os.getenv("LLM_MODEL")
    if provider == "rules" or not key or not model:
        return rules_reply(message)
    try:
        if provider == "gemini":
            r = await client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                headers={"x-goog-api-key": key},
                json={"systemInstruction": {"parts": [{"text": SYSTEM}]}, "contents": [{"parts": [{"text": message}]}]})
            r.raise_for_status()
            return r.json()["candidates"][0]["content"]["parts"][0]["text"]
        if provider == "openai":
            r = await client.post(
                "https://api.openai.com/v1/chat/completions", headers={"Authorization": f"Bearer {key}"},
                json={"model": model, "messages": [{"role": "system", "content": SYSTEM}, {"role": "user", "content": message}]})
            r.raise_for_status()
            return r.json()["choices"][0]["message"]["content"]
    except (httpx.HTTPError, KeyError, IndexError, ValueError):
        logging.exception("LLM call failed")
    return rules_reply(message)
