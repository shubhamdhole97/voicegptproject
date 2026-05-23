
# VoiceGPT Project

AI Voice Assistant using:

- FastAPI Backend
- React + Vite Frontend
- OpenRouter API
- Speech to Text + AI Chat + Voice Response

---

# Project Structure

```bash
voicegptproject/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── venv/
│   └── .env
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── node_modules/
│
└── README.md
```

---

# Backend Setup

## 1. Go to backend folder

```bash
cd backend
```

---

## 2. Create Python Virtual Environment

```bash
python3 -m venv venv
```

---

## 3. Activate Virtual Environment

```bash
source venv/bin/activate
```

---

## 4. Install Python Dependencies

```bash
pip install -r requirements.txt
```

---

## 5. Create .env File

Create file:

```bash
backend/.env
```

Add this:

```env
OPENROUTER_API_KEY=your_api_key
OPENROUTER_MODEL=openai/gpt-4o-mini
APP_NAME=VoiceGPT Assistant
SITE_URL=http://3.110.130.40:5173
```

---

## 6. Run Backend Server

```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

Backend runs on:

```bash
http://3.110.130.40:8000
```

---

# Frontend Setup

## 1. Go to frontend folder

```bash
cd frontend
```

---

## 2. Install Node.js and npm

```bash
sudo apt update
sudo apt install nodejs npm -y
```

---

## 3. Install Frontend Dependencies

```bash
npm install
```

---

## 4. Run Frontend

```bash
npm run dev
```

Frontend runs on:

```bash
http://3.110.130.40:5173
```

---


# Features

- Voice Recording
- AI Chat
- OpenRouter Integration
- Speech Processing
- React Frontend
- FastAPI Backend
- Real-time Communication

---

# Tech Stack

## Backend

- Python
- FastAPI
- Uvicorn

## Frontend

- React
- Vite
- JavaScript

## AI

- OpenRouter API
- GPT-4o-mini

---


# Author

Shubham Dhole
