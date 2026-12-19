import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="var(--primary)" />
      <circle
        cx="20"
        cy="25"
        r="9"
        fill="var(--primary-foreground)"
        opacity="0.12"
      />
      <path
        d="M20 31V19"
        stroke="var(--primary-foreground)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M20 21c0-4.4-3.2-7.4-8-7.4 0 4.6 3.2 7.4 8 7.4Z"
        fill="var(--primary-foreground)"
      />
      <path
        d="M20 17.5c0-4 2.9-6.9 7.6-6.9 0 4.3-2.9 6.9-7.6 6.9Z"
        fill="var(--primary-foreground)"
        opacity="0.78"
      />
      <path
        d="M11 31.5h18"
        stroke="var(--primary-foreground)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ className, onDark = false }) {
  return (
    <Link
      href="/"
      aria-label="KrishiHaat home"
      className={cn(
        "inline-flex items-center gap-2.5",
        onDark && "text-secondary-foreground",
        className,
      )}
    >
      <LogoMark className="size-9 shrink-0" />
      <span className="font-display text-xl font-bold tracking-tight">
        Krishi
        <span
          className={
            onDark ? "text-primary" : "text-secondary dark:text-primary"
          }
        >
          Haat
        </span>
      </span>
    </Link>
  );
}
