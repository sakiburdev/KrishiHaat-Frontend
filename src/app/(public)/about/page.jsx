import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  HandCoins,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sprout,
  Users,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Img } from "@/components/shared/img";
import { HERO_IMAGES, cropImage } from "@/lib/crop-images";

export const metadata = {
  title: "About",
  description:
    "KrishiHaat helps verified farmer groups in Bangladesh sell seasonal harvests before they leave the field, and lets buyers pre-order fresh food straight from the source.",
};

const VALUES = [
  {
    icon: HandCoins,
    title: "Fair prices for farmers",
    text: "Growers set their own price per kilogram. Because buyers pre-order before harvest, farmers know what is sold before they pick.",
  },
  {
    icon: BadgeCheck,
    title: "Verified farmer groups",
    text: "Every operator is reviewed by our team before a single batch goes live, so buyers know who grew their food.",
  },
  {
    icon: Leaf,
    title: "Less waste, fresher food",
    text: "Pre-orders tell farmers exactly how much to harvest. That means less surplus thrown away and fresher produce for your family.",
  },
  {
    icon: ShieldCheck,
    title: "Secure, transparent payment",
    text: "Checkout runs through Stripe. You see the full total in BDT before paying, and every order has a traceable transaction ID.",
  },
];

const CROPS = [
  "Himsagar Mango",
  "Fazli Mango",
  "Dinajpur Lychee",
  "Country Guava",
  "Sundarbans Honey",
  "Hilsa",
  "Chinigura Rice",
  "Munshiganj Potato",
  "Winter Tomato",
  "Native Turmeric",
];

const FACTS = [
  { icon: Users, label: "Farm groups", value: "Verified" },
  { icon: Sprout, label: "Seasons covered", value: "All year" },
  { icon: HeartHandshake, label: "Orders", value: "Pre-ordered" },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-accent/60 via-background to-background">
        <div className="container-page grid items-center gap-10 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div className="space-y-6">
            <p className="eyebrow">About KrishiHaat</p>
            <h1 className="heading-xl">
              A shorter road from the field to your table.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              KrishiHaat is a pre-order marketplace for Bangladeshi harvests.
              We connect verified farmer groups directly with buyers, so
              growers can sell their season&apos;s harvest before it is picked
              and families can enjoy food at its freshest.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/batches" className={buttonVariants({ size: "lg" })}>
                Browse harvests <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/register"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                Join as a farmer
              </Link>
            </div>

            <dl className="grid max-w-md grid-cols-3 gap-4 border-t pt-6">
              {FACTS.map(({ icon: Icon, label, value }) => (
                <div key={label} className="space-y-1">
                  <Icon className="size-5 text-primary" />
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="font-display text-lg font-bold leading-tight">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="grid grid-cols-2 gap-4">
              <figure className="overflow-hidden rounded-3xl border bg-card p-2 shadow-lg shadow-black/5">
                <Img
                  src={HERO_IMAGES.mango}
                  alt="Ripe Himsagar mangoes freshly picked"
                  className="aspect-[4/5] w-full rounded-2xl"
                  loading="eager"
                />
              </figure>
              <div className="space-y-4 pt-8">
                <figure className="overflow-hidden rounded-3xl border bg-card p-2 shadow-lg shadow-black/5">
                  <Img
                    src={cropImage("Chinigura Rice")}
                    alt="Uncooked Chinigura aromatic rice"
                    className="aspect-[4/3] w-full rounded-2xl"
                  />
                </figure>
                <figure className="overflow-hidden rounded-3xl border bg-card p-2 shadow-lg shadow-black/5">
                  <Img
                    src={cropImage("Hilsa")}
                    alt="Fresh hilsa fish from Bangladesh"
                    className="aspect-[4/3] w-full rounded-2xl"
                  />
                </figure>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="space-y-3">
            <p className="eyebrow">Our story</p>
            <h2 className="heading-lg">Why we started</h2>
          </div>
          <div className="space-y-4 text-base leading-relaxed text-muted-foreground">
            <p>
              Bangladesh grows some of the finest fruit, rice, fish and spice in
              the world, yet farmers often struggle to find buyers at a fair
              price before harvest. At the same time, families in the cities
              rarely know where their food came from or how long ago it was
              picked.
            </p>
            <p>
              KrishiHaat closes that gap with a simple idea: sell the harvest
              before it leaves the field. Farmers list a batch with a harvest
              date, a price per kilogram and the quantity available. Buyers
              reserve their kilograms in advance, pay securely online, and
              receive their share after harvest day.
            </p>
            <p>
              It works for everyone. Farmers get a guaranteed buyer and less
              waste, and buyers get seasonal food at its freshest, straight
              from a grower they can trust.
            </p>
          </div>
        </div>
      </section>

      <section className="section-y border-y bg-card/60">
        <div className="container-page space-y-12">
          <div className="mx-auto max-w-2xl space-y-3 text-center">
            <p className="eyebrow">What we stand for</p>
            <h2 className="heading-lg">Values built into every batch</h2>
            <p className="text-muted-foreground">
              Every feature of KrishiHaat is designed to make pre-ordering
              honest, simple and dependable for both sides of the harvest.
            </p>
          </div>

          <ul className="grid gap-6 sm:grid-cols-2">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex gap-4 rounded-2xl border bg-card p-6 shadow-sm"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
                  <Icon className="size-5" />
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page space-y-10">
          <div className="max-w-2xl space-y-3">
            <p className="eyebrow">What you will find here</p>
            <h2 className="heading-lg">A harvest for every season</h2>
            <p className="text-muted-foreground">
              From the mango orchards of Rajshahi to the rivers of Barishal and
              the spice fields of the north, our farmer groups bring a wide
              range of Bangladesh&apos;s best produce to the marketplace
              throughout the year.
            </p>
          </div>

          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {CROPS.map((crop) => (
              <li key={crop}>
                <Link
                  href={`/batches?search=${encodeURIComponent(crop)}`}
                  className="group block overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md"
                >
                  <Img
                    src={cropImage(crop)}
                    alt={crop}
                    className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <p className="px-3 py-3 text-sm font-semibold">{crop}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y pt-0">
        <div className="container-page">
          <div className="flex flex-col items-start gap-6 rounded-3xl bg-secondary p-8 text-secondary-foreground shadow-xl sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Ready when you are
              </p>
              <h2 className="heading-lg">
                Reserve your share of the next harvest.
              </h2>
              <p className="text-sm leading-relaxed text-secondary-foreground/80 sm:text-base">
                Browse open batches from verified farmer groups, or create an
                account to sell your own harvest ahead of picking day.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/batches" className={buttonVariants({ size: "lg" })}>
                Browse batches <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/register"
                className={buttonVariants({
                  size: "lg",
                  variant: "outline",
                  className:
                    "border-secondary-foreground/30 bg-transparent text-secondary-foreground hover:bg-secondary-foreground/10 hover:text-secondary-foreground dark:border-secondary-foreground/30 dark:bg-transparent dark:hover:bg-secondary-foreground/10",
                })}
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
