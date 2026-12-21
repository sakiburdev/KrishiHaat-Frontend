"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { CalendarDays, MapPin, Star, Tractor } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Img } from "@/components/shared/img";
import { DateStamp } from "@/components/batch/date-stamp";
import { KgRibbon } from "@/components/batch/kg-ribbon";
import {
  formatBDT,
  formatDate,
  formatKg,
  harvestCountdown,
} from "@/lib/format";

export function BatchCard({ batch, index = 0 }) {
  const soldOut = batch.availableKg <= 0;
  const fewLeft = !soldOut && batch.availableKg / batch.totalKg <= 0.15;
  const href = `/batches/${batch._id}`;
  const rating = batch.farmRating;

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.45,
          delay: Math.min(index, 5) * 0.06,
          ease: "easeOut",
        },
      }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      viewport={{ once: true, margin: "-40px" }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-lg"
    >
      <Link
        href={href}
        className="relative block aspect-[4/3] overflow-hidden"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Img
          src={batch.image}
          alt=""
          className="size-full transition-transform duration-500 group-hover:scale-105"
        />
        <DateStamp date={batch.harvestDate} className="absolute left-3 top-3" />
        {soldOut && (
          <span className="absolute right-3 top-3 rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">
            Sold Out
          </span>
        )}
        {fewLeft && (
          <span className="absolute right-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
            Few left
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow truncate">
              {batch.cropName} · {batch.category}
            </p>
            {rating?.count > 0 && (
              <span className="flex shrink-0 items-center gap-1 text-xs font-medium">
                <Star className="size-3.5 fill-primary text-primary" />
                {rating.average}
                <span className="text-muted-foreground">({rating.count})</span>
              </span>
            )}
          </div>
          <h3 className="line-clamp-2 min-h-[3rem] text-lg font-semibold leading-snug">
            <Link href={href} className="hover:underline">
              {batch.title}
            </Link>
          </h3>
        </div>

        <ul className="space-y-1.5 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-primary" />
            <span className="truncate">{batch.district}</span>
          </li>
          <li className="flex items-center gap-2">
            <Tractor className="size-4 shrink-0 text-primary" />
            <span className="truncate">{batch.farmName}</span>
          </li>
          <li className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0 text-primary" />
            <span className="truncate">
              {formatDate(batch.harvestDate)} ·{" "}
              {harvestCountdown(batch.harvestDate)}
            </span>
          </li>
        </ul>

        <KgRibbon available={batch.availableKg} total={batch.totalKg} />

        <div className="mt-auto space-y-4">
          <div className="flex items-end justify-between gap-2">
            <p className="font-display text-2xl font-bold leading-none">
              {formatBDT(batch.pricePerKg)}
              <span className="text-sm font-normal text-muted-foreground">
                {" "}
                /kg
              </span>
            </p>
            <p className="text-xs text-muted-foreground">
              Min {formatKg(batch.minOrderKg)}
            </p>
          </div>

          {soldOut ? (
            <Button className="w-full" variant="secondary" disabled>
              Sold Out
            </Button>
          ) : (
            <Link
              href={href}
              className={buttonVariants({ className: "w-full" })}
            >
              View Details
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
