"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
  ShoppingBasket,
  Tractor,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, NativeSelect } from "@/components/shared/form-field";
import { authClient } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { DISTRICTS, dashboardPath } from "@/lib/constants";
import { safeNext } from "@/lib/format";
import { cn } from "@/lib/utils";

const schema = z
  .object({
    name: z.string().trim().min(2, "Full name must be at least 2 characters."),
    email: z.string().trim().email("Enter a valid email address."),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters.")
      .regex(/[A-Z]/, "Add at least one uppercase letter.")
      .regex(/[a-z]/, "Add at least one lowercase letter."),
    phone: z
      .string()
      .trim()
      .regex(
        /^01[3-9]\d{8}$/,
        "Enter a valid mobile number, like 01712345678.",
      ),
    district: z.string().min(1, "Please select your district."),
    accountType: z.enum(["user", "operator"]),
    farmName: z.string().trim().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.accountType === "operator" && !values.farmName) {
      ctx.addIssue({
        code: "custom",
        path: ["farmName"],
        message: "Farm or group name is required for farmer groups.",
      });
    }
  });

const ACCOUNT_TYPES = [
  {
    value: "user",
    title: "Buyer",
    text: "Pre-order fresh harvests",
    Icon: ShoppingBasket,
  },
  {
    value: "operator",
    title: "Farmer group",
    text: "Sell your upcoming harvest",
    Icon: Tractor,
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { accountType: "user", district: "" },
  });

  const accountType = watch("accountType");
  const password = watch("password") || "";

  const rules = [
    { label: "6+ characters", ok: password.length >= 6 },
    { label: "Uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "Lowercase letter", ok: /[a-z]/.test(password) },
  ];

  const onSubmit = async (values) => {
    const { data, error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      phone: values.phone,
      district: values.district,
      role: values.accountType,
      ...(values.accountType === "operator"
        ? { farmName: values.farmName }
        : {}),
    });

    if (error) {
      toast.error(
        error.message || "Could not create your account. Please try again.",
      );
      return;
    }

    clearToken();
    toast.success("Account created. Welcome to KrishiHaat!");
    const next = safeNext(
      new URLSearchParams(window.location.search).get("next"),
    );
    router.replace(next || dashboardPath(data?.user?.role));
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="eyebrow">Join KrishiHaat</p>
        <h1 className="heading-lg">Create your account</h1>
        <p className="text-muted-foreground">It takes less than a minute.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div
          className="grid grid-cols-2 gap-3"
          role="group"
          aria-label="Account type"
        >
          {ACCOUNT_TYPES.map(({ value, title, text, Icon }) => {
            const active = accountType === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setValue("accountType", value, { shouldValidate: true })
                }
                className={cn(
                  "rounded-xl border p-4 text-left transition-colors",
                  active
                    ? "border-primary bg-accent"
                    : "bg-card hover:bg-muted",
                )}
              >
                <Icon
                  className={cn(
                    "mb-2 size-5",
                    active ? "text-foreground" : "text-muted-foreground",
                  )}
                />
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-muted-foreground">{text}</p>
              </button>
            );
          })}
        </div>

        <Field label="Full name" htmlFor="name" error={errors.name?.message}>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Your full name"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
        </Field>

        {accountType === "operator" && (
          <Field
            label="Farm / group name"
            htmlFor="farmName"
            error={errors.farmName?.message}
          >
            <Input
              id="farmName"
              placeholder="Barind Mango Growers"
              aria-invalid={Boolean(errors.farmName)}
              {...register("farmName")}
            />
          </Field>
        )}

        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Phone" htmlFor="phone" error={errors.phone?.message}>
            <Input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="01712345678"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
            />
          </Field>
          <Field
            label="District"
            htmlFor="district"
            error={errors.district?.message}
          >
            <NativeSelect
              id="district"
              aria-invalid={Boolean(errors.district)}
              {...register("district")}
            >
              <option value="">Select district</option>
              {DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>

        <Field
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
        >
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a password"
              className="pr-11"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
            {rules.map((rule) => (
              <li
                key={rule.label}
                className={cn(
                  "flex items-center gap-1.5 text-xs",
                  rule.ok
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground",
                )}
              >
                <Check
                  className={cn("size-3.5", !rule.ok && "opacity-30")}
                  strokeWidth={3}
                />
                {rule.label}
              </li>
            ))}
          </ul>
        </Field>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-foreground underline-offset-4 hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
