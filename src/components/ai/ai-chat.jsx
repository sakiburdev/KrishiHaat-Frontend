"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, LoaderCircle, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/providers/auth-provider";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "I need 10 kg of good mango. What do you have?",
  "Which fish is in season right now?",
  "আমার ৫ কেজি মধু লাগবে",
  "How does pre-ordering work?",
];

const BATCH_LINK = /(\/batches\/[a-f0-9]{24})/g;
const IS_BATCH_LINK = /^\/batches\/[a-f0-9]{24}$/;

function ReplyText({ text }) {
  return (
    <p className="whitespace-pre-wrap leading-relaxed">
      {text.split(BATCH_LINK).map((part, index) =>
        IS_BATCH_LINK.test(part) ? (
          <Link
            key={index}
            href={part}
            className="mx-0.5 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground"
          >
            View batch <ArrowUpRight className="size-3" />
          </Link>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </p>
  );
}

function Gate({ title, text, children }) {
  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-2xl border bg-card p-8 text-center shadow-sm">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent text-accent-foreground">
        <Sparkles className="size-6" />
      </span>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-muted-foreground">{text}</p>
      <div className="flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

export function AiChat() {
  const { user, loading } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottom = useRef(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  if (loading)
    return <Skeleton className="mx-auto h-96 w-full max-w-3xl rounded-2xl" />;

  if (!user) {
    return (
      <Gate
        title="Log in to chat"
        text="The Harvest Assistant finds open batches that match what you need."
      >
        <Link href="/login?next=/ai-assistant" className={buttonVariants()}>
          Login
        </Link>
        <Link
          href="/register?next=/ai-assistant"
          className={buttonVariants({ variant: "outline" })}
        >
          Create account
        </Link>
      </Gate>
    );
  }

  if (user.role !== "user") {
    return (
      <Gate
        title="This assistant is for buyers"
        text={
          user.role === "operator"
            ? "As a farmer group you have your own AI helper: it writes batch descriptions on the Add Batch page."
            : "Buyer accounts can chat with the Harvest Assistant."
        }
      >
        <Link
          href={
            user.role === "operator"
              ? "/dashboard/operator/add-batch"
              : "/dashboard/admin"
          }
          className={buttonVariants()}
        >
          {user.role === "operator" ? "Go to Add Batch" : "Back to dashboard"}
        </Link>
      </Gate>
    );
  }

  const send = async (raw) => {
    const message = raw.trim();
    if (!message || sending) return;

    const history = messages
      .filter((item) => !item.error)
      .slice(-6)
      .map(({ role, text: body }) => ({ role, text: body }));

    setMessages((current) => [...current, { role: "user", text: message }]);
    setText("");
    setSending(true);

    const result = await api.post("/api/ai/chat", { message, history });

    setSending(false);
    setMessages((current) => [
      ...current,
      result.ok
        ? { role: "model", text: result.data.reply }
        : { role: "model", text: result.message, error: true },
    ]);
  };

  const onKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send(text);
    }
  };

  return (
    <div className="mx-auto flex h-[72dvh] min-h-[30rem] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div
        className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
        aria-live="polite"
      >
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
              <Sparkles className="size-6" />
            </span>
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">
                Hi {user.name.split(" ")[0]}, what are you looking for?
              </h2>
              <p className="text-sm text-muted-foreground">
                Tell me what you need and I will find matching harvest batches.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  className="rounded-full border bg-background px-4 py-2 text-sm transition-colors hover:bg-accent"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={cn(
              "flex",
              message.role === "user" ? "justify-end" : "justify-start",
            )}
          >
            <div
              className={cn(
                "max-w-[88%] rounded-2xl px-4 py-3 text-sm",
                message.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : message.error
                    ? "border border-destructive/40 bg-destructive/10 text-destructive"
                    : "bg-muted",
              )}
            >
              {message.role === "user" ? (
                <p className="whitespace-pre-wrap">{message.text}</p>
              ) : (
                <ReplyText text={message.text} />
              )}
            </div>
          </div>
        ))}

        {sending && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
              <LoaderCircle className="size-4 animate-spin" /> Looking through
              the open batches...
            </div>
          </div>
        )}
        <div ref={bottom} />
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(text);
        }}
        className="flex items-end gap-2 border-t bg-background/60 p-3 sm:p-4"
      >
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          maxLength={500}
          placeholder="Ask about a crop, a district or a price..."
          aria-label="Your question"
          className="max-h-32 min-h-11 resize-none"
        />
        <Button
          type="submit"
          size="icon"
          className="size-11 shrink-0"
          disabled={sending || !text.trim()}
          aria-label="Send"
        >
          <ArrowUp className="size-5" />
        </Button>
      </form>
    </div>
  );
}
