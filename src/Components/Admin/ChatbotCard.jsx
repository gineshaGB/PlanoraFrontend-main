// src/Components/Admin/ChatbotCard.jsx
import { useEffect, useRef, useState } from "react";
import { SendHorizontal } from "lucide-react";

export default function ChatbotCard() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      text: "Hi — ask me about exams or events, e.g. 'Is F0006 free on Oct 25 10:00-14:00?'",
      at: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);

  const listRef = useRef(null);
  const textareaRef = useRef(null);

  // scroll to bottom on new messages
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // auto-grow textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "40px";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }, [input]);

  const quickPrompts = [
    "What are the Upcoming Exams",
    "What are the upcoming events except exams",
    "Is F403 free on 24 oct 2025, 10.00am – 12.00pm?",
    "Is any upcoming musical events",
  ];

  async function send() {
    const trimmed = input.trim();
    if (!trimmed) return;

    const now = new Date();
    const userMsg = {
      id: Date.now(),
      role: "user",
      text: trimmed,
      at: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setError(null);

    // show typing
    setIsTyping(true);

    try {
      const res = await fetch("http://localhost:8080/api/chatbot/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Server error");
      }

      const assistantMsg = {
        id: Date.now() + 1,
        role: "assistant",
        text: data.reply || "No result.",
        at: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        facts: data.facts || [],
      };

      setMessages((m) => [...m, assistantMsg]);
    } catch (err) {
      console.error("Chat error:", err);
      setError(err.message || "Failed to send message");
      const errMsg = {
        id: Date.now() + 2,
        role: "assistant",
        text: "Sorry — I couldn't process your request. Try again later.",
        at: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((m) => [...m, errMsg]);
    } finally {
      setIsTyping(false);
    }
  }

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="rounded-2xl border border-border-blue bg-white p-5">
      {/* header */}
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Ask Planora</h3>
          <p className="text-xs text-slate-500">Support chatbot</p>
        </div>
      </div>

      {/* quick suggestions */}
      <div className="mb-3 flex flex-wrap gap-2">
        {quickPrompts.map((q, i) => (
          <button
            key={i}
            onClick={() => setInput(q)}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-700 hover:bg-slate-100"
          >
            {q}
          </button>
        ))}
      </div>

      {/* messages */}
      <div
        ref={listRef}
        className="max-h-80 space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/60 p-3"
      >
        {messages.map((m) => (
          <MessageRow key={m.id} role={m.role} at={m.at} text={m.text} />
        ))}

        {isTyping && (
          <div className="flex items-start gap-2">
            <Avatar variant="bot" />
            <div className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
              <TypingDots />
            </div>
          </div>
        )}
      </div>

      {/* error */}
      {error && <div className="mt-2 text-xs text-rose-600">{error}</div>}

      {/* input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="mt-4 flex items-end gap-2"
      >
        <div className="flex flex-1 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask anything… (Enter to send, Shift+Enter for new line)"
            className="max-h-40 w-full resize-none bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
        </div>

        <button
          type="submit"
          disabled={!input.trim()}
          className="grid h-11 w-11 place-items-center rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <SendHorizontal size={18} />
        </button>
      </form>
    </div>
  );
}

/* ---- UI helpers ---- */

function MessageRow({ role, text, at }) {
  const isUser = role === "user";
  return (
    <div
      className={[
        "flex items-start gap-2",
        isUser ? "justify-end" : "justify-start",
      ].join(" ")}
    >
      {!isUser && <Avatar variant="bot" />}
      <div
        className={[
          "max-w-[75%] rounded-2xl border px-3 py-2 text-sm",
          isUser
            ? "border-indigo-200 bg-indigo-50 text-slate-900"
            : "border-slate-200 bg-white text-slate-800",
        ].join(" ")}
      >
        <p className="whitespace-pre-wrap">{text}</p>
        <div className="mt-1 text-[10px] text-slate-500">{at}</div>
      </div>
      {isUser && <Avatar variant="user" />}
    </div>
  );
}

function Avatar({ variant = "bot" }) {
  return (
    <div
      className={[
        "grid h-8 w-8 place-items-center rounded-full text-xs font-semibold",
        variant === "bot"
          ? "bg-indigo-600 text-white"
          : "bg-slate-800 text-white",
      ].join(" ")}
      aria-hidden="true"
    >
      {variant === "bot" ? "P" : "U"}
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
    </div>
  );
}
