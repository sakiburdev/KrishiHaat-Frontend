"use client";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Ban,
  Boxes,
  Ellipsis,
  Eye,
  PackageCheck,
  PackagePlus,
  Pencil,
  Trash2,
  Truck,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BatchForm } from "@/components/dashboard/batch-form";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { DataTable } from "@/components/dashboard/data-table";
import { ListView } from "@/components/dashboard/list-view";
import { PageHeader } from "@/components/dashboard/page-header";
import { VerificationBanner } from "@/components/dashboard/verification-banner";
import { EmptyState } from "@/components/shared/empty-state";
import { Img } from "@/components/shared/img";
import { StatusBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/components/providers/auth-provider";
import { useFetch } from "@/lib/use-fetch";
import { api } from "@/lib/api";
import { formatBDT, formatDate, formatKg } from "@/lib/format";

const CONFIRMS = {
  delete: {
    title: "Delete this batch?",
    description:
      "This cannot be undone. A batch that already has paid orders cannot be deleted.",
    confirmLabel: "Delete batch",
    destructive: true,
  },
  cancelled: {
    title: "Cancel this batch?",
    description:
      "Use this when the harvest failed. Every paid order of this batch becomes Refund Pending. This cannot be undone.",
    confirmLabel: "Cancel batch",
    destructive: true,
  },
  dispatched: {
    title: "Mark as dispatched?",
    description:
      "Confirmed orders will be marked dispatched. You will no longer be able to edit or cancel this batch.",
    confirmLabel: "Mark dispatched",
  },
  delivered: {
    title: "Mark as delivered?",
    description:
      "Dispatched orders will be marked delivered, so buyers can review them. This cannot be undone.",
    confirmLabel: "Mark delivered",
  },
};

export function MyBatches() {
  const { user } = useAuth();
  const { status, data, message, reload } = useFetch("/api/batches/my");
  const [confirm, setConfirm] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const runConfirmed = async () => {
    const { action, batch } = confirm;

    setBusy(true);
    const result =
      action === "delete"
        ? await api.del(`/api/batches/${batch._id}`)
        : await api.patch(`/api/batches/${batch._id}/status`, {
            status: action,
          });
    setBusy(false);
    setConfirm(null);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(result.message);
    reload();
  };

  const columns = [
    {
      key: "batch",
      header: "Batch",
      mobile: "title",
      cell: (batch) => (
        <div className="flex min-w-[240px] items-center gap-3">
          <Img
            src={batch.image}
            alt=""
            className="size-14 shrink-0 rounded-xl"
          />
          <div className="min-w-0">
            <p className="line-clamp-2 font-medium">{batch.title}</p>
            <p className="text-xs text-muted-foreground">{batch.cropName}</p>
          </div>
        </div>
      ),
    },
    {
      key: "harvest",
      header: "Harvest date",
      cell: (batch) => formatDate(batch.harvestDate),
    },
    {
      key: "kg",
      header: "Sold / Total",
      cell: (batch) => (
        <span className="whitespace-nowrap">
          {(batch.totalKg - batch.availableKg).toLocaleString("en-IN")} /{" "}
          {formatKg(batch.totalKg)}
        </span>
      ),
    },
    {
      key: "price",
      header: "Price",
      cell: (batch) => `${formatBDT(batch.pricePerKg)}/kg`,
    },
    {
      key: "status",
      header: "Status",
      cell: (batch) => <StatusBadge status={batch.status} />,
    },
    {
      key: "actions",
      header: "",
      className: "w-12 text-right",
      cell: (batch) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Actions for ${batch.title}`}
            className={buttonVariants({ variant: "outline", size: "sm", className: "gap-1.5" })}
          >
            <Ellipsis className="size-4" /> Actions
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem render={<Link href={`/dashboard/operator/my-batches/${batch._id}`} />}>
              <Eye className="size-4" /> View orders
            </DropdownMenuItem>

            {batch.status === "open" && (
              <>
                <DropdownMenuItem onClick={() => setEditing(batch)}>
                  <Pencil className="size-4" /> Edit batch
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setConfirm({ action: "dispatched", batch })}
                >
                  <Truck className="size-4" /> Mark Dispatched
                </DropdownMenuItem>
              </>
            )}
            {batch.status === "dispatched" && (
              <DropdownMenuItem
                onClick={() => setConfirm({ action: "delivered", batch })}
              >
                <PackageCheck className="size-4" /> Mark Delivered
              </DropdownMenuItem>
            )}

            <DropdownMenuSeparator />
            {batch.status === "open" && (
              <DropdownMenuItem
                onClick={() => setConfirm({ action: "cancelled", batch })}
                className="text-destructive focus:text-destructive"
              >
                <Ban className="size-4" /> Cancel Batch
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              onClick={() => setConfirm({ action: "delete", batch })}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="size-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const batches = data?.batches ?? [];
  const text = confirm ? CONFIRMS[confirm.action] : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Batches"
        description="Edit, dispatch, deliver or cancel your harvest batches."
        actions={
          user.isVerified ? (
            <Link
              href="/dashboard/operator/add-batch"
              className={buttonVariants({ className: "gap-2" })}
            >
              <PackagePlus className="size-4" /> Add Batch
            </Link>
          ) : null
        }
      />

      {!user.isVerified && <VerificationBanner />}

      <ListView
        status={status}
        message={message}
        onRetry={reload}
        isEmpty={batches.length === 0}
        empty={
          <EmptyState
            icon={Boxes}
            title="No batches yet"
            text="Create your first batch and buyers can start pre-ordering."
            action={
              user.isVerified && (
                <Link
                  href="/dashboard/operator/add-batch"
                  className={buttonVariants()}
                >
                  Add Batch
                </Link>
              )
            }
          />
        }
      >
        <DataTable columns={columns} rows={batches} />
      </ListView>

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit batch</DialogTitle>
            <DialogDescription>
              Only open batches can be edited.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <BatchForm
              key={editing._id}
              mode="edit"
              batch={editing}
              onDone={() => {
                setEditing(null);
                reload();
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirm)}
        onOpenChange={(open) => !open && !busy && setConfirm(null)}
        title={text?.title}
        description={text ? `${confirm.batch.title}. ${text.description}` : ""}
        confirmLabel={text?.confirmLabel}
        destructive={text?.destructive}
        loading={busy}
        onConfirm={runConfirmed}
      />
    </div>
  );
}
