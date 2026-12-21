import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function NotFoundView() {
  return (
    <div className="container-page grid min-h-[60dvh] place-items-center py-16 text-center">
      <div className="max-w-md space-y-6">
        <svg
          viewBox="0 0 320 200"
          className="mx-auto w-full max-w-xs"
          role="img"
          aria-label="A field with a rising sun"
        >
          <circle cx="160" cy="92" r="46" fill="var(--primary)" opacity="0.9" />
          <path
            d="M0 150 Q80 110 160 140 T320 130 V200 H0Z"
            fill="var(--secondary)"
            opacity="0.85"
          />
          <path
            d="M0 175 Q90 145 180 168 T320 160 V200 H0Z"
            fill="var(--secondary)"
          />
          <g
            stroke="var(--primary)"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M60 188v-16m0 0c-8 0-12-6-12-12 8 0 12 5 12 12zm0 0c8 0 12-6 12-12-8 0-12 5-12 12z" />
            <path d="M150 190v-14m0 0c-7 0-10-5-10-10 7 0 10 4 10 10zm0 0c7 0 10-5 10-10-7 0-10 4-10 10z" />
            <path d="M250 186v-16m0 0c-8 0-12-6-12-12 8 0 12 5 12 12zm0 0c8 0 12-6 12-12-8 0-12 5-12 12z" />
          </g>
        </svg>
        <div className="space-y-2">
          <p className="eyebrow">Error 404</p>
          <h1 className="heading-lg">This field is empty</h1>
          <p className="text-muted-foreground">
            The page you are looking for does not exist or has moved. Let us
            take you back to the harvest.
          </p>
        </div>
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Back to Home
        </Link>
      </div>
    </div>
  );
}
