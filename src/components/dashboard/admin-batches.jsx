"use client";
import { useState } from "react";
import { Boxes } from "lucide-react";
import { DataTable } from "@/components/dashboard/data-table";
import { FilterChips } from "@/components/dashboard/filter-chips";
import { ListView } from "@/components/dashboard/list-view";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Img } from "@/components/shared/img";
import { StatusBadge } from "@/components/shared/status-badge";
import { useFetch } from "@/lib/use-fetch";
import { formatDate, formatKg } from "@/lib/format";

const FILTERS = [
  { value: "", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const columns = [
  {
    key: "batch",
    header: "Batch",
    mobile: "title",
    cell: (batch) => (
      <div className="flex min-w-[240px] items-center gap-3">
        <Img src={batch.image} alt="" className="size-12 shrink-0 rounded-lg" />
        <p className="line-clamp-2 font-medium">{batch.title}</p>
      </div>
    ),
  },
  {
    key: "operator",
    header: "Operator",
    cell: (batch) => (
      <div className="min-w-[150px]">
        <p className="font-medium">{batch.operatorName}</p>
        <p className="text-xs text-muted-foreground">{batch.farmName}</p>
      </div>
    ),
  },
  { key: "crop", header: "Crop", cell: (batch) => batch.cropName },
  {
    key: "harvest",
    header: "Harvest date",
    cell: (batch) => formatDate(batch.harvestDate),
  },
  {
    key: "kg",
    header: "Sold / Total",
    cell: (batch) => (
      <div className="whitespace-nowrap">
        {(batch.totalKg - batch.availableKg).toLocaleString("en-IN")} /{" "}
        {formatKg(batch.totalKg)}
        {batch.availableKg <= 0 && (
          <p className="text-xs text-muted-foreground">Sold out</p>
        )}
      </div>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (batch) => <StatusBadge status={batch.status} />,
  },
];

export function AdminBatches() {
  const [filter, setFilter] = useState("");
  const { status, data, message, reload } = useFetch("/api/admin/batches", {
    query: { status: filter },
  });
  const batches = data?.batches ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Batches"
        description="Every harvest batch on the platform (read only)."
      />
      <FilterChips
        label="Filter batches by status"
        options={FILTERS}
        value={filter}
        onChange={setFilter}
      />

      <ListView
        status={status}
        message={message}
        onRetry={reload}
        isEmpty={batches.length === 0}
        empty={
          <EmptyState
            icon={Boxes}
            title="No batches found"
            text="No batch has this status."
          />
        }
      >
        <DataTable columns={columns} rows={batches} />
      </ListView>
    </div>
  );
}
