"use client";
import { useState } from "react";
import { Receipt, Undo2, Wallet } from "lucide-react";
import { DataTable } from "@/components/dashboard/data-table";
import { FilterChips } from "@/components/dashboard/filter-chips";
import { ListView } from "@/components/dashboard/list-view";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useFetch } from "@/lib/use-fetch";
import { formatBDT, formatDateTime } from "@/lib/format";

const FILTERS = [
  { value: "", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const columns = [
  {
    key: "tran",
    header: "Transaction ID",
    mobile: "title",
    cell: (payment) => (
      <span className="break-all font-mono text-xs font-medium">
        {payment.tranId}
      </span>
    ),
  },
  {
    key: "buyer",
    header: "Buyer",
    cell: (payment) => <span className="break-all">{payment.buyerEmail}</span>,
  },
  {
    key: "operator",
    header: "Operator",
    cell: (payment) => (
      <span className="break-all">{payment.operatorEmail}</span>
    ),
  },
  { key: "crop", header: "Crop", cell: (payment) => payment.cropName },
  {
    key: "amount",
    header: "Amount",
    cell: (payment) => (
      <span className="font-medium">{formatBDT(payment.amount)}</span>
    ),
  },
  {
    key: "method",
    header: "Method",
    cell: (payment) => payment.cardType || "–",
  },
  {
    key: "status",
    header: "Status",
    cell: (payment) => <StatusBadge status={payment.status} />,
  },
  {
    key: "date",
    header: "Date",
    cell: (payment) => formatDateTime(payment.createdAt),
  },
];

export function AdminTransactions() {
  const [filter, setFilter] = useState("");
  const { status, data, message, reload } = useFetch("/api/admin/payments", {
    query: { status: filter },
  });
  const payments = data?.payments ?? [];
  const summary = data?.summary;
  const loading = status === "loading";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="Every payment record, successful or not."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={Wallet}
          label="Total Valid Revenue"
          value={summary?.totalValidRevenue}
          loading={loading && !summary}
          format={(n) => formatBDT(Math.round(n))}
          hint="Sum of all valid payments"
        />
        <StatCard
          icon={Receipt}
          label="Valid Payments"
          value={summary?.validPayments}
          loading={loading && !summary}
        />
        <StatCard
          icon={Undo2}
          label="Waiting for Refund"
          value={summary?.refundPendingAmount}
          loading={loading && !summary}
          format={(n) => formatBDT(Math.round(n))}
          hint="From cancelled batches and sold-out orders"
        />
      </div>

      <FilterChips
        label="Filter transactions by status"
        options={FILTERS}
        value={filter}
        onChange={setFilter}
      />

      <ListView
        status={status}
        message={message}
        onRetry={reload}
        isEmpty={payments.length === 0}
        empty={
          <EmptyState
            icon={Receipt}
            title="No transactions found"
            text="No payment record has this status."
          />
        }
      >
        <DataTable columns={columns} rows={payments} />
      </ListView>
    </div>
  );
}
