"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Content } from "../content";
import { Icon } from "./svg-icons";

type Message = { role: "user" | "assistant"; content: string };

type Props = { chat: Content["chat"]; name: string; phone: string; start: string };

export function ChatBot({ chat, name, phone, start }: Props) {
  const whatsapp = `https://wa.me/${phone.replace(/\D/g, "")}`;
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  // Keep the newest words in view while the answer arrives.
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, error, open]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  async function ask(question: string) {
    const text = question.trim();
    if (!text || waiting) return;
    const history: Message[] = [...messages, { role: "user", content: text }];
    setMessages(history);
    setDraft("");
    setError("");
    setWaiting(true);

    let answer = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (response.status === 429) throw new Error("busy");
      if (!response.ok || !response.body) throw new Error("failed");

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += value;
        setMessages([...history, { role: "assistant", content: answer.replaceAll("**", "") }]);
      }
      if (!answer.trim()) throw new Error("empty");
    } catch (e) {
      // Drop the unanswered question from the history and give it back to edit or resend.
      if (!answer) {
        setMessages(messages);
        setDraft(text);
      }
      setError(
        e instanceof Error && e.message === "busy"
          ? `I’m getting a lot of questions right now. Please try again in a few minutes, or message ${name} on WhatsApp.`
          : `Sorry, I couldn’t answer that. Please try again, or message ${name} on WhatsApp.`,
      );
    } finally {
      setWaiting(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    ask(draft);
  }

  const bubble = "max-w-[85%] whitespace-pre-wrap rounded-3xl px-4 py-3 leading-relaxed [overflow-wrap:anywhere]";

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label={`Chat with ${name}’s AI assistant`}
          onKeyDown={(e) => e.key === "Escape" && close()}
          className="chat-panel fixed inset-x-3 bottom-3 z-45 flex h-[min(640px,calc(100dvh-24px))] flex-col overflow-clip rounded-[28px] bg-surface shadow-[0_24px_80px_rgb(0_0_0/0.45)] sm:left-auto sm:right-6 sm:bottom-6 sm:h-[min(640px,calc(100dvh-112px))] sm:w-[400px]"
        >
          <header className="relative bg-red px-6 pb-9 pt-5 text-onred">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-4xl font-black uppercase leading-none">{chat.title}</h2>
              <button
                type="button"
                onClick={close}
                aria-label="Close chat"
                className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-black text-white transition hover:scale-105"
              >
                <Icon name="plus" className="size-5 rotate-45" />
              </button>
            </div>
            <p className="mt-1 text-sm font-medium">{name}’s AI assistant. It can make mistakes.</p>
            <span aria-hidden className="chat-wave absolute inset-x-0 bottom-0 h-5" />
          </header>

          <div
            ref={log}
            role="log"
            aria-label="Messages"
            aria-busy={waiting}
            tabIndex={0}
            data-lenis-prevent
            className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 py-4"
          >
            <p className={`${bubble} self-start bg-fg/8`}>{chat.greeting}</p>

            {messages.map(({ role, content }, i) => (
              <p key={i} className={`${bubble} ${role === "user" ? "self-end bg-red text-onred" : "self-start bg-fg/8"}`}>
                {content}
              </p>
            ))}

            {waiting && messages[messages.length - 1]?.role === "user" && (
              <p className={`${bubble} flex gap-1.5 self-start bg-fg/8 py-5`}>
                <span className="sr-only">Writing an answer</span>
                {[0, 1, 2].map((i) => (
                  <span key={i} aria-hidden className="chat-dot size-2 rounded-full bg-red" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </p>
            )}

            {error && (
              <p role="alert" className={`${bubble} self-start bg-fg/8`}>
                {error}{" "}
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-red decoration-2 underline-offset-4">
                  Open WhatsApp
                </a>
              </p>
            )}

            {!messages.length && !waiting && (
              <ul className="mt-1 flex flex-wrap gap-2">
                {chat.suggestions.map((question) => (
                  <li key={question}>
                    <button
                      type="button"
                      onClick={() => ask(question)}
                      className="cursor-pointer rounded-full border border-fg/25 px-4 py-2.5 text-left text-sm transition hover:border-red hover:bg-red hover:text-onred"
                    >
                      {question}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-3">
            <div className="flex items-center gap-2 rounded-full bg-fg/8 p-1.5 pl-5 focus-within:outline-2 focus-within:outline-red">
              <input
                ref={input}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={1000}
                aria-label="Your question"
                placeholder="Type your question"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-base placeholder:text-muted focus:outline-none"
              />
              <button
                type="submit"
                disabled={waiting || !draft.trim()}
                aria-label="Send"
                className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-red text-onred transition hover:scale-105 disabled:cursor-default disabled:bg-fg/10 disabled:text-muted disabled:hover:scale-100"
              >
                <Icon name="arrow" className="size-5 -rotate-90" />
              </button>
            </div>
            <p className="mt-3 flex justify-center gap-6 pb-1 text-sm text-soft">
              <a href={start} onClick={() => setOpen(false)} className="underline decoration-red decoration-2 underline-offset-4 hover:text-fg">
                Start a project
              </a>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="underline decoration-red decoration-2 underline-offset-4 hover:text-fg">
                WhatsApp {name}
              </a>
            </p>
          </form>
        </section>
      )}

      <button
        ref={launcher}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open chat"
        aria-expanded={open}
        className={`chat-launcher fixed bottom-5 right-5 z-40 grid size-16 cursor-pointer place-items-center rounded-full bg-fg text-ink shadow-[0_12px_40px_rgb(0_0_0/0.35)] transition duration-300 hover:scale-110 sm:bottom-6 sm:right-6 ${open ? "pointer-events-none scale-50 opacity-0" : ""}`}
      >
        <Icon name="chat" className="size-7" />
        <span aria-hidden className="absolute right-0.5 top-0.5 size-4 rounded-full border-[3px] border-fg bg-red" />
      </button>
    </>
  );
}
