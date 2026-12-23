"""Read-only status lookup. Runs before the LLM, so IDs and OTPs never reach it."""
import os
import re
import time

import httpx

UUID = re.compile(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}", re.I)
sessions: dict[str, tuple[float, str]] = {}  # session -> (expiry, app id or "")


async def track(client: httpx.AsyncClient, session: str, message: str) -> str | dict | None:
    now = time.time()
    for k in [k for k, (expiry, _) in sessions.items() if expiry < now]:
        del sessions[k]
    base = os.getenv("LOS_URL", "http://localhost:4000") + "/api/v1/los/status"
    found = UUID.search(message)
    state = sessions.get(session)
    try:
        if found:
            app_id = found.group().lower()
            sent = await client.post(f"{base}/otp", json={"appId": app_id})
            sent.raise_for_status()
            sessions[session] = (now + 300, app_id)
            text = "If that application exists, an OTP has gone to its registered mobile. Enter the 6-digit OTP."
            debug = sent.json().get("mockDebug")
            return {"reply": text, "mockDebug": debug} if debug else text
        if state and state[1] and re.fullmatch(r"\s*\d{6}\s*", message):
            r = await client.post(f"{base}/verify", json={"appId": state[1], "otp": message.strip()})
            if r.status_code == 401:
                return "That OTP is wrong or expired. Try again, or send your Application ID for a new one."
            r.raise_for_status()
            del sessions[session]
            data = r.json()
            lines = [f"{o['lender']}: {o['status'].replace('_', ' ').lower()}" for o in data["offers"]]
            return "\n".join([f"Application status: {data['status'].lower()}", *lines])
    except httpx.HTTPError:
        return "I could not check the status right now. Please try again later."
    return "Please send your Application ID." if "track" in message.lower() else None
