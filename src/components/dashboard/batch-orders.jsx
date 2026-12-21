"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Package,
  Scale,
  ShoppingBasket,
  Users,
  Wallet,
} from "lucide-react";
import { DataTable } from "@/components/dashboard/data-table";
import { ListView } from "@/components/dashboard/list-view";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useFetch } from "@/hooks/use-fetch";
import { formatBDT, formatDate, formatKg } from "@/lib/format";

const columns = [
  {
    key: "buyer",
    header: "Buyer",
    mobile: "title",
    cell: (order) => (
      <div className="min-w-[160px]">
        <p className="font-medium">{order.buyerName}</p>
        <p className="text-xs text-muted-foreground">{order.buyerEmail}</p>
      </div>
    ),
  },
  { key: "phone", header: "Phone", cell: (order) => order.buyerPhone },
  {
    key: "delivery",
    header: "Delivery",
    cell: (order) => (
      <div className="min-w-[180px] text-left md:text-left">
        <p className="font-medium">{order.deliveryDistrict}</p>
        <p className="text-xs text-muted-foreground">{order.deliveryAddress}</p>
      </div>
    ),
  },
  {
    key: "kg",
    header: "Quantity",
    cell: (order) => formatKg(order.quantityKg),
  },
  {
    key: "amount",
    header: "Amount",
    cell: (order) => (
      <span className="font-medium">{formatBDT(order.totalAmount)}</span>
    ),
  },
  {
    key: "status",
    header: "Order",
    cell: (order) => <StatusBadge status={order.status} />,
  },
  {
    key: "payment",
    header: "Payment",
    cell: (order) => <StatusBadge status={order.paymentStatus} />,
  },
];

export function BatchOrders() {
  const { id } = useParams();
  const { status, data, message, reload } = useFetch(
    `/api/batches/${id}/orders`,
  );
  const orders = data?.orders ?? [];
  const summary = data?.summary;
  const loading = status === "loading";

  return (
    <div className="space-y-8">
      <Link
        href="/dashboard/operator/my-batches"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to my batches
      </Link>

      <PageHeader
        title={data ? data.batch.title : "Batch orders"}
        description={
          data
            ? `${data.batch.cropName} · harvest on ${formatDate(data.batch.harvestDate)}`
            : undefined
        }
        actions={data ? <StatusBadge status={data.batch.status} /> : null}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={ShoppingBasket}
          label="Total Orders"
          value={summary?.totalOrders}
          loading={loading}
        />
        <StatCard
          icon={Scale}
          label="Total Kg Sold"
          value={summary?.kgSold}
          loading={loading}
          format={(n) => formatKg(Math.round(n))}
        />
        <StatCard
          icon={Package}
          label="Kg Left"
          value={summary?.kgLeft}
          loading={loading}
          format={(n) => formatKg(Math.round(n))}
        />
        <StatCard
          icon={Wallet}
          label="Revenue"
          value={summary?.revenue}
          loading={loading}
          format={(n) => formatBDT(Math.round(n))}
          hint="Refunds are not counted"
        />
      </div>

      <ListView
        status={status}
        message={message}
        onRetry={reload}
        isEmpty={orders.length === 0}
        empty={
          <EmptyState
            icon={Users}
            title="No paid orders yet"
            text="Buyers will appear here after they pay for their pre-orders."
          />
        }
      >
        <DataTable columns={columns} rows={orders} />
      </ListView>
    </div>
  );
}
