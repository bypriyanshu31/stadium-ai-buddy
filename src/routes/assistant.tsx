import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Bot, RefreshCw, Send, Trash2, User, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { t } from "@/lib/i18n";
import { usePreferences } from "@/lib/preferences";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "I'm at Gate 4. How do I reach Section B12?",
  "Which entrance has the shortest wait?",
  "Where is the nearest accessible restroom?",
  "I need medical help near Section C4.",
  "Suggest the least crowded route to Gate 5.",
  "How do I reach the nearest metro after the match?",
];

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "AI Stadium Copilot — StadiumAI 26" },
      { name: "description", content: "Ask the GenAI stadium copilot about navigation, crowds, accessibility, safety and transport." },
    ],
  }),
  component: AssistantPage,
});

function AssistantPage() {
  const { prefs } = usePreferences();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [mode, setMode] = useState<"live" | "demo" | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const chat = useMutation({
    mutationFn: async (msgs: Message[]) => {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: prefs.language, messages: msgs }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? `Request failed (${res.status})`);
      }
      return (await res.json()) as { reply: string; mode: "live" | "demo"; fallback?: boolean };
    },
    onSuccess: (data) => {
      setMode(data.mode);
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      if (data.fallback) toast.warning("AI unavailable — using Demo Mode.");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, chat.isPending]);

  function send(text: string) {
    const trimmed = text.trim().slice(0, 2000);
    if (!trimmed) return;
    const next: Message[] = [...messages, { role: "user", content: trimmed }];
    setMessages(next);
    setInput("");
    chat.mutate(next);
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">AI Stadium Copilot</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Grounded in simulated stadium context. Answers respect your language and accessibility preferences.
            </p>
          </div>
          <span
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
              mode === "live"
                ? "border-[var(--neon-cyan)]/60 text-[var(--neon-cyan)] bg-[var(--neon-cyan)]/10"
                : "border-amber-400/50 text-amber-300 bg-amber-400/10"
            }`}
            aria-live="polite"
          >
            <Zap className="h-3 w-3" aria-hidden />
            {mode === "live" ? t(prefs.language, "liveAI") : t(prefs.language, "demoMode")}
          </span>
        </header>

        <div
          ref={scrollerRef}
          className="glass mt-6 rounded-2xl p-4 md:p-6 min-h-[420px] max-h-[60vh] overflow-y-auto space-y-4"
          role="log"
          aria-live="polite"
          aria-atomic="false"
        >
          {messages.length === 0 && !chat.isPending && (
            <div className="text-center py-12">
              <Bot className="mx-auto h-10 w-10 text-[var(--neon-cyan)]" aria-hidden />
              <p className="mt-3 text-muted-foreground">Try one of these questions</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-sm rounded-full border border-border bg-secondary/60 px-3 py-1.5 hover:bg-secondary transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "assistant" && (
                <div className="grid place-items-center h-8 w-8 rounded-full bg-gradient-to-br from-[var(--neon-blue)] to-[var(--neon-violet)]" aria-hidden>
                  <Bot className="h-4 w-4 text-primary-foreground" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary/80 text-foreground"
                }`}
              >
                {m.content}
              </div>
              {m.role === "user" && (
                <div className="grid place-items-center h-8 w-8 rounded-full bg-secondary" aria-hidden>
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {chat.isPending && (
            <div className="flex gap-3 items-center text-muted-foreground text-sm">
              <div className="grid place-items-center h-8 w-8 rounded-full bg-gradient-to-br from-[var(--neon-blue)] to-[var(--neon-violet)]">
                <Bot className="h-4 w-4 text-primary-foreground" aria-hidden />
              </div>
              <div className="flex gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--neon-cyan)] animate-bounce" />
                <span className="h-2 w-2 rounded-full bg-[var(--neon-cyan)] animate-bounce [animation-delay:120ms]" />
                <span className="h-2 w-2 rounded-full bg-[var(--neon-cyan)] animate-bounce [animation-delay:240ms]" />
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="mt-4 flex gap-2"
        >
          <label htmlFor="chat-input" className="sr-only">
            {t(prefs.language, "askAnything")}
          </label>
          <input
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={2000}
            placeholder={t(prefs.language, "askAnything")}
            className="flex-1 rounded-lg bg-secondary/60 border border-border px-4 py-3 text-sm outline-none focus:border-[var(--neon-blue)]"
            disabled={chat.isPending}
          />
          <button
            type="submit"
            disabled={chat.isPending || !input.trim()}
            className="inline-flex items-center gap-1 rounded-lg bg-primary text-primary-foreground px-4 py-3 text-sm font-medium disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden /> {t(prefs.language, "send")}
          </button>
          {chat.isError && (
            <button
              type="button"
              onClick={() => chat.mutate(messages)}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-3 text-sm"
              aria-label="Retry"
            >
              <RefreshCw className="h-4 w-4" aria-hidden />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setMode(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-3 text-sm"
            aria-label={t(prefs.language, "clear")}
            disabled={messages.length === 0}
          >
            <Trash2 className="h-4 w-4" aria-hidden />
          </button>
        </form>

        <p className="mt-3 text-xs text-muted-foreground">
          AI responses are grounded in simulated stadium context. For real emergencies, contact on-site staff or local emergency services.
        </p>
      </div>
    </AppShell>
  );
}
