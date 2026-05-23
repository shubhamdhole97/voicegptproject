import os
import tempfile
import subprocess
from typing import Optional

import requests
import speech_recognition as sr
from gtts import gTTS
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel

load_dotenv()

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "openai/gpt-4o-mini")
APP_NAME = os.getenv("APP_NAME", "VoiceGPT Assistant")
SITE_URL = os.getenv("SITE_URL", "http://3.110.130.40:5173")

app = FastAPI(title="VoiceGPT ESP32 Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TextChatRequest(BaseModel):
    message: str
    system_prompt: Optional[str] = None


@app.get("/")
def health():
    return {
        "status": "running",
        "app": APP_NAME,
        "model": OPENROUTER_MODEL,
    }


def ask_openrouter(question: str) -> str:
    if not OPENROUTER_API_KEY:
        raise HTTPException(status_code=500, detail="OPENROUTER_API_KEY missing")

    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": SITE_URL,
            "X-Title": APP_NAME,
        },
        json={
            "model": OPENROUTER_MODEL,
            "messages": [
                {
                    "role": "system",
                    "content": "Reply very short and clear. Maximum 1 sentence because it will be played on ESP32 speaker."
                },
                {
                    "role": "user",
                    "content": question
                }
            ],
            "temperature": 0.5,
            "max_tokens": 35,
        },
        timeout=60,
    )

    if response.status_code >= 400:
        raise HTTPException(status_code=response.status_code, detail=response.text)

    data = response.json()

    try:
        return data["choices"][0]["message"]["content"].strip()
    except Exception:
        raise HTTPException(status_code=502, detail=f"Unexpected OpenRouter response: {data}")


@app.post("/api/text-chat")
def text_chat(req: TextChatRequest):
    answer = ask_openrouter(req.message.strip())
    return {
        "answer_text": answer,
        "model": OPENROUTER_MODEL,
    }


@app.post("/api/esp32/voice-chat")
async def esp32_voice_chat(request: Request):
    audio_bytes = await request.body()

    if not audio_bytes or len(audio_bytes) < 1000:
        raise HTTPException(status_code=400, detail="No audio received from ESP32")

    print("Received audio bytes:", len(audio_bytes))

    with tempfile.TemporaryDirectory() as tmp:
        input_wav = os.path.join(tmp, "input.wav")
        tts_mp3 = os.path.join(tmp, "reply.mp3")
        reply_wav = os.path.join(tmp, "reply.wav")

        with open(input_wav, "wb") as f:
            f.write(audio_bytes)

        recognizer = sr.Recognizer()
        recognizer.energy_threshold = 100
        recognizer.dynamic_energy_threshold = False
        recognizer.pause_threshold = 0.6

        try:
            with sr.AudioFile(input_wav) as source:
                audio_data = recognizer.record(source)

            question = recognizer.recognize_google(
                audio_data,
                language="en-IN"
            )

        except Exception as e:
            print("Speech recognition error:", repr(e))
            raise HTTPException(status_code=400, detail=f"No speech detected: {e}")

        print("Question:", question)

        answer = ask_openrouter(question)
        print("Answer:", answer)

        try:
            tts = gTTS(answer, lang="en")
            tts.save(tts_mp3)

            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-i", tts_mp3,
                    "-ar", "16000",
                    "-ac", "1",
                    "-sample_fmt", "s16",
                    "-filter:a", "volume=2.5",
                    reply_wav,
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )

            with open(reply_wav, "rb") as f:
                reply_audio = f.read()

        except Exception as e:
            print("TTS error:", repr(e))
            raise HTTPException(status_code=500, detail=f"TTS failed: {e}")

    return Response(
        content=reply_audio,
        media_type="audio/wav",
        headers={
            "X-Question": question[:100],
            "X-Answer": answer[:150],
        },
    )
