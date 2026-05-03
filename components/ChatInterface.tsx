"use client";

import { useState, useRef, useEffect } from "react";
import { Message, UserProfile } from "@/types";

interface ChatInterfaceProps {
  profile: UserProfile;
  reformaContext: string;
  onBack: () => void;
}

const SUGGESTED_QUESTIONS = [
  "¿Cuánto mejorará mi pensión con la reforma?",
  "¿Cuándo se implementa el 6% adicional del empleador?",
  "¿Tengo derecho a la Pensión Garantizada Universal?",
  "¿Debo cambiame de AFP con la nueva ley?",
  "¿Qué pasa si soy trabajador independiente?",
  "¿A qué edad me puedo jubilar?",
];

export default function ChatInterface({
  profile,
  reformaContext,
  onBack,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: `¡Hola ${profile.nombre}! 👋 Soy tu consultor de pensiones especializado en la **Reforma Previsional de Chile 2024**.

He revisado tu perfil:
- **${profile.edad} años**, trabajador ${profile.tipoTrabajador}
- **Salario:** $${profile.salarioBruto.toLocaleString("es-CL")} brutos mensuales
- **AFP:** ${profile.afp} · **${profile.anosCotizados} años** cotizando

¿En qué puedo ayudarte hoy? Puedes preguntarme sobre cómo la reforma afecta tu situación específica, estimaciones de tu futura pensión, o cualquier duda sobre el nuevo sistema.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMessage: Message = { role: "user", content: text };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    // Add empty assistant message for streaming
    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: "" },
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages,
          profile,
          reformaContext,
        }),
      });

      if (!response.ok) throw new Error("Error en la consulta");

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: updated[updated.length - 1].content + chunk,
          };
          return updated;
        });
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "assistant",
          content: "Lo siento, hubo un error al procesar tu consulta. Por favor intenta nuevamente.",
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-blue-900 text-white px-4 py-3 flex items-center gap-3 shadow-lg">
        <button
          onClick={onBack}
          className="p-2 hover:bg-blue-800 rounded-lg transition-colors"
          title="Volver al perfil"
        >
          ←
        </button>
        <div className="flex items-center gap-2">
          <span className="text-2xl">🇨🇱</span>
          <div>
            <h1 className="font-bold text-lg leading-none">Consultor de Pensiones</h1>
            <p className="text-blue-300 text-xs">Reforma Previsional 2024 · {profile.nombre}</p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="w-2 h-2 bg-green-400 rounded-full"></span>
          <span className="text-xs text-blue-200">En línea</span>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-w-4xl w-full mx-auto">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-blue-900 flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1">
                🏦
              </div>
            )}
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-tr-sm"
                  : "bg-white text-gray-800 rounded-tl-sm border border-gray-100"
              }`}
            >
              {msg.content ? (
                <MessageContent content={msg.content} isUser={msg.role === "user"} />
              ) : (
                <div className="flex gap-1 py-1">
                  <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              )}
            </div>
            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm ml-2 flex-shrink-0 mt-1 text-white font-bold">
                {profile.nombre[0]?.toUpperCase()}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested questions */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2 max-w-4xl w-full mx-auto">
          <p className="text-xs text-gray-500 mb-2">Preguntas sugeridas:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                disabled={loading}
                className="text-xs bg-white border border-blue-200 text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-full transition-colors disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="max-w-4xl mx-auto flex gap-3 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe tu consulta sobre pensiones..."
            disabled={loading}
            rows={1}
            className="flex-1 border border-gray-300 rounded-xl px-4 py-3 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm"
            style={{ maxHeight: "120px", overflowY: "auto" }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white p-3 rounded-xl transition-colors flex-shrink-0"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </div>
        <p className="text-xs text-gray-400 text-center mt-2">
          Información orientativa. Consulta con un asesor financiero certificado para decisiones importantes.
        </p>
      </div>
    </div>
  );
}

// Simple markdown-like renderer
function MessageContent({ content, isUser }: { content: string; isUser: boolean }) {
  const lines = content.split("\n");
  return (
    <div className="text-sm leading-relaxed space-y-1">
      {lines.map((line, i) => {
        if (line.startsWith("## ")) {
          return <h3 key={i} className={`font-bold text-base mt-2 ${isUser ? "text-white" : "text-gray-900"}`}>{line.slice(3)}</h3>;
        }
        if (line.startsWith("### ")) {
          return <h4 key={i} className={`font-semibold mt-1 ${isUser ? "text-white" : "text-gray-800"}`}>{line.slice(4)}</h4>;
        }
        if (line.startsWith("- ") || line.startsWith("• ")) {
          return (
            <div key={i} className="flex gap-2">
              <span className="flex-shrink-0 mt-0.5">•</span>
              <span>{renderInline(line.slice(2), isUser)}</span>
            </div>
          );
        }
        if (line.trim() === "") return <div key={i} className="h-1" />;
        return <p key={i}>{renderInline(line, isUser)}</p>;
      })}
    </div>
  );
}

function renderInline(text: string, isUser: boolean): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className={isUser ? "text-white font-bold" : "text-gray-900 font-bold"}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}
