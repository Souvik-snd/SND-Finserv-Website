import re

SENSITIVE = re.compile(
    r"\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b|\b[A-Za-z]{5}\d{4}[A-Za-z]\b|\b(\d{9}|\d{11,19})\b"
    r"|\b(password|cvv|pin)\s*(is|:|=)\s*\S+", re.I)
ASKS = re.compile(
    r"\b(share|send|enter|type|provide|give|tell)\b[^.?!]{0,60}\b(aadhaar|pan|password|cvv|pin number|otp|account number)\b", re.I)
NEGATED = re.compile(r"\b(never|not|don't)\b", re.I)
WARNING = ("Please do not share Aadhaar, PAN, passwords, card or bank details in chat. "
           "I did not process that message.")


def unsafe_reply(text: str) -> bool:
    return any(ASKS.search(s) and not NEGATED.search(s) for s in re.split(r"(?<=[.?!])\s+", text))
