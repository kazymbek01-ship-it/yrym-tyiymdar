import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  MessageSquareText,
  PanelRightClose,
  PanelRightOpen,
  RotateCw,
  Send,
  X,
} from "lucide-react";
import { ShanyrakLogo } from "./KazakhOrnaments";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

interface AiAssistantPanelProps {
  desktopOpen: boolean;
  mobileOpen: boolean;
  externalPrompt: { text: string; contextTitle?: string; nonce: number } | null;
  onToggleDesktop: () => void;
  onCloseMobile: () => void;
}

const STARTER_QUESTIONS = [
  "«Нанды баспа» тыйымының тарихи мәні қандай?",
  "Бала тәрбиесіне қатысты қандай тыйымдар бар?",
  "Табиғатты қорғауға байланысты мысал келтірші",
];

function formatAssistantText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-[#1C1917]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export function AiAssistantPanel({
  desktopOpen,
  mobileOpen,
  externalPrompt,
  onToggleDesktop,
  onCloseMobile,
}: AiAssistantPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Сәлем! Мен — қазақ халқының ырым-тыйымдарын түсіндіретін ИИ көмекшімін. Кез келген тыйымның тарихи, тәрбиелік немесе практикалық мағынасы туралы сұрақ қойыңыз!",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedRequest, setLastFailedRequest] = useState<{
    text: string;
    contextTitle?: string;
  } | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastHandledNonce = useRef<number>(0);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const sendMessage = async (
    textToSend: string,
    contextTitle?: string,
    isRetry = false
  ) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const historySnapshot = messages
      .filter((m) => m.id !== "welcome")
      .map((m) => ({ role: m.role, text: m.text }));

    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        text: trimmed,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInputValue("");
    }

    setErrorMessage(null);
    setLastFailedRequest(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          contextTitle,
          history: historySnapshot,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        setErrorMessage(
          data.error ||
            "ИИ көмекшіден жауап алу мүмкін болмады. Қайталап көріңіз."
        );
        setLastFailedRequest({ text: trimmed, contextTitle });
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
      setErrorMessage(
        "Сервермен байланыс орнату кезінде қате шықты. Желіні тексеріңіз."
      );
      setLastFailedRequest({ text: trimmed, contextTitle });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (
      externalPrompt &&
      externalPrompt.nonce !== lastHandledNonce.current &&
      externalPrompt.text
    ) {
      lastHandledNonce.current = externalPrompt.nonce;
      void sendMessage(externalPrompt.text, externalPrompt.contextTitle);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const panelContent = (isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full bg-[#FBF9F5] border-l border-stone-200">
      {/* Assistant Header */}
      <div className="px-4 py-3.5 border-b border-stone-200 bg-[#F3EFE6] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#1D4E6E] text-[#F5E6CC] flex items-center justify-center shrink-0">
            <ShanyrakLogo className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-serif text-sm font-bold text-[#1C1917] truncate">
              Данагөй ИИ көмекші
            </h2>
            <p className="text-xs text-stone-600 truncate">
              Этнопедагогика кеңесшісі
            </p>
          </div>
        </div>

        {isMobileDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="ИИ көмекшіні жабу"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleDesktop}
            aria-label="ИИ көмекші панелін жию"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Chat Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex animate-scale-in ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                msg.role === "user"
                  ? "bg-[#1D4E6E] text-[#FBF9F5]"
                  : "bg-[#F3EFE6] border border-stone-200 text-[#1C1917]"
              }`}
            >
              {msg.role === "assistant"
                ? formatAssistantText(msg.text)
                : msg.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start animate-scale-in">
            <div className="rounded-xl px-3.5 py-2.5 text-xs text-stone-600 bg-[#F3EFE6] border border-stone-200">
              Жауап дайындалуда...
            </div>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-[#8C3B22]/30 bg-[#8C3B22]/8 p-3 text-xs text-[#8C3B22] space-y-2 animate-scale-in"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
            {lastFailedRequest && (
              <button
                type="button"
                onClick={() =>
                  void sendMessage(
                    lastFailedRequest.text,
                    lastFailedRequest.contextTitle,
                    true
                  )
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#8C3B22] text-white font-medium hover:bg-[#702F1B] cursor-pointer"
              >
                <RotateCw className="w-3 h-3" />
                <span>Қайта жіберу</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Quick Starter Prompts */}
      <div className="px-4 py-2.5 border-t border-stone-200/80 bg-[#FBF9F5]">
        <div className="text-[11px] font-medium text-stone-500 mb-1.5">
          Жиі қойылатын сұрақтар:
        </div>
        <div className="flex flex-col gap-1.5">
          {STARTER_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isLoading}
              onClick={() => void sendMessage(q)}
              className="text-left text-xs text-[#1D4E6E] hover:text-[#143850] bg-[#F3EFE6]/80 hover:bg-[#F3EFE6] border border-stone-200 rounded-lg px-2.5 py-1.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="p-3.5 border-t border-stone-200 bg-white flex items-center gap-2"
      >
        <label htmlFor="ai-chat-input" className="sr-only">
          ИИ көмекшіге сұрақ жазу
        </label>
        <input
          id="ai-chat-input"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Сұрағыңызды жазыңыз..."
          disabled={isLoading}
          className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-stone-300 bg-[#FBF9F5] text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1D4E6E]"
        />
        <button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          aria-label="Сұрақ жіберу"
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#1D4E6E] hover:bg-[#143850] disabled:opacity-40 text-[#FBF9F5] transition-colors shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );

  useEffect(() => {
    if (!mobileOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseMobile();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop Right-Edge Docked AI Panel */}
      <aside
        aria-label="ИИ көмекші панелі"
        aria-hidden={!desktopOpen}
        className={`hidden xl:block shrink-0 transition-all duration-200 ${
          desktopOpen ? "w-[350px]" : "w-0 overflow-hidden"
        }`}
      >
        <div
          className={`fixed top-0 right-0 bottom-0 w-[350px] z-40 transition-all duration-200 ${
            desktopOpen
              ? "translate-x-0 opacity-100 visible"
              : "translate-x-full opacity-0 invisible pointer-events-none"
          }`}
        >
          {panelContent(false)}
        </div>
      </aside>

      {/* Desktop Re-open Edge Tab when collapsed */}
      {!desktopOpen && (
        <button
          type="button"
          onClick={onToggleDesktop}
          aria-label="ИИ көмекшіні ашу"
          className="hidden xl:inline-flex fixed right-4 bottom-6 z-40 items-center gap-2 px-4 py-3 rounded-xl bg-[#1D4E6E] hover:bg-[#143850] text-[#FBF9F5] shadow-lg text-sm font-medium transition-colors cursor-pointer"
        >
          <PanelRightOpen className="w-4 h-4" />
          <span>ИИ Көмекші</span>
        </button>
      )}

      {/* Mobile / Tablet Right-Edge Floating Trigger (when drawer closed) */}
      {!mobileOpen && (
        <button
          type="button"
          onClick={onToggleDesktop}
          aria-label="ИИ көмекшіні ашу"
          className="xl:hidden fixed right-4 bottom-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#1D4E6E] hover:bg-[#143850] text-[#FBF9F5] shadow-lg text-sm font-medium transition-colors cursor-pointer"
        >
          <MessageSquareText className="w-4 h-4" />
          <span>ИИ Көмекші</span>
        </button>
      )}

      {/* Mobile / Tablet Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="xl:hidden fixed inset-0 z-50 flex justify-end bg-stone-950/50"
          role="dialog"
          aria-modal="true"
          aria-label="ИИ көмекші"
          onClick={onCloseMobile}
        >
          <div
            className="w-full max-w-sm h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {panelContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
