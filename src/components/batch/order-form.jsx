"use client";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { LoaderCircle, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, NativeSelect } from "@/components/shared/form-field";
import { api } from "@/lib/api";
import { DISTRICTS } from "@/lib/constants";
import { formatBDT } from "@/lib/format";

export function OrderForm({ batch, user, onRefresh }) {
  const [redirecting, setRedirecting] = useState(false);

  const schema = useMemo(
    () =>
      z.object({
        quantityKg: z
          .string()
          .trim()
          .refine((value) => /^\d+$/.test(value), "Enter a whole number of kg.")
          .refine(
            (value) => Number(value) >= batch.minOrderKg,
            `Minimum order is ${batch.minOrderKg} kg.`,
          )
          .refine(
            (value) => Number(value) <= batch.availableKg,
            `Only ${batch.availableKg} kg are available.`,
          ),
        buyerPhone: z
          .string()
          .trim()
          .regex(
            /^01[3-9]\d{8}$/,
            "Enter a valid mobile number, like 01712345678.",
          ),
        deliveryDistrict: z.string().min(1, "Please select a district."),
        deliveryAddress: z
          .string()
          .trim()
          .min(5, "Please enter your full delivery address.")
          .max(250, "Address is too long."),
      }),
    [batch.minOrderKg, batch.availableKg],
  );

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: {
      quantityKg: String(batch.minOrderKg),
      buyerPhone: user.phone || "",
      deliveryDistrict: user.district || "",
      deliveryAddress: user.address || "",
    },
  });

  const rawQuantity = String(watch("quantityKg") ?? "").trim();
  const quantity = /^\d+$/.test(rawQuantity) ? Number(rawQuantity) : null;
  const quantityOk =
    quantity !== null &&
    quantity >= batch.minOrderKg &&
    quantity <= batch.availableKg;
  const subtotal = quantity !== null ? quantity * batch.pricePerKg : null;
  const total = quantityOk ? subtotal + batch.deliveryCharge : null;

  const onSubmit = async (values) => {
    const result = await api.post("/api/orders", {
      batchId: batch._id,
      quantityKg: Number(values.quantityKg),
      buyerPhone: values.buyerPhone,
      deliveryDistrict: values.deliveryDistrict,
      deliveryAddress: values.deliveryAddress,
    });

    if (!result.ok) {
      if (result.errors) {
        for (const [field, message] of Object.entries(result.errors))
          setError(field, { message });
      }
      toast.error(result.message);
      if (result.code === "SOLD_OUT" || result.code === "BATCH_NOT_OPEN")
        onRefresh?.();
      return;
    }

    setRedirecting(true);
    toast.success("Order created. Taking you to secure payment...");
    window.location.assign(result.data.checkoutUrl);
  };

  const busy = isSubmitting || redirecting;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" htmlFor="buyerName">
          <Input
            id="buyerName"
            value={user.name}
            readOnly
            className="bg-muted"
          />
        </Field>
        <Field label="Email" htmlFor="buyerEmail">
          <Input
            id="buyerEmail"
            value={user.email}
            readOnly
            className="bg-muted"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Phone"
          htmlFor="buyerPhone"
          error={errors.buyerPhone?.message}
        >
          <Input
            id="buyerPhone"
            type="tel"
            inputMode="numeric"
            placeholder="01712345678"
            aria-invalid={Boolean(errors.buyerPhone)}
            {...register("buyerPhone")}
          />
        </Field>
        <Field
          label="Delivery district"
          htmlFor="deliveryDistrict"
          error={errors.deliveryDistrict?.message}
        >
          <NativeSelect
            id="deliveryDistrict"
            aria-invalid={Boolean(errors.deliveryDistrict)}
            {...register("deliveryDistrict")}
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
        label="Delivery address"
        htmlFor="deliveryAddress"
        error={errors.deliveryAddress?.message}
      >
        <Textarea
          id="deliveryAddress"
          rows={3}
          placeholder="House, road, area"
          aria-invalid={Boolean(errors.deliveryAddress)}
          {...register("deliveryAddress")}
        />
      </Field>

      <Field
        label="Quantity (kg)"
        htmlFor="quantityKg"
        error={errors.quantityKg?.message}
        hint={`Minimum ${batch.minOrderKg} kg, up to ${batch.availableKg} kg available.`}
      >
        <Input
          id="quantityKg"
          type="text"
          inputMode="numeric"
          aria-invalid={Boolean(errors.quantityKg)}
          {...register("quantityKg")}
        />
      </Field>

      <div className="space-y-2 rounded-xl bg-accent/60 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">
            {quantity !== null ? `${quantity} kg` : "– kg"} ×{" "}
            {formatBDT(batch.pricePerKg)}
          </span>
          <span>{subtotal !== null ? formatBDT(subtotal) : "–"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Delivery charge</span>
          <span>{formatBDT(batch.deliveryCharge)}</span>
        </div>
        <div className="flex justify-between border-t border-foreground/10 pt-2 text-base font-semibold">
          <span>Total</span>
          <span>{total !== null ? formatBDT(total) : "–"}</span>
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <Lock className="size-4" />
        )}
        {busy ? "Please wait..." : "Continue to secure payment"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        Payment is handled securely by Stripe. The final USD charge is
        calculated by the server at checkout.
      </p>
    </form>
  );
}
