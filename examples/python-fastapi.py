"""FastAPI validation endpoint built on Roeia Arab Dev Kit.

Install and run:
    pip install roeia-arab-dev-kit fastapi uvicorn
    uvicorn python-fastapi:app --reload

Then POST JSON to /validate, e.g.:
    {"phone": "0512345678", "national_id": "29005150112315",
     "amount": 1234.5, "currency": "SAR"}
"""

from fastapi import FastAPI
from pydantic import BaseModel, Field

from roeia_arab_dev_kit import (
    format_currency,
    gregorian_to_hijri,
    is_saudi_phone,
    parse_egypt_national_id,
    tafqeet,
    validate_arab_phone,
)

app = FastAPI(title="Roeia Arab Dev Kit — validation demo")


class ValidateRequest(BaseModel):
    phone: str = Field(..., examples=["0512345678"])
    national_id: str | None = Field(default=None, examples=["29005150112315"])
    amount: float = Field(default=0, examples=[1234.5])
    currency: str = Field(default="SAR", examples=["SAR"])


@app.post("/validate")
def validate(payload: ValidateRequest) -> dict:
    phone = validate_arab_phone(payload.phone)
    response = {
        "phone": phone,
        "is_saudi_phone": is_saudi_phone(payload.phone),
        "amount_formatted": format_currency(payload.amount, payload.currency),
        "amount_in_words": tafqeet(payload.amount, payload.currency),
        "today_hijri": gregorian_to_hijri("2026-12-05"),
    }
    if payload.national_id is not None:
        response["national_id"] = parse_egypt_national_id(payload.national_id)
    return response


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8000)
