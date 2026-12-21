"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  Download,
  FileText,
  LoaderCircle,
  ShoppingBasket,
  Star,
  TriangleAlert,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { Img } from "@/components/shared/img";
import { StatusBadge } from "@/components/shared/status-badge";
import { Stars } from "@/components/batch/stars";
import { api } from "@/lib/api";
import { formatBDT, formatDate, formatKg } from "@/lib/format";
import { downloadInvoice } from "@/lib/invoice";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

const RATING_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
};

const canReviewOrder = (order) => order.status === "delivered" && !order.rating;
const hasInvoice = (order) => order.paymentStatus === "paid";

function OrderSkeleton() {
  return (
    <div
      className="space-y-4"
      aria-busy="true"
      aria-label="Loading your orders"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 rounded-2xl border bg-card p-4"
        >
          <Skeleton className="size-16 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2.5">
            <Skeleton className="h-4 w-2/3 max-w-xs" />
            <Skeleton className="h-3 w-1/2 max-w-52" />
            <Skeleton className="h-3 w-1/3 max-w-36" />
          </div>
          <Skeleton className="hidden h-8 w-24 sm:block" />
        </div>
      ))}
    </div>
  );
}

function ReviewDialog({ order, onClose, onReviewed }) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [review, setReview] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const active = hovered || rating;

  const submit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    if (rating < 1) {
      setError("Please choose a star rating first.");
      return;
    }
    if (review.trim().length > 500) {
      setError("Review can be at most 500 characters.");
      return;
    }

    setSubmitting(true);
    setError("");
    const result = await api.post(`/api/orders/${order._id}/review`, {
      rating,
      review: review.trim(),
    });

    if (!result.ok) {
      const message =
        result.errors?.rating ||
        result.errors?.review ||
        result.message ||
        "Could not submit your review. Please try again.";
      setError(message);
      toast.error(message);
      setSubmitting(false);
      return;
    }

    toast.success("Thank you for your review!");
    onReviewed(result.data.order);
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submitting) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rate your harvest</DialogTitle>
          <DialogDescription>
            How was {order.batchTitle} from {order.farmName}? Your rating helps
            other buyers and farmers.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-medium" id="review-rating-label">
              Your rating
            </p>
            <div
              className="flex items-center gap-1"
              role="group"
              aria-labelledby="review-rating-label"
              onMouseLeave={() => setHovered(0)}
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setRating(value);
                    setError("");
                  }}
                  onMouseEnter={() => setHovered(value)}
                  aria-label={`${value} star${value === 1 ? "" : "s"}`}
                  aria-pressed={rating === value}
                  className="rounded-md p-1 outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Star
                    className={cn(
                      "size-8 transition-colors",
                      value <= active
                        ? "fill-primary text-primary"
                        : "text-muted-foreground/40",
                    )}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-medium text-muted-foreground">
                {active ? RATING_LABELS[active] : "Select a rating"}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="review-text" className="text-sm font-medium">
              Review <span className="text-muted-foreground">(optional)</span>
            </label>
            <Textarea
              id="review-text"
              value={review}
              onChange={(event) => setReview(event.target.value)}
              placeholder="Tell others about the freshness, packaging and delivery..."
              maxLength={500}
              rows={4}
              aria-invalid={Boolean(error)}
            />
            <p className="text-right text-xs text-muted-foreground">
              {review.length}/500
            </p>
          </div>

          {error && (
            <p className="text-sm font-medium text-destructive" role="alert">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="gap-2">
              {submitting && <LoaderCircle className="size-4 animate-spin" />}
              Submit review
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function OrdersView() {
  const [status, setStatus] = useState("");
  const [state, setState] = useState({
    status: "loading",
    orders: [],
    message: "",
  });
  const [attempt, setAttempt] = useState(0);
  const [reviewOrder, setReviewOrder] = useState(null);
  const [invoicingId, setInvoicingId] = useState(null);

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((previous) => ({ ...previous, status: "loading" }));

    api
      .get("/api/orders/my", { query: status ? { status } : undefined })
      .then((result) => {
        if (!active) return;
        setState(
          result.ok
            ? { status: "ready", orders: result.data.orders, message: "" }
            : { status: "error", orders: [], message: result.message },
        );
      });

    return () => {
      active = false;
    };
  }, [status, attempt]);

  const retry = () => setAttempt((value) => value + 1);

  const handleInvoice = async (order) => {
    if (invoicingId) return;
    setInvoicingId(order._id);
    try {
      await downloadInvoice(order);
      toast.success(`Invoice ${order.tranId} downloaded.`);
    } catch (error) {
      console.error("Invoice generation failed:", error);
      toast.error("Could not generate the invoice. Please try again.");
    } finally {
      setInvoicingId(null);
    }
  };

  const handleReviewed = (updated) => {
    setState((previous) => ({
      ...previous,
      orders: previous.orders.map((order) =>
        order._id === updated._id ? updated : order,
      ),
    }));
    setReviewOrder(null);
  };

  const activeFilter = FILTERS.find((filter) => filter.value === status);
  const orders = state.orders;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="eyebrow">My orders</p>
          <h1 className="heading-lg">Your pre-orders</h1>
          <p className="max-w-2xl text-muted-foreground">
            Track every harvest you have reserved, download invoices for paid
            orders and share your feedback after delivery.
          </p>
        </div>
        <Link
          href="/batches"
          className={buttonVariants({
            size: "lg",
            variant: "outline",
            className: "gap-2",
          })}
        >
          Browse harvests <ArrowRight className="size-4" />
        </Link>
      </div>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filter orders by status"
      >
        {FILTERS.map((filter) => {
          const active = filter.value === status;
          return (
            <button
              key={filter.value || "all"}
              type="button"
              onClick={() => setStatus(filter.value)}
              aria-pressed={active}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {state.status === "loading" && <OrderSkeleton />}

      {state.status === "error" && (
        <EmptyState
          icon={TriangleAlert}
          title="We could not load your orders"
          text={state.message}
          action={<Button onClick={retry}>Try again</Button>}
        />
      )}

      {state.status === "ready" && orders.length === 0 && (
        <EmptyState
          icon={ShoppingBasket}
          title={
            status
              ? `No ${activeFilter?.label.toLowerCase()} orders`
              : "No orders yet"
          }
          text={
            status
              ? "Try another status filter to see the rest of your orders."
              : "When you pre-order a harvest, it will appear here with its status and invoice."
          }
          action={
            status ? (
              <Button variant="outline" onClick={() => setStatus("")}>
                Show all orders
              </Button>
            ) : (
              <Link href="/batches" className={buttonVariants()}>
                Browse harvests
              </Link>
            )
          }
        />
      )}

      {state.status === "ready" && orders.length > 0 && (
        <>
          <p className="text-sm text-muted-foreground">
            Showing {orders.length} {orders.length === 1 ? "order" : "orders"}
            {status ? ` with status ${activeFilter?.label.toLowerCase()}` : ""}.
          </p>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border bg-card shadow-sm xl:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="pl-5">Harvest</TableHead>
                  <TableHead>Ordered</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="pl-4">Status</TableHead>
                  <TableHead className="pl-4">Rating</TableHead>
                  <TableHead className="pr-5 text-right">Invoice</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  const canReview = canReviewOrder(order);
                  const invoice = hasInvoice(order);
                  return (
                    <TableRow key={order._id} className="align-top">
                      <TableCell className="py-4 pl-5">
                        <div className="flex items-center gap-3">
                          <Img
                            src={order.image}
                            alt={order.cropName || order.batchTitle}
                            className="size-12 shrink-0 rounded-lg border"
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/batches/${order.batchId}`}
                              className="line-clamp-2 font-semibold hover:text-primary hover:underline"
                            >
                              {order.batchTitle}
                            </Link>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {order.cropName} · {order.farmName}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-sm">
                        <p className="whitespace-nowrap">
                          {formatDate(order.createdAt)}
                        </p>
                        <p className="mt-0.5 whitespace-nowrap text-xs text-muted-foreground">
                          {order.tranId}
                        </p>
                      </TableCell>
                      <TableCell className="py-4 text-right text-sm">
                        <p className="whitespace-nowrap font-medium">
                          {formatKg(order.quantityKg)}
                        </p>
                        <p className="mt-0.5 whitespace-nowrap text-xs text-muted-foreground">
                          {formatBDT(order.pricePerKg)}/kg
                        </p>
                      </TableCell>
                      <TableCell className="py-4 text-right text-sm font-semibold whitespace-nowrap">
                        {formatBDT(order.totalAmount)}
                      </TableCell>
                      <TableCell className="py-4 pl-4">
                        <div className="flex flex-col items-start gap-1.5">
                          <StatusBadge status={order.status} />
                          <StatusBadge status={order.paymentStatus} />
                        </div>
                      </TableCell>
                      <TableCell className="py-4 pl-4">
                        {order.rating ? (
                          <div className="space-y-1">
                            <Stars value={order.rating} />
                            {order.review && (
                              <p className="line-clamp-2 max-w-40 text-xs text-muted-foreground">
                                {order.review}
                              </p>
                            )}
                          </div>
                        ) : canReview ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5 whitespace-nowrap"
                            onClick={() => setReviewOrder(order)}
                          >
                            <Star className="size-3.5" /> Review
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="py-4 pr-5 text-right">
                        {invoice ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => handleInvoice(order)}
                            disabled={invoicingId === order._id}
                            aria-label={`Download invoice for ${order.tranId}`}
                          >
                            {invoicingId === order._id ? (
                              <LoaderCircle className="size-3.5 animate-spin" />
                            ) : (
                              <FileText className="size-3.5" />
                            )}
                            Invoice
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile / tablet cards */}
          <div className="grid gap-4 xl:hidden">
            {orders.map((order) => {
              const canReview = canReviewOrder(order);
              const invoice = hasInvoice(order);
              return (
                <article
                  key={order._id}
                  className="rounded-2xl border bg-card p-4 shadow-sm"
                >
                  <div className="flex gap-3">
                    <Img
                      src={order.image}
                      alt={order.cropName || order.batchTitle}
                      className="size-20 shrink-0 rounded-xl border"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/batches/${order.batchId}`}
                          className="font-semibold leading-snug hover:text-primary hover:underline"
                        >
                          {order.batchTitle}
                        </Link>
                        <StatusBadge status={order.status} />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {order.cropName} · {order.farmName}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Ordered {formatDate(order.createdAt)}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        Tran ID: {order.tranId}
                      </p>
                    </div>
                  </div>

                  <dl className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-muted/50 p-3 text-sm">
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        Quantity
                      </dt>
                      <dd className="mt-0.5 font-semibold">
                        {formatKg(order.quantityKg)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Total</dt>
                      <dd className="mt-0.5 font-semibold">
                        {formatBDT(order.totalAmount)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Payment</dt>
                      <dd className="mt-1">
                        <StatusBadge status={order.paymentStatus} />
                      </dd>
                    </div>
                  </dl>

                  {order.rating ? (
                    <div className="mt-4 space-y-1.5 rounded-xl border bg-background p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-muted-foreground">
                          Your rating
                        </span>
                        <Stars value={order.rating} />
                      </div>
                      {order.review && (
                        <p className="text-sm text-muted-foreground">
                          {order.review}
                        </p>
                      )}
                    </div>
                  ) : null}

                  {(canReview || invoice) && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {canReview && (
                        <Button
                          size="lg"
                          className="flex-1 gap-2"
                          onClick={() => setReviewOrder(order)}
                        >
                          <Star className="size-4" /> Write a review
                        </Button>
                      )}
                      {invoice && (
                        <Button
                          variant="outline"
                          size="lg"
                          className="flex-1 gap-2"
                          onClick={() => handleInvoice(order)}
                          disabled={invoicingId === order._id}
                        >
                          {invoicingId === order._id ? (
                            <LoaderCircle className="size-4 animate-spin" />
                          ) : (
                            <Download className="size-4" />
                          )}
                          Invoice
                        </Button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}

      {reviewOrder && (
        <ReviewDialog
          key={reviewOrder._id}
          order={reviewOrder}
          onClose={() => setReviewOrder(null)}
          onReviewed={handleReviewed}
        />
      )}
    </div>
  );
}
