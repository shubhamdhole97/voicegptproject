# VoiceGPT Assistant - OpenRouter Development Starter

This is Phase 1 development for an Alexa-like VoiceGPT workflow:

Browser Mic -> Speech-to-Text in browser -> FastAPI Backend -> OpenRouter LLM -> Browser Speaker

## 1. Backend setup

```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# edit .env and add your OpenRouter API key
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Test backend:

```bash
curl -X POST http://localhost:8000/api/text-chat ^
  -H "Content-Type: application/json" ^
  -d "{\"message\":\"What is Kubernetes?\"}"
```

Linux/Mac curl:

```bash
curl -X POST http://localhost:8000/api/text-chat \
  -H "Content-Type: application/json" \
  -d '{"message":"What is Kubernetes?"}'
```

## 2. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL, normally:

```text
http://localhost:5173
```

## 3. Workflow

1. Click Start Listening
2. Ask a question
3. Click Send to AI
4. Answer comes from OpenRouter
5. Browser speaker speaks the answer

## 4. Notes

- This version uses browser SpeechRecognition for STT.
- This version uses browser SpeechSynthesis for TTS.
- OpenRouter is used for the LLM answer.
- Later ESP32 will replace browser mic/speaker.
