import { ShieldAlert } from "lucide-react";

export function VerificationBanner() {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
    >
      <ShieldAlert className="mt-0.5 size-5 shrink-0" />
      <div className="space-y-0.5">
        <p className="font-semibold">Verification pending</p>
        <p className="text-sm">
          Your account is waiting for admin verification. You can create batches
          after you are verified.
        </p>
      </div>
    </div>
  );
}
