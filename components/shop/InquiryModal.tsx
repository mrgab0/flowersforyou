"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { X, Send, Sparkles, RotateCcw, MessageCircle } from "lucide-react";

interface InquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const WHATSAPP_URL =
  "https://wa.me/16576988586?text=Hola%20Flowers%20For%20You%2C%20quisiera%20ayuda%20con%20un%20arreglo%20floral.";

const QUICK_PROMPTS = [
  "¿Qué ramos de rosas tienes?",
  "¿Cuáles son sus precios?",
  "¿Hacen envíos en Houston?",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "¡Hola! Soy tu asistente de Flowers For You. ¿Qué ocasión o arreglo estás buscando hoy?",
};

function renderMessageWithLinks(text: string) {
  const parts = text.split(/(\/productos\/[a-zA-Z0-9_-]+)/g);
  return parts.map((part, idx) => {
    if (/^\/productos\/[a-zA-Z0-9_-]+$/.test(part)) {
      return (
        <Link
          key={`${part}-${idx}`}
          href={part}
          className="underline font-bold text-[#D81B60] hover:text-[#AD1457] break-all"
        >
          Ver producto
        </Link>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export const InquiryModal = ({ isOpen, onClose }: InquiryModalProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, errorMsg, isOpen]);

  if (!isOpen) return null;

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed.slice(0, 600),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setErrorMsg(null);
    setLoading(true);

    try {
      const payload = nextHistory
        .filter((m) => m.id !== "welcome")
        .slice(-8)
        .map(({ role, text }) => ({ role, text }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: payload }),
      });

      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };

      if (!res.ok || !data.reply) {
        setErrorMsg(
          data.error || "No pudimos responder ahora mismo. Puedes escribirnos por WhatsApp."
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data.reply as string,
        },
      ]);
    } catch {
      setErrorMsg("Error de conexión. Intenta de nuevo o escríbenos por WhatsApp.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setErrorMsg(null);
    setInput("");
  };

  return (
    <>
      {/* Overlay opcional solo en móviles para enfocar el chat */}
      <div className="fixed inset-0 z-[90] bg-black/25 sm:hidden" onClick={onClose} />

      <div className="fixed bottom-24 right-4 sm:right-8 z-[100] w-[calc(100vw-2rem)] sm:w-[380px] h-[68vh] sm:h-[550px] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-stone-200">
        {/* Cabecera */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#D81B60] text-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-1.5 rounded-full bg-white/20 shrink-0">
              <Sparkles size={16} />
            </div>
            <div className="leading-tight truncate">
              <p className="font-bold text-sm truncate">Consulta Floral</p>
              <p className="text-[11px] text-white/85 truncate">Flowers For You • Asistente</p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="p-1.5 hover:bg-white/20 rounded-full transition"
              title="Reiniciar conversación"
              aria-label="Reiniciar conversación"
            >
              <RotateCcw size={15} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 hover:bg-white/20 rounded-full transition"
              title="Cerrar chat"
              aria-label="Cerrar chat"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Mensajes */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
                  msg.role === "user"
                    ? "bg-[#D81B60] text-white rounded-br-sm"
                    : "bg-white text-stone-800 border border-stone-200 rounded-bl-sm shadow-xs"
                }`}
              >
                {msg.role === "assistant" ? renderMessageWithLinks(msg.text) : msg.text}
              </div>
            </div>
          ))}

          {messages.length === 1 && !loading && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="text-[11px] font-medium px-3 py-1.5 rounded-full bg-white border border-pink-200 text-[#D81B60] hover:bg-pink-50 transition"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-stone-200 rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs text-stone-500 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-[#D81B60] rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-[#D81B60] rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-[#D81B60] rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs space-y-2">
              <p>{errorMsg}</p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700 transition"
              >
                <MessageCircle size={13} />
                <span>Escribir por WhatsApp</span>
              </a>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-3 border-t border-stone-200 bg-white shrink-0">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu consulta..."
              maxLength={600}
              disabled={loading}
              className="flex-1 text-xs sm:text-sm px-3.5 py-2.5 rounded-full border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-full bg-[#D81B60] text-white hover:bg-[#AD1457] transition disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              aria-label="Enviar mensaje"
            >
              <Send size={16} />
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-[10px] text-stone-400">
            <span>Respuestas rápidas con IA</span>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-emerald-600 hover:underline inline-flex items-center gap-1"
            >
              <MessageCircle size={11} />
              <span>WhatsApp directo</span>
            </a>
          </div>
        </form>
      </div>
    </>
  );
};
