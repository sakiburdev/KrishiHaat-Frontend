"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sprout } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { BatchCard } from "@/components/batch/batch-card";
import { BatchGridSkeleton } from "@/components/batch/batch-card-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { HarvestCalendar } from "@/components/home/harvest-calendar";
import { FarmerCta } from "@/components/home/farmer-cta";
import { api } from "@/lib/api";

export function HomeView() {
  const [state, setState] = useState({
    status: "loading",
    batches: [],
    message: "",
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    api
      .get("/api/batches", {
        auth: false,
        query: { limit: 6, inStock: "true", sort: "latest" },
      })
      .then((result) => {
        if (!active) return;
        setState(
          result.ok
            ? {
                status: "ready",
                batches: result.data.batches,
                message: "",
              }
            : {
                status: "error",
                batches: [],
                message: result.message,
              },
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

  const featuredBatch = state.batches[0] ?? null;

  return (
    <>
      <Hero
        featuredBatch={featuredBatch}
        loading={state.status === "loading"}
      />

      <section className="section-y">
        <div className="container-page space-y-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="eyebrow">Fresh listings</p>
              <h2 className="heading-lg">Latest harvests open for pre-order</h2>
              <p className="text-muted-foreground">
                Six of the newest batches from verified farmer groups across
                Bangladesh.
              </p>
            </div>
            <Link
              href="/batches"
              className={buttonVariants({ variant: "outline" })}
            >
              View all batches <ArrowRight className="size-4" />
            </Link>
          </div>

          {state.status === "loading" && <BatchGridSkeleton count={6} />}

          {state.status === "error" && (
            <EmptyState
              icon={Sprout}
              title="We could not load the latest harvests"
              text={state.message}
              action={<Button onClick={retry}>Try again</Button>}
            />
          )}

          {state.status === "ready" && state.batches.length === 0 && (
            <EmptyState
              icon={Sprout}
              title="No harvests are open right now"
              text="New batches are added throughout the season. Check back soon or browse all batches."
              action={
                <Link href="/batches" className={buttonVariants()}>
                  Browse batches
                </Link>
              }
            />
          )}

          {state.status === "ready" && state.batches.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {state.batches.map((batch, index) => (
                <BatchCard key={batch._id} batch={batch} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      <HowItWorks />
      <HarvestCalendar />
      <FarmerCta />
    </>
  );
}
