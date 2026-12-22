import { DashboardHeader } from "@/components/dashboard/dashboard-header";

// Kept as a thin adapter over DashboardHeader for the operator pages that use
// the `actions` prop name.
export function PageHeader({ actions, action, ...props }) {
  return <DashboardHeader {...props} action={actions ?? action} />;
}
