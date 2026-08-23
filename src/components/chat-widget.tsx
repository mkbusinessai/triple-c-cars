"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { BUSINESS } from "@/lib/business";
import { parseChatMessage } from "@/lib/chat-intents";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/vehicle-format";
import type { Vehicle } from "@/types/database";

type ChatMessage = {
  id: string;
  role: "user" | "bot";
  text: string;
  vehicles?: Vehicle[];
};

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "bot",
  text: 'Hi! Try "what have you got under £5k", "do you have a Ford", or "what\'s the cheapest car".',
};

const telHref = `tel:${BUSINESS.phone.replace(/\s+/g, "")}`;

let idCounter = 0;
function nextId() {
  idCounter += 1;
  return `msg-${idCounter}`;
}

function fallbackReply(): ChatMessage {
  return {
    id: nextId(),
    role: "bot",
    text: `Sorry, I couldn't find that — call us on ${BUSINESS.phone} and the team will help.`,
  };
}

/**
 * Deterministic-only chat widget: every reply comes straight from a live
 * query against the vehicles table (status = available), never a guess.
 * There is no AI/LLM involved — unmatched queries fall back to a phone
 * number, they are never answered speculatively.
 */
async function answer(text: string): Promise<ChatMessage> {
  const intent = parseChatMessage(text);
  const supabase = createClient();

  if (intent.type === "cheapest") {
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("status", "available")
      .order("price", { ascending: true })
      .limit(1);

    if (error || !data || data.length === 0) return fallbackReply();

    return {
      id: nextId(),
      role: "bot",
      text: "Our cheapest available vehicle right now:",
      vehicles: data as Vehicle[],
    };
  }

  if (intent.type === "under_price") {
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("status", "available")
      .lte("price", intent.maxPricePence)
      .order("price", { ascending: true })
      .limit(5);

    if (error) return fallbackReply();

    if (data.length === 0) {
      return {
        id: nextId(),
        role: "bot",
        text: `Nothing available under ${formatPrice(intent.maxPricePence)} right now. Call us on ${BUSINESS.phone} and we'll let you know what's coming in.`,
      };
    }

    return {
      id: nextId(),
      role: "bot",
      text: `Found ${data.length} available under ${formatPrice(intent.maxPricePence)}:`,
      vehicles: data as Vehicle[],
    };
  }

  if (intent.type === "make") {
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("status", "available")
      .or(`make.ilike.%${intent.term}%,model.ilike.%${intent.term}%`)
      .order("price", { ascending: true })
      .limit(5);

    if (error) return fallbackReply();

    if (data.length === 0) {
      return {
        id: nextId(),
        role: "bot",
        text: `Nothing matching "${intent.term}" in stock right now. Call us on ${BUSINESS.phone} and we'll let you know what's coming in.`,
      };
    }

    return {
      id: nextId(),
      role: "bot",
      text: `Here's what we've got matching "${intent.term}":`,
      vehicles: data as Vehicle[],
    };
  }

  return fallbackReply();
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, pending]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || pending) return;

    setMessages((prev) => [...prev, { id: nextId(), role: "user", text }]);
    setInput("");
    setPending(true);

    const reply = await answer(text);
    setMessages((prev) => [...prev, reply]);
    setPending(false);
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end sm:right-6 sm:bottom-6">
      {open && (
        <div className="mb-3 flex h-[28rem] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-navy-950 px-4 py-3">
            <span className="text-sm font-semibold text-white">Ask us</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="text-navy-100 hover:text-white"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message) => (
              <ChatBubble key={message.id} message={message} />
            ))}
            {pending && <div className="text-xs text-zinc-400">Looking that up…</div>}
          </div>

          <form onSubmit={handleSend} className="flex gap-2 border-t border-zinc-200 p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. cheapest car"
              aria-label="Type your question"
              className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
            />
            <button
              type="submit"
              disabled={pending || !input.trim()}
              className="rounded-lg bg-navy-950 px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
            >
              Send
            </button>
          </form>

          <p className="border-t border-zinc-100 px-4 py-2 text-center text-[11px] text-zinc-400">
            Or call us on{" "}
            <a href={telHref} className="font-medium text-zinc-600 hover:text-navy-950">
              {BUSINESS.phone}
            </a>
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Open chat"}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-navy-950 shadow-lg transition-transform hover:scale-105"
      >
        {open ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-6 w-6">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-6 w-6">
            <path
              d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>
    </div>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-navy-950 px-3 py-2 text-sm text-white">
          {message.text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] space-y-2 rounded-2xl rounded-bl-sm bg-zinc-100 px-3 py-2 text-sm text-zinc-800">
        <p>{message.text}</p>
        {message.vehicles && message.vehicles.length > 0 && (
          <ul className="space-y-1.5">
            {message.vehicles.map((vehicle) => (
              <li key={vehicle.id}>
                <Link
                  href={`/cars/${vehicle.id}`}
                  className="block rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs hover:border-accent"
                >
                  <span className="font-medium text-navy-950">
                    {vehicle.make} {vehicle.model}
                  </span>
                  <span className="ml-1 text-zinc-500">— {formatPrice(vehicle.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
