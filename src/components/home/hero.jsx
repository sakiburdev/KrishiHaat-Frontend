"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Img } from "@/components/shared/img";
import { HERO_IMAGES, POPULAR_SEARCHES } from "@/lib/crop-images";
import { formatBDT, harvestCountdown } from "@/lib/format";

function HarvestPriceCard({ batch, loading }) {
  if (loading) {
    return (
      <div className="space-y-2.5" aria-hidden="true">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-4 w-40" />
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="space-y-1.5">
        <p className="eyebrow">Harvest price</p>
        <p className="text-sm font-semibold">Fair prices, set by farmers</p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Browse today&apos;s harvests to see the price per kg and harvest date
          for every batch.
        </p>
        <Link
          href="/batches"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          See latest prices <ArrowRight className="size-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">Harvest price</p>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          Pre-order open
        </span>
      </div>
      <p className="truncate text-sm font-semibold">{batch.cropName}</p>
      <p className="font-display text-3xl font-bold leading-none">
        {formatBDT(batch.pricePerKg)}
        <span className="text-sm font-normal text-muted-foreground"> /kg</span>
      </p>
      <p className="text-xs text-muted-foreground">
        {batch.district} · {harvestCountdown(batch.harvestDate)}
      </p>
    </div>
  );
}

export function Hero({ featuredBatch, loading }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const onSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    router.push(
      value ? `/batches?search=${encodeURIComponent(value)}` : "/batches",
    );
  };

  return (
    <section className="relative overflow-hidden border-b bg-gradient-to-b from-accent/60 via-background to-background">
      <div className="container-page grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-20">
        <div className="space-y-7">
          <div className="space-y-4">
            <p className="eyebrow">Farm to home · Bangladesh</p>
            <h1 className="heading-xl">
              Pre-order this season&apos;s harvest, straight from the farmer.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Reserve mangoes, lychee, honey, hilsa and more before they are
              picked. Pay securely online and receive fresh harvests straight
              from verified farmer groups.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/batches" className={buttonVariants({ size: "lg" })}>
              Browse Harvests <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/register"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              Sell Your Harvest
            </Link>
          </div>

          <div className="max-w-xl space-y-3">
            <form
              onSubmit={onSearch}
              role="search"
              className="flex gap-2 rounded-2xl border bg-card p-2 shadow-sm"
            >
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search mango, lychee, honey, hilsa..."
                  aria-label="Search harvest batches"
                  className="h-11 border-transparent bg-transparent pl-10 shadow-none focus-visible:ring-0 md:text-base"
                />
              </div>
              <Button type="submit" size="lg" className="h-11 px-4 sm:px-5">
                Search
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Popular
              </span>
              {POPULAR_SEARCHES.map((term) => (
                <Link
                  key={term}
                  href={`/batches?search=${encodeURIComponent(term)}`}
                  className="rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl pb-16 sm:pb-12 lg:max-w-none">
          <div className="grid grid-cols-2 gap-4 sm:gap-5">
            <figure className="animate-float overflow-hidden rounded-3xl border bg-card p-2 shadow-lg shadow-black/5">
              <Img
                src={HERO_IMAGES.mango}
                alt="Ripe Himsagar mangoes freshly picked"
                className="aspect-[4/5] w-full rounded-2xl"
                loading="eager"
              />
              <figcaption className="px-2 pb-1 pt-2.5 text-xs font-semibold text-muted-foreground">
                Mango · Rajshahi
              </figcaption>
            </figure>

            <div className="space-y-4 sm:space-y-5">
              <figure className="animate-float-delayed overflow-hidden rounded-3xl border bg-card p-2 shadow-lg shadow-black/5">
                <Img
                  src={HERO_IMAGES.honey}
                  alt="A jar of golden honey with a wooden dipper"
                  className="aspect-[4/3] w-full rounded-2xl"
                />
                <figcaption className="px-2 pb-1 pt-2.5 text-xs font-semibold text-muted-foreground">
                  Honey · Sundarbans
                </figcaption>
              </figure>
              <figure className="animate-float overflow-hidden rounded-3xl border bg-card p-2 shadow-lg shadow-black/5 [animation-delay:0.8s]">
                <Img
                  src={HERO_IMAGES.hilsa}
                  alt="Fresh hilsa fish"
                  className="aspect-[4/3] w-full rounded-2xl"
                />
                <figcaption className="px-2 pb-1 pt-2.5 text-xs font-semibold text-muted-foreground">
                  Hilsa · Padma
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="animate-float-delayed absolute bottom-0 left-1/2 w-[calc(100%-1.5rem)] max-w-xs -translate-x-1/2 rounded-2xl border bg-card p-4 shadow-xl shadow-black/10 sm:left-0 sm:translate-x-0">
            <HarvestPriceCard batch={featuredBatch} loading={loading} />
          </div>
        </div>
      </div>
    </section>
  );
}
