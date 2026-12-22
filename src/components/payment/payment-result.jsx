"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CircleCheck, CircleX, TriangleAlert } from "lucide-react";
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

export function PaymentResult({ kind }) {
  const params = useSearchParams();
  const orderId = params.get("orderId");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderId));

  useEffect(() => {
    if (!orderId) return;
    let active = true;
    api.get(`/api/orders/${orderId}`).then((result) => {
      if (!active) return;
      setOrder(result.ok ? result.data.order : null);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [orderId]);

  const refund =
    kind === "success" &&
    (params.get("result") === "refund_pending" ||
      order?.paymentStatus === "refund_pending");
  const toastedRef = useRef(false);

  useEffect(() => {
    if (toastedRef.current) return;

    if (kind === "success") {
      if (loading) return;
      toastedRef.current = true;
      if (refund) {
        toast.warning("Sold out — refund pending", {
          description:
            "Your payment arrived, but the batch sold out first. Your order is cancelled and your refund is pending.",
        });
      } else {
        toast.success("Payment received", {
          description: "Your pre-order is confirmed.",
        });
      }
      return;
    }

    toastedRef.current = true;
    if (kind === "cancel") {
      toast.info("Payment cancelled", {
        description: "You cancelled the payment. Nothing was charged.",
      });
    } else {
      toast.error("Payment failed", {
        description: "The payment did not go through. Nothing was charged.",
      });
    }
  }, [kind, loading, refund]);

  const batchHref = order?.batchId ? `/batches/${order.batchId}` : "/batches";

  let view;
  if (refund) {
    view = {
      Icon: TriangleAlert,
      tone: "warn",
      title: "Sold out, refund pending",
      text: "Your payment arrived, but the last kilograms were taken by another buyer a moment earlier. Your order is cancelled and your money will be refunded.",
    };
  } else if (kind === "success") {
    view = {
      Icon: CircleCheck,
      tone: "good",
      title: "Payment received",
      text: "Your pre-order is confirmed. The farmer will deliver after the harvest.",
    };
  } else if (kind === "cancel") {
    view = {
      Icon: CircleX,
      tone: "warn",
      title: "Payment cancelled",
      text: "You cancelled the payment. Nothing was charged.",
    };
  } else {
    view = {
      Icon: CircleX,
      tone: "bad",
      title: "Payment failed",
      text: "The payment did not go through. Nothing was charged.",
    };
  }

  const { Icon } = view;

  return (
    <section className="container-page grid min-h-[65dvh] place-items-center py-14">
      <div className="w-full max-w-lg space-y-6 rounded-2xl border bg-card p-8 text-center shadow-sm">
        <span
          className={cn(
            "mx-auto grid size-16 place-items-center rounded-full",
            TONES[view.tone],
          )}
        >
          <Icon className="size-8" />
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
          {kind === "success" ? (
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
