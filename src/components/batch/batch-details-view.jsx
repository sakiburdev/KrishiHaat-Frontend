"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Package,
  Tractor,
  TriangleAlert,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Img } from "@/components/shared/img";
import { EmptyState } from "@/components/shared/empty-state";
import { NotFoundView } from "@/components/shared/not-found-view";
import { DateStamp } from "@/components/batch/date-stamp";
import { KgRibbon } from "@/components/batch/kg-ribbon";
import { OrderForm } from "@/components/batch/order-form";
import { Stars } from "@/components/batch/stars";
import { useAuth } from "@/components/providers/auth-provider";
import { api } from "@/lib/api";
import {
  daysUntil,
  formatBDT,
  formatDate,
  formatKg,
  harvestCountdown,
} from "@/lib/format";

function DetailsSkeleton() {
  return (
    <div className="container-page grid gap-10 py-10 lg:grid-cols-5">
      <div className="space-y-6 lg:col-span-3">
        <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-24 w-full" />
      </div>
      <Skeleton className="h-96 w-full rounded-2xl lg:col-span-2" />
    </div>
  );
}

function Fact({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border bg-card p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold">{children}</p>
      </div>
    </div>
  );
}

function ReviewList({ batchId }) {
  const [reviews, setReviews] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get(`/api/batches/${batchId}/reviews`, { auth: false })
      .then((result) => {
        if (active) setReviews(result.ok ? result.data.reviews : []);
      });
    return () => {
      active = false;
    };
  }, [batchId]);

  if (reviews === null) return <Skeleton className="h-24 w-full rounded-xl" />;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Buyer reviews</h2>
      {reviews.length === 0 ? (
        <p className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">
          No reviews yet. Reviews appear after buyers receive their orders.
        </p>
      ) : (
        <ul className="space-y-3">
          {reviews.slice(0, 5).map((review) => (
            <li
              key={review._id}
              className="space-y-1.5 rounded-xl border bg-card p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold">{review.buyerName}</p>
                <Stars value={review.rating} />
              </div>
              {review.review && (
                <p className="text-sm text-muted-foreground">{review.review}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function OrderPanel({ batch, onRefresh }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const autoOpenedRef = useRef(false);

  let blocker = null;
  if (batch.status !== "open")
    blocker = `This batch is ${batch.status}, so it no longer takes orders.`;
  else if (batch.availableKg <= 0)
    blocker = "Sold out. All kilograms are already pre-ordered.";
  else if (daysUntil(batch.harvestDate) < 0)
    blocker = "The harvest date has passed, so orders are closed.";

  const canOrder = Boolean(user) && user.role === "user" && !blocker;
  const orderRequested = searchParams.get("order") === "1";

  // After login we come back with ?order=1: open the order form once, then
  // remove the temporary query parameter so refreshing does not re-open it.
  useEffect(() => {
    if (loading || !orderRequested) return;

    if (canOrder && !autoOpenedRef.current) {
      autoOpenedRef.current = true;
      setOpen(true);
    }

    const next = new URLSearchParams(searchParams.toString());
    next.delete("order");
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [loading, orderRequested, canOrder, searchParams, pathname, router]);

  let action;
  if (loading) {
    action = <Skeleton className="h-11 w-full" />;
  } else if (blocker) {
    action = (
      <>
        <Button size="lg" className="w-full" disabled>
          Pre-order Now
        </Button>
        <p className="text-center text-sm text-destructive">{blocker}</p>
      </>
    );
  } else if (!user) {
    action = (
      <>
        <Button
          size="lg"
          className="w-full"
          onClick={() =>
            router.push(
              `/login?next=${encodeURIComponent(`${pathname}?order=1`)}`,
            )
          }
        >
          Pre-order Now
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          You will log in first, then come back to place your pre-order.
        </p>
      </>
    );
  } else if (user.role !== "user") {
    action = (
      <>
        <Button size="lg" className="w-full" disabled>
          Pre-order Now
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Only buyers can place orders.
        </p>
      </>
    );
  } else {
    action = (
      <Button size="lg" className="w-full" onClick={() => setOpen(true)}>
        Pre-order Now
      </Button>
    );
  }

  return (
    <aside className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm lg:sticky lg:top-24">
      <div>
        <p className="text-sm text-muted-foreground">Price</p>
        <p className="font-display text-4xl font-bold">
          {formatBDT(batch.pricePerKg)}
          <span className="text-base font-normal text-muted-foreground">
            {" "}
            /kg
          </span>
        </p>
      </div>

      <KgRibbon available={batch.availableKg} total={batch.totalKg} />

      <dl className="space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Available</dt>
          <dd className="text-right font-medium">
            {formatKg(batch.availableKg)} available of{" "}
            {formatKg(batch.totalKg)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Minimum order</dt>
          <dd className="font-medium">{formatKg(batch.minOrderKg)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Delivery charge</dt>
          <dd className="font-medium">
            {formatBDT(batch.deliveryCharge)} per order
          </dd>
        </div>
      </dl>

      <div className="space-y-3">{action}</div>

      {user?.role === "user" && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>Pre-order {batch.cropName}</DialogTitle>
              <DialogDescription>{batch.title}</DialogDescription>
            </DialogHeader>
            <OrderForm batch={batch} user={user} onRefresh={onRefresh} />
          </DialogContent>
        </Dialog>
      )}
    </aside>
  );
}

export function BatchDetailsView() {
  const { id } = useParams();
  const [state, setState] = useState({
    status: "loading",
    batch: null,
    message: "",
  });

  const load = useCallback(async () => {
    const result = await api.get(`/api/batches/${id}`, { auth: false });
    if (result.ok)
      setState({ status: "ready", batch: result.data.batch, message: "" });
    else
      setState({
        status: result.status === 404 ? "missing" : "error",
        batch: null,
        message: result.message,
      });
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  if (state.status === "loading") return <DetailsSkeleton />;
  if (state.status === "missing") return <NotFoundView />;
  if (state.status === "error") {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={TriangleAlert}
          title="We could not load this batch"
          text={state.message}
          action={<Button onClick={load}>Try again</Button>}
        />
      </div>
    );
  }

  const batch = state.batch;
  const rating = batch.farmRating;

  return (
    <div className="container-page space-y-8 py-10">
      <Link
        href="/batches"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All harvest batches
      </Link>

      <div className="grid items-start gap-10 lg:grid-cols-5">
        <div className="space-y-8 lg:col-span-3">
          <div className="relative overflow-hidden rounded-2xl border">
            <Img
              src={batch.image}
              alt={batch.title}
              className="aspect-[16/10] w-full"
            />
            <DateStamp
              date={batch.harvestDate}
              className="absolute left-4 top-4 w-14"
            />
          </div>

          <div className="space-y-3">
            <p className="eyebrow">
              {batch.cropName} · {batch.category}
            </p>
            <h1 className="heading-lg">{batch.title}</h1>
            <p className="leading-relaxed text-muted-foreground">
              {batch.description}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Fact icon={MapPin} label="Grown in">
              {batch.district}
            </Fact>
            <Fact icon={CalendarDays} label="Harvest date">
              {formatDate(batch.harvestDate)} ·{" "}
              {harvestCountdown(batch.harvestDate)}
            </Fact>
            <Fact icon={Package} label="Minimum order">
              {formatKg(batch.minOrderKg)}
            </Fact>
            <Fact icon={Truck} label="Delivery charge">
              {formatBDT(batch.deliveryCharge)} per order
            </Fact>
          </div>

          <section className="space-y-3 rounded-2xl border bg-card p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Tractor className="size-5 text-primary" /> About the farm
            </h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">Farm</dt>
                <dd className="font-medium">{batch.farmName}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Operator</dt>
                <dd className="font-medium">{batch.operatorName}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">District</dt>
                <dd className="font-medium">{batch.district}</dd>
              </div>
            </dl>
            {rating?.count > 0 && (
              <div className="flex items-center gap-2 pt-1 text-sm">
                <Stars value={rating.average} />
                <span className="font-medium">{rating.average}</span>
                <span className="text-muted-foreground">
                  from {rating.count} reviews
                </span>
              </div>
            )}
          </section>

          <ReviewList batchId={batch._id} />
        </div>

        <div className="lg:col-span-2">
          <OrderPanel batch={batch} onRefresh={load} />
        </div>
      </div>
    </div>
  );
}
