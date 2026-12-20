import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { GuestOnly } from "@/components/layout/route-guard";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

const POINTS = [
  "See the harvest date before you order",
  "Pay securely, only after you choose your kilograms",
  "Fresh produce straight from verified farmer groups",
];

const SEASON = [
  "Himsagar · May–Jul",
  "Lychee · Jun",
  "Hilsa · Jul–Oct",
  "Honey · Mar–May",
  "Chinigura · Nov–Jan",
];

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-secondary p-12 text-secondary-foreground lg:flex">
        <Logo onDark />

        <div className="space-y-8">
          <h2 className="heading-lg max-w-md">
            Know your harvest before it is picked.
          </h2>
          <ul className="space-y-3">
            {POINTS.map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 text-secondary-foreground/90"
              >
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-2">
          {SEASON.map((item) => (
            <span
              key={item}
              className="rounded-full border border-secondary-foreground/25 px-3 py-1 text-xs"
            >
              {item}
            </span>
          ))}
        </div>

        <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/20 blur-3xl" />
      </aside>

      <div className="flex flex-col">
        <div className="flex items-center justify-between p-4 sm:p-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back to home
          </Link>
          <ThemeToggle />
        </div>
        <div className="grid flex-1 place-items-center px-4 pb-12 sm:px-6">
          <div className="w-full max-w-md">
            <GuestOnly>{children}</GuestOnly>
          </div>
        </div>
      </div>
    </div>
  );
}
