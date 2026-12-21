"use client";
import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Sprout } from "lucide-react";
import { Img } from "@/components/shared/img";
import { HARVEST_MONTHS, cropImage } from "@/lib/crop-images";
import { cn } from "@/lib/utils";

export function HarvestCalendar() {
  const [selected, setSelected] = useState(HARVEST_MONTHS[0].month);
  const active =
    HARVEST_MONTHS.find((entry) => entry.month === selected) ??
    HARVEST_MONTHS[0];

  return (
    <section id="harvest-calendar" className="section-y scroll-mt-20">
      <div className="container-page space-y-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="eyebrow">Harvest calendar</p>
            <h2 className="heading-lg">What is in season, month by month</h2>
            <p className="text-muted-foreground">
              Pick a month to see which crops are harvested in Bangladesh, then
              jump straight to matching batches.
            </p>
          </div>
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="size-4 text-primary" /> Showing{" "}
            {active.label}
          </p>
        </div>

        <div
          className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6"
          role="group"
          aria-label="Choose a month"
        >
          {HARVEST_MONTHS.map((entry) => {
            const isActive = entry.month === active.month;
            return (
              <button
                key={entry.month}
                type="button"
                onClick={() => setSelected(entry.month)}
                aria-pressed={isActive}
                className={cn(
                  "rounded-xl border px-2 py-2.5 text-xs font-medium transition-colors sm:text-sm",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {entry.label}
              </button>
            );
          })}
        </div>

        <div className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <h3 className="font-display text-2xl font-bold">{active.label}</h3>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              <Sprout className="size-3.5" />
              {active.crops.length}{" "}
              {active.crops.length === 1 ? "crop" : "crops"} in season
            </span>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {active.crops.map((cropName) => (
              <li key={cropName}>
                <Link
                  href={`/batches?search=${encodeURIComponent(cropName)}`}
                  className="group flex items-center gap-4 rounded-2xl border bg-background p-3 transition-colors hover:bg-accent/60"
                >
                  <Img
                    src={cropImage(cropName)}
                    alt={cropName}
                    className="size-20 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{cropName}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Harvested in {active.label}
                    </p>
                    <span className="mt-2 inline-block text-xs font-semibold text-primary group-hover:underline">
                      See batches
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
