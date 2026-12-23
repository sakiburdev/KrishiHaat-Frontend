"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CircleCheck,
  CircleX,
  LoaderCircle,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { formatBDT, formatKg } from "@/lib/format";
import { cn } from "@/lib/utils";

const TONES = {
  good: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  warn: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  bad: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

export function PaymentResult() {
  const params = useSearchParams();
  const orderId = params.get("orderId");
  const [fetchResult, setFetchResult] = useState({
    orderId: null,
    order: null,
  });

  useEffect(() => {
    if (!orderId) return;
    let active = true;
    api.get(`/api/orders/${orderId}`).then((result) => {
      if (!active) return;
      setFetchResult({
        orderId,
        order: result.ok ? result.data.order : null,
      });
    });
    return () => {
      active = false;
    };
  }, [orderId]);

  const loaded = Boolean(orderId) && fetchResult.orderId === orderId;
  const loading = Boolean(orderId) && !loaded;
  const order = loaded ? fetchResult.order : null;

  let state;
  if (loading) state = "loading";
  else if (!orderId) state = "missing";
  else if (!order) state = "unavailable";
  else if (order.paymentStatus === "refund_pending") state = "refund";
  else if (order.paymentStatus === "paid") state = "paid";
  else if (order.status === "failed") state = "failed";
  else if (order.status === "cancelled") state = "cancelled";
  else state = "pending";

  const toastedRef = useRef(false);

  useEffect(() => {
    if (toastedRef.current) return;
    if (state === "loading" || state === "pending") return;
    if (state === "missing" || state === "unavailable") return;
    toastedRef.current = true;

    if (state === "paid") {
      toast.success("Payment received", {
        description: "Your pre-order is confirmed.",
      });
    } else if (state === "refund") {
      toast.warning("Sold out — refund pending", {
        description:
          "Your payment arrived, but the batch sold out first. Your order is cancelled and your refund is pending.",
      });
    } else if (state === "cancelled") {
      toast.info("Payment cancelled", {
        description: "You cancelled the payment. Nothing was charged.",
      });
    } else if (state === "failed") {
      toast.error("Payment failed", {
        description: "The payment did not go through. Nothing was charged.",
      });
    }
  }, [state]);

  const batchHref = order?.batchId ? `/batches/${order.batchId}` : "/batches";

  let view;
  if (state === "loading") {
    view = {
      Icon: LoaderCircle,
      tone: "warn",
      spin: true,
      title: "Checking payment status",
      text: "Please wait while we verify this order with the server.",
    };
  } else if (state === "paid") {
    view = {
      Icon: CircleCheck,
      tone: "good",
      title: "Payment received",
      text: "Your pre-order is confirmed. The farmer will deliver after the harvest.",
    };
  } else if (state === "refund") {
    view = {
      Icon: TriangleAlert,
      tone: "warn",
      title: "Sold out, refund pending",
      text: "Your payment arrived, but the last kilograms were taken by another buyer a moment earlier. Your order is cancelled and your money will be refunded.",
    };
  } else if (state === "cancelled") {
    view = {
      Icon: CircleX,
      tone: "warn",
      title: "Payment cancelled",
      text: "You cancelled the payment. Nothing was charged.",
    };
  } else if (state === "failed") {
    view = {
      Icon: CircleX,
      tone: "bad",
      title: "Payment failed",
      text: "The payment did not go through. Nothing was charged.",
    };
  } else if (state === "pending") {
    view = {
      Icon: TriangleAlert,
      tone: "warn",
      title: "Payment pending",
      text: "We have not received a confirmed payment for this order yet. If you completed checkout, Stripe will update it shortly.",
    };
  } else if (state === "missing") {
    view = {
      Icon: TriangleAlert,
      tone: "warn",
      title: "Payment status unavailable",
      text: "This page does not include an order reference. Open My Orders to check your latest payment status.",
    };
  } else {
    view = {
      Icon: TriangleAlert,
      tone: "warn",
      title: "Payment status unavailable",
      text: "We could not load this order's payment status. Please open My Orders to check it.",
    };
  }

  const { Icon } = view;
  const verifiedSuccess = state === "paid" || state === "refund";

  return (
    <section className="container-page grid min-h-[65dvh] place-items-center py-14">
      <div className="w-full max-w-lg space-y-6 rounded-2xl border bg-card p-8 text-center shadow-sm">
        <span
          className={cn(
            "mx-auto grid size-16 place-items-center rounded-full",
            TONES[view.tone],
          )}
        >
          <Icon className={cn("size-8", view.spin && "animate-spin")} />
        </span>
        <div className="space-y-2">
          <h1 className="heading-lg">{view.title}</h1>
          <p className="text-muted-foreground">{view.text}</p>
        </div>

        {loading && <Skeleton className="h-32 w-full rounded-xl" />}

        {order && (
          <dl className="space-y-2 rounded-xl bg-muted p-4 text-left text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Batch</dt>
              <dd className="text-right font-medium">{order.batchTitle}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Quantity</dt>
              <dd className="font-medium">{formatKg(order.quantityKg)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="font-medium">{formatBDT(order.totalAmount)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Transaction ID</dt>
              <dd className="break-all text-right font-mono text-xs font-medium">
                {order.tranId}
              </dd>
            </div>
          </dl>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          {verifiedSuccess ? (
            <>
              <Link
                href="/dashboard/user/orders"
                className={buttonVariants({ size: "lg" })}
              >
                My Orders
              </Link>
              <Link
                href="/batches"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                Browse more
              </Link>
            </>
          ) : (
            <>
              <Link
                href={batchHref}
                className={buttonVariants({ size: "lg" })}
              >
                Back to the batch
              </Link>
              <Link
                href="/dashboard/user/orders"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                My Orders
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
