"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  Package,
  ShoppingBasket,
  Sprout,
  Truck,
  UserRound,
  Wallet,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { useAuth } from "@/components/providers/auth-provider";
import { api } from "@/lib/api";
import { formatBDT, formatKg } from "@/lib/format";

const DURATION = 1200;

function useCountUp(target, duration = DURATION) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame;
    let start;
    const reduce =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

    const tick = (now) => {
      if (start === undefined) start = now;
      const progress = reduce ? 1 : Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

function StatValue({ value, format }) {
  const animated = useCountUp(value);
  return <>{format(Math.round(animated))}</>;
}

const STAT_CARDS = [
  {
    key: "totalOrders",
    label: "Total orders",
    hint: "Confirmed, delivered and cancelled",
    icon: ShoppingBasket,
    format: (value) => value.toLocaleString("en-IN"),
  },
  {
    key: "activeOrders",
    label: "Active orders",
    hint: "Confirmed or on the way",
    icon: Truck,
    format: (value) => value.toLocaleString("en-IN"),
  },
  {
    key: "totalKg",
    label: "Paid kilograms",
    hint: "Total weight of paid orders",
    icon: Package,
    format: (value) => formatKg(value),
  },
  {
    key: "totalSpent",
    label: "Total spent",
    hint: "Paid orders, including delivery",
    icon: Wallet,
    format: (value) => formatBDT(value),
  },
];

const QUICK_LINKS = [
  {
    href: "/dashboard/user/orders",
    label: "My orders",
    text: "Track deliveries, download invoices and leave reviews.",
    icon: ShoppingBasket,
  },
  {
    href: "/dashboard/user/payments",
    label: "Payment history",
    text: "See every transaction and its status.",
    icon: CreditCard,
  },
  {
    href: "/dashboard/profile",
    label: "Your profile",
    text: "Keep your contact and delivery details up to date.",
    icon: UserRound,
  },
];

export function UserOverview() {
  const { user } = useAuth();
  const [state, setState] = useState({
    status: "loading",
    stats: null,
    message: "",
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    api.get("/api/orders/stats").then((result) => {
      if (!active) return;
      setState(
        result.ok
          ? { status: "ready", stats: result.data, message: "" }
          : { status: "error", stats: null, message: result.message },
      );
    });

    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = () => {
    setState((previous) => ({ ...previous, status: "loading" }));
    setAttempt((value) => value + 1);
  };

  const firstName = user?.name?.trim().split(" ")[0] || "there";

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="eyebrow">Dashboard</p>
          <h1 className="heading-lg">Welcome back, {firstName}</h1>
          <p className="max-w-2xl text-muted-foreground">
            Here is a snapshot of your pre-orders on KrishiHaat.
          </p>
        </div>
        <Link
          href="/batches"
          className={buttonVariants({ size: "lg", className: "gap-2" })}
        >
          Browse harvests <ArrowRight className="size-4" />
        </Link>
      </div>

      {state.status === "loading" && (
        <div
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          aria-busy="true"
          aria-label="Loading your summary"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="rounded-2xl border bg-card p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-11 w-11 rounded-xl" />
                <Skeleton className="h-3 w-10" />
              </div>
              <Skeleton className="mt-5 h-3 w-24" />
              <Skeleton className="mt-2.5 h-8 w-32" />
              <Skeleton className="mt-3 h-3 w-40" />
            </div>
          ))}
        </div>
      )}

      {state.status === "error" && (
        <EmptyState
          icon={Sprout}
          title="We could not load your summary"
          text={state.message}
          action={<Button onClick={retry}>Try again</Button>}
        />
      )}

      {state.status === "ready" && state.stats && (
        <>
          <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {STAT_CARDS.map(({ key, label, hint, icon: Icon, format }) => (
              <div
                key={key}
                className="rounded-2xl border bg-card p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {label}
                  </dt>
                  <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary">
                    <Icon className="size-5" />
                  </span>
                </div>
                <dd className="mt-5">
                  <span className="block font-display text-3xl font-bold leading-none tracking-tight">
                    <StatValue value={state.stats[key] ?? 0} format={format} />
                  </span>
                  <span className="mt-2.5 block text-xs leading-relaxed text-muted-foreground">
                    {hint}
                  </span>
                </dd>
              </div>
            ))}
          </dl>

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-bold">Quick links</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {QUICK_LINKS.map(({ href, label, text, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-start gap-4 rounded-2xl border bg-card p-5 shadow-sm transition-colors hover:bg-accent/50"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <p className="flex items-center gap-1.5 font-semibold group-hover:text-primary">
                      {label}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {text}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
