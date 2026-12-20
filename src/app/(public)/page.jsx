import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <section className="section-y">
      <div className="container-page max-w-3xl space-y-6">
        <p className="eyebrow">Farm to home</p>
        <h1 className="heading-xl">
          Pre-order this season&apos;s harvest, straight from the farmer.
        </h1>
        <p className="text-lg text-muted-foreground">
          Temporary home page. The full design comes in a later step.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/batches">Browse Harvests</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/register">Sell Your Harvest</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
