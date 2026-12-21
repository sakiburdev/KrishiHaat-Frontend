import Link from "next/link";
import { BadgeCheck, HandCoins, Leaf, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Img } from "@/components/shared/img";
import { cropImage } from "@/lib/crop-images";

const POINTS = [
  { icon: HandCoins, text: "Set your own price per kilogram" },
  { icon: BadgeCheck, text: "Verified farmer groups only" },
  { icon: Leaf, text: "Less waste because you pick after pre-orders" },
  { icon: ShieldCheck, text: "Secure payment before harvest day" },
];

export function FarmerCta() {
  return (
    <section className="section-y pt-0">
      <div className="container-page">
        <div className="grid overflow-hidden rounded-3xl bg-secondary text-secondary-foreground shadow-xl lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-7 p-8 sm:p-10 lg:p-12">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                For farmers &amp; grower groups
              </p>
              <h2 className="heading-lg">
                Sell your harvest before it leaves the field.
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-secondary-foreground/80 sm:text-base">
                List your seasonal harvest, set your price per kilogram and let
                buyers pre-order directly from you. No middlemen, and payment
                arrives before harvest day.
              </p>
            </div>

            <ul className="grid gap-3 text-sm sm:grid-cols-2">
              {POINTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2.5">
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3">
              <Link href="/register" className={buttonVariants({ size: "lg" })}>
                Register as a seller
              </Link>
              <Link
                href="/about"
                className={buttonVariants({
                  size: "lg",
                  variant: "outline",
                  className:
                    "border-secondary-foreground/30 bg-transparent text-secondary-foreground hover:bg-secondary-foreground/10 hover:text-secondary-foreground dark:border-secondary-foreground/30 dark:bg-transparent dark:hover:bg-secondary-foreground/10",
                })}
              >
                Learn about KrishiHaat
              </Link>
            </div>
          </div>

          <div className="relative min-h-64 lg:min-h-full">
            <Img
              src={cropImage("Himsagar Mango")}
              alt="Fresh mangoes from a Bangladeshi orchard"
              className="absolute inset-0 size-full"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-secondary/70 via-secondary/10 to-transparent lg:bg-gradient-to-r lg:from-secondary lg:via-secondary/20 lg:to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
