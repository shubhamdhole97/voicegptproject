import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Mic, Send, Volume2, Square, RotateCcw } from "lucide-react";
import "./style.css";

const API_URL = "http://3.110.130.40:8000/api/text-chat";

function getSpeechRecognition() {
  return window.SpeechRecognition || window.webkitSpeechRecognition;
}

function speakText(text) {
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-IN";
  utterance.rate = 1;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState("Tap mic and ask anything");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const sendToAIWithText = async (inputText, autoSpeak = true) => {
    const text = inputText.trim();

    if (!text) {
      setStatus("Please ask or type a question first.");
      return;
    }

    setLoading(true);
    setStatus("Thinking... sending question to AI");

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "API error");
      }

      setAnswer(data.answer_text);
      setHistory((prev) =>
        [{ question: text, answer: data.answer_text }, ...prev].slice(0, 10)
      );

      setStatus("Answer ready. Playing from speaker.");

      if (autoSpeak) {
        speakText(data.answer_text);
      }
    } catch (err) {
      setStatus("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const recognition = useMemo(() => {
    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) return null;

    const rec = new SpeechRecognition();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.continuous = false;

    rec.onstart = () => {
      setStatus("Listening...");
      setQuestion("");
      setAnswer("");
    };

    rec.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setQuestion(text);
      setStatus("Question captured. Sending to AI automatically...");

      setTimeout(() => {
        sendToAIWithText(text, true);
      }, 500);
    };

    rec.onerror = (event) => {
      setStatus("Mic error: " + event.error);
    };

    rec.onend = () => {
      setStatus((old) =>
        old === "Listening..." ? "Voice stopped. Processing..." : old
      );
    };

    return rec;
  }, []);

  const startListening = () => {
    if (!recognition) {
      setStatus("SpeechRecognition not supported. Use Chrome browser.");
      return;
    }

    window.speechSynthesis.cancel();
    recognition.start();
  };

  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    setStatus("Audio stopped");
  };

  const sendToAI = async () => {
    await sendToAIWithText(question, true);
  };

  const askAgain = () => {
    setQuestion("");
    setAnswer("");
    setStatus("Tap mic and ask anything");
    window.speechSynthesis.cancel();
  };

  return (
    <div className="page">
      <div className="card">
        <h1>VoiceGPT Assistant</h1>
        <p className="subtitle">Mic → OpenRouter AI → Speaker</p>

        <div className="status">{status}</div>

        <button className="micButton" onClick={startListening} disabled={loading}>
          <Mic size={44} />
        </button>

        <label>Your Question</label>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Speak using mic or type question here..."
        />

        <div className="actions">
          <button onClick={sendToAI} disabled={loading}>
            <Send size={18} /> {loading ? "Thinking..." : "Send Text to AI"}
          </button>

          <button onClick={() => answer && speakText(answer)} disabled={!answer}>
            <Volume2 size={18} /> Replay
          </button>

          <button onClick={stopSpeech}>
            <Square size={18} /> Stop
          </button>

          <button onClick={askAgain}>
            <RotateCcw size={18} /> Ask Again
          </button>
        </div>

        {answer && (
          <div className="answerBox">
            <h2>AI Answer</h2>
            <p>{answer}</p>
          </div>
        )}

        <div className="history">
          <h2>History</h2>

          {history.length === 0 && <p>No questions yet.</p>}

          {history.map((item, index) => (
            <div className="historyItem" key={index}>
              <strong>Q: {item.question}</strong>
              <p>A: {item.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
