"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, TriangleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { api } from "@/lib/api";
import { formatBDT, formatDateTime } from "@/lib/format";

const cardLabel = (payment) =>
  payment.cardType ? payment.cardType.toUpperCase() : "Card";

const usdLabel = (payment) =>
  typeof payment.usdAmountCents === "number"
    ? `$${(payment.usdAmountCents / 100).toFixed(2)} USD`
    : "";

function PaymentsSkeleton() {
  return (
    <div
      className="space-y-4"
      aria-busy="true"
      aria-label="Loading your payments"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="flex items-center justify-between gap-4 rounded-2xl border bg-card p-4"
        >
          <div className="flex-1 space-y-2.5">
            <Skeleton className="h-4 w-1/2 max-w-xs" />
            <Skeleton className="h-3 w-1/3 max-w-44" />
            <Skeleton className="h-3 w-1/4 max-w-32" />
          </div>
          <div className="space-y-2.5 text-right">
            <Skeleton className="ml-auto h-5 w-16 rounded-full" />
            <Skeleton className="ml-auto h-5 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PaymentsView() {
  const [state, setState] = useState({
    status: "loading",
    payments: [],
    message: "",
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((previous) => ({ ...previous, status: "loading" }));

    api.get("/api/payments/my").then((result) => {
      if (!active) return;
      setState(
        result.ok
          ? {
              status: "ready",
              payments: result.data.payments,
              message: "",
            }
          : { status: "error", payments: [], message: result.message },
      );
    });

    return () => {
      active = false;
    };
  }, [attempt]);

  const payments = state.payments;
  const validPayments = payments.filter(
    (payment) => payment.status === "VALID",
  );
  const totalPaid = validPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0,
  );
  const failedCount = payments.length - validPayments.length;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="eyebrow">Payments</p>
          <h1 className="heading-lg">Payment history</h1>
          <p className="max-w-2xl text-muted-foreground">
            Every card transaction on your account, successful or not, with its
            amount, date and status.
          </p>
        </div>
        <Link
          href="/dashboard/user/orders"
          className={buttonVariants({
            size: "lg",
            variant: "outline",
            className: "gap-2",
          })}
        >
          My orders <ArrowRight className="size-4" />
        </Link>
      </div>

      {state.status === "loading" && <PaymentsSkeleton />}

      {state.status === "error" && (
        <EmptyState
          icon={TriangleAlert}
          title="We could not load your payments"
          text={state.message}
          action={
            <Button onClick={() => setAttempt((value) => value + 1)}>
              Try again
            </Button>
          }
        />
      )}

      {state.status === "ready" && payments.length === 0 && (
        <EmptyState
          icon={CreditCard}
          title="No payments yet"
          text="Once you check out a pre-order, your card transactions will be listed here."
          action={
            <Link href="/batches" className={buttonVariants()}>
              Browse harvests
            </Link>
          }
        />
      )}

      {state.status === "ready" && payments.length > 0 && (
        <>
          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border bg-card p-5 shadow-sm">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Transactions
              </dt>
              <dd className="mt-2">
                <span className="block font-display text-3xl font-bold leading-none">
                  {payments.length}
                </span>
                <span className="mt-2.5 block text-xs text-muted-foreground">
                  All payment attempts
                </span>
              </dd>
            </div>
            <div className="rounded-2xl border bg-card p-5 shadow-sm">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Paid successfully
              </dt>
              <dd className="mt-2">
                <span className="block font-display text-3xl font-bold leading-none text-emerald-700 dark:text-emerald-400">
                  {formatBDT(totalPaid)}
                </span>
                <span className="mt-2.5 block text-xs text-muted-foreground">
                  {validPayments.length} successful{" "}
                  {validPayments.length === 1 ? "payment" : "payments"}
                </span>
              </dd>
            </div>
            <div className="rounded-2xl border bg-card p-5 shadow-sm">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Unsuccessful
              </dt>
              <dd className="mt-2">
                <span className="block font-display text-3xl font-bold leading-none">
                  {failedCount}
                </span>
                <span className="mt-2.5 block text-xs text-muted-foreground">
                  Failed or cancelled attempts
                </span>
              </dd>
            </div>
          </dl>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border bg-card shadow-sm xl:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="pl-5">Transaction</TableHead>
                  <TableHead>Harvest</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-5 text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment._id} className="align-top">
                    <TableCell className="py-4 pl-5">
                      <p className="font-semibold">{payment.tranId}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {cardLabel(payment)}
                      </p>
                    </TableCell>
                    <TableCell className="py-4">
                      <p className="line-clamp-1 max-w-64 font-medium">
                        {payment.batchTitle ||
                          payment.cropName ||
                          "Harvest order"}
                      </p>
                      {payment.cropName && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {payment.cropName}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap py-4 text-sm text-muted-foreground">
                      {formatDateTime(payment.createdAt)}
                    </TableCell>
                    <TableCell className="py-4">
                      <StatusBadge status={payment.status} />
                    </TableCell>
                    <TableCell className="py-4 pr-5 text-right">
                      <p className="font-semibold">
                        {formatBDT(payment.amount)}
                      </p>
                      {usdLabel(payment) && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {usdLabel(payment)}
                        </p>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile / tablet cards */}
          <div className="grid gap-4 xl:hidden">
            {payments.map((payment) => (
              <article
                key={payment._id}
                className="rounded-2xl border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug">
                      {payment.batchTitle ||
                        payment.cropName ||
                        "Harvest order"}
                    </p>
                    {payment.cropName && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {payment.cropName}
                      </p>
                    )}
                  </div>
                  <StatusBadge status={payment.status} />
                </div>

                <div className="mt-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-display text-2xl font-bold leading-none">
                      {formatBDT(payment.amount)}
                    </p>
                    {usdLabel(payment) && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {usdLabel(payment)}
                      </p>
                    )}
                  </div>
                  <p className="text-right text-xs text-muted-foreground">
                    {formatDateTime(payment.createdAt)}
                  </p>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-3 text-sm">
                  <div className="min-w-0">
                    <dt className="text-xs text-muted-foreground">
                      Transaction ID
                    </dt>
                    <dd className="mt-0.5 truncate font-medium">
                      {payment.tranId}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Method</dt>
                    <dd className="mt-0.5 font-medium">{cardLabel(payment)}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
