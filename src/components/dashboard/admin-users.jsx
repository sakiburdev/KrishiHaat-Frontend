"use client";
import { useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, LoaderCircle, ShieldOff, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/dashboard/data-table";
import { FilterChips } from "@/components/dashboard/filter-chips";
import { ListView } from "@/components/dashboard/list-view";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { RoleBadge } from "@/components/shared/role-badge";
import { useFetch } from "@/lib/use-fetch";
import { api } from "@/lib/api";
import { STATUS_STYLES } from "@/lib/constants";
import { formatDate, initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: "", label: "All" },
  { value: "user", label: "Users" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
];

export function AdminUsers() {
  const [role, setRole] = useState("");
  const { status, data, message, reload } = useFetch("/api/admin/users", {
    query: { role },
  });
  const [busyId, setBusyId] = useState(null);

  const users = data?.users ?? [];

  const setVerified = async (user, isVerified) => {
    setBusyId(user._id);
    const result = await api.patch(`/api/admin/users/${user._id}/verify`, {
      isVerified,
    });
    setBusyId(null);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(result.message);
    reload();
  };

  const columns = [
    {
      key: "user",
      header: "User",
      mobile: "title",
      cell: (user) => (
        <div className="flex min-w-[220px] items-center gap-3">
          <Avatar className="size-10 border">
            <AvatarImage src={user.image || undefined} alt={user.name} />
            <AvatarFallback className="bg-accent text-sm font-semibold">
              {initials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      cell: (user) => <RoleBadge role={user.role} />,
    },
    {
      key: "district",
      header: "District",
      cell: (user) => user.district || "–",
    },
    {
      key: "joined",
      header: "Joined",
      cell: (user) => formatDate(user.createdAt),
    },
    {
      key: "verified",
      header: "Verification",
      cell: (user) =>
        user.role === "operator" ? (
          <Badge
            variant="outline"
            className={cn(
              "border-transparent font-medium",
              user.isVerified ? STATUS_STYLES.paid : STATUS_STYLES.pending,
            )}
          >
            {user.isVerified ? "Verified" : "Pending"}
          </Badge>
        ) : (
          <span className="text-muted-foreground">–</span>
        ),
    },
    {
      key: "actions",
      header: "",
      cell: (user) =>
        user.role === "operator" ? (
          <Button
            size="sm"
            variant={user.isVerified ? "outline" : "default"}
            disabled={busyId === user._id}
            onClick={() => setVerified(user, !user.isVerified)}
          >
            {busyId === user._id ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : user.isVerified ? (
              <ShieldOff className="size-4" />
            ) : (
              <BadgeCheck className="size-4" />
            )}
            {user.isVerified ? "Unverify" : "Verify"}
          </Button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Users"
        description="Verify farmer groups so they can list harvest batches."
      />
      <FilterChips
        label="Filter users by role"
        options={FILTERS}
        value={role}
        onChange={setRole}
      />

      <ListView
        status={status}
        message={message}
        onRetry={reload}
        isEmpty={users.length === 0}
        empty={
          <EmptyState
            icon={Users}
            title="No users found"
            text="No account matches this filter."
          />
        }
      >
        <DataTable columns={columns} rows={users} />
      </ListView>
    </div>
  );
}
