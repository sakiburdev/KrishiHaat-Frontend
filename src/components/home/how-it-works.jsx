import { Package, Search, ShieldCheck, Truck } from "lucide-react";

const STEPS = [
  {
    icon: Search,
    title: "Find the harvest",
    text: "Browse seasonal batches from verified farmer groups and see the harvest date and price per kg before you order.",
  },
  {
    icon: Package,
    title: "Pre-order your kilograms",
    text: "Choose your quantity, confirm your delivery address and reserve your share of the harvest in advance.",
  },
  {
    icon: ShieldCheck,
    title: "Pay securely online",
    text: "Check out with Stripe. You see the full total in BDT before you pay, with no hidden charges.",
  },
  {
    icon: Truck,
    title: "Fresh delivery after harvest",
    text: "Farmers pick and pack on harvest day, and your order travels straight from the farm to your door.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="section-y scroll-mt-20 border-y bg-card/60"
    >
      <div className="container-page space-y-12">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <p className="eyebrow">How KrishiHaat works</p>
          <h2 className="heading-lg">
            From the field to your family in four simple steps
          </h2>
          <p className="text-muted-foreground">
            Pre-ordering means farmers know exactly what to pick, and you know
            exactly what you are getting.
          </p>
        </div>

        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <li
              key={title}
              className="relative flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary">
                  <Icon className="size-5" />
                </span>
                <span
                  className="font-display text-3xl font-bold text-muted-foreground/30"
                  aria-hidden="true"
                >
                  0{index + 1}
                </span>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
