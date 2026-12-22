"use client";
import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ImageUp, LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, NativeSelect } from "@/components/shared/form-field";
import { Img } from "@/components/shared/img";
import { api } from "@/lib/api";
import { DISTRICTS } from "@/lib/constants";
import { toDateInput, tomorrowInput } from "@/lib/date-input";
import { uploadImage } from "@/lib/upload";

const wholeNumber = (label) =>
  z
    .string()
    .trim()
    .refine(
      (value) => /^\d+$/.test(value) && Number(value) >= 1,
      `${label} must be a whole number, 1 or more.`,
    );

const positive = (label) =>
  z
    .string()
    .trim()
    .refine(
      (value) => value !== "" && Number(value) > 0,
      `${label} must be greater than 0.`,
    );

export function BatchForm({ mode, crops = [], operator, batch, onDone }) {
  const isEdit = mode === "edit";
  const fileInput = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [keywords, setKeywords] = useState("");
  const [aiBusy, setAiBusy] = useState(false);

  const sold = isEdit ? batch.totalKg - batch.availableKg : 0;
  const originalDate = isEdit ? toDateInput(batch.harvestDate) : "";

  const schema = useMemo(
    () =>
      z
        .object({
          cropId: isEdit
            ? z.string().optional()
            : z.string().min(1, "Please select a crop."),
          title: z
            .string()
            .trim()
            .min(5, "Title must be at least 5 characters.")
            .max(120, "Title is too long."),
          description: z
            .string()
            .trim()
            .min(20, "Description must be at least 20 characters.")
            .max(1500, "Description can be at most 1500 characters."),
          image: z
            .string()
            .trim()
            .regex(
              /^https?:\/\/\S+$/i,
              "Add a valid image link or upload a photo.",
            ),
          district: z.string().min(1, "Please select a district."),
          harvestDate: z
            .string()
            .min(1, "Pick the harvest date.")
            .refine(
              (value) => value === originalDate || value >= tomorrowInput(),
              "Harvest date must be a future date.",
            ),
          totalKg: wholeNumber("Total kg").refine(
            (value) => Number(value) >= sold,
            `Total kg cannot be lower than the ${sold} kg already sold.`,
          ),
          pricePerKg: positive("Price per kg"),
          minOrderKg: wholeNumber("Minimum order"),
          deliveryCharge: positive("Delivery charge"),
        })
        .superRefine((values, ctx) => {
          if (Number(values.minOrderKg) > Number(values.totalKg)) {
            ctx.addIssue({
              code: "custom",
              path: ["minOrderKg"],
              message: "Minimum order cannot be more than total kg.",
            });
          }
        }),
    [isEdit, sold, originalDate],
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: isEdit
      ? {
          cropId: batch.cropId,
          title: batch.title,
          description: batch.description,
          image: batch.image,
          district: batch.district,
          harvestDate: originalDate,
          totalKg: String(batch.totalKg),
          pricePerKg: String(batch.pricePerKg),
          minOrderKg: String(batch.minOrderKg),
          deliveryCharge: String(batch.deliveryCharge),
        }
      : {
          cropId: "",
          title: "",
          description: "",
          image: "",
          district: operator?.district || "",
          harvestDate: "",
          totalKg: "",
          pricePerKg: "",
          minOrderKg: "",
          deliveryCharge: "",
        },
  });

  const image = watch("image");

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const { url } = await uploadImage(file);
      setValue("image", url, { shouldDirty: true, shouldValidate: true });
      toast.success("Photo uploaded.");
    } catch (error) {
      toast.error(
        error?.message || "Could not upload the photo. Please try again.",
      );
    } finally {
      setUploading(false);
    }
  };

  const useCropPhoto = () => {
    const crop = crops.find((item) => item._id === getValues("cropId"));
    if (!crop?.image) {
      toast.error("Select a crop first.");
      return;
    }
    setValue("image", crop.image, { shouldDirty: true, shouldValidate: true });
  };

  const writeWithAi = async () => {
    const cropId = isEdit ? batch.cropId : getValues("cropId");
    if (!cropId) {
      toast.error("Select a crop first, so the AI knows what to write about.");
      return;
    }
    if (keywords.trim().length < 3) {
      toast.error(
        "Add a few keywords first, for example: sweet, hand-picked, no chemicals.",
      );
      return;
    }

    setAiBusy(true);
    const result = await api.post("/api/ai/batch-description", {
      cropId,
      district: getValues("district"),
      keywords: keywords.trim(),
    });
    setAiBusy(false);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    setValue("description", result.data.description, {
      shouldDirty: true,
      shouldValidate: true,
    });
    toast.success("Description written. You can edit it before saving.");
  };

  const onSubmit = async (values) => {
    const payload = {
      title: values.title,
      description: values.description,
      image: values.image,
      district: values.district,
      harvestDate: values.harvestDate,
      totalKg: Number(values.totalKg),
      pricePerKg: Number(values.pricePerKg),
      minOrderKg: Number(values.minOrderKg),
      deliveryCharge: Number(values.deliveryCharge),
    };

    const result = isEdit
      ? await api.patch(`/api/batches/${batch._id}`, payload)
      : await api.post("/api/batches", { ...payload, cropId: values.cropId });

    if (!result.ok) {
      if (result.errors) {
        for (const [field, message] of Object.entries(result.errors))
          setError(field, { message });
      }
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    onDone?.(result.data.batch);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {!isEdit && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Operator" htmlFor="operatorName">
            <Input
              id="operatorName"
              value={operator?.name ?? ""}
              readOnly
              className="bg-muted"
            />
          </Field>
          <Field label="Email" htmlFor="operatorEmail">
            <Input
              id="operatorEmail"
              value={operator?.email ?? ""}
              readOnly
              className="bg-muted"
            />
          </Field>
          <Field label="Farm" htmlFor="farmName">
            <Input
              id="farmName"
              value={operator?.farmName ?? ""}
              readOnly
              className="bg-muted"
            />
          </Field>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {isEdit ? (
          <Field
            label="Crop"
            htmlFor="cropName"
            hint="The crop cannot be changed after the batch is created."
          >
            <Input
              id="cropName"
              value={batch.cropName}
              readOnly
              className="bg-muted"
            />
          </Field>
        ) : (
          <Field label="Crop" htmlFor="cropId" error={errors.cropId?.message}>
            <NativeSelect
              id="cropId"
              aria-invalid={Boolean(errors.cropId)}
              {...register("cropId")}
            >
              <option value="">Select a crop</option>
              {crops.map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.name} ({crop.category})
                </option>
              ))}
            </NativeSelect>
          </Field>
        )}

        <Field
          label="District where it grows"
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

      <Field label="Title" htmlFor="title" error={errors.title?.message}>
        <Input
          id="title"
          placeholder="Rajshahi Himsagar Mango, early harvest"
          aria-invalid={Boolean(errors.title)}
          {...register("title")}
        />
      </Field>

      <div className="space-y-3">
        <Field
          label="Description"
          htmlFor="description"
          error={errors.description?.message}
        >
          <Textarea
            id="description"
            rows={5}
            placeholder="Tell buyers about your farm, the quality and the packing."
            aria-invalid={Boolean(errors.description)}
            {...register("description")}
          />
        </Field>
        <div className="flex flex-col gap-2 rounded-xl border border-dashed bg-accent/40 p-3 sm:flex-row sm:items-center">
          <Input
            value={keywords}
            onChange={(event) => setKeywords(event.target.value)}
            placeholder="AI keywords: sweet, hand-picked, no chemicals"
            aria-label="Keywords for the AI writer"
            className="bg-card"
          />
          <Button
            type="button"
            variant="secondary"
            onClick={writeWithAi}
            disabled={aiBusy}
            className="shrink-0"
          >
            {aiBusy ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            {aiBusy ? "Writing..." : "Write with AI"}
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        <Field
          label="Batch photo"
          htmlFor="image"
          error={errors.image?.message}
        >
          <Input
            id="image"
            placeholder="https://..."
            aria-invalid={Boolean(errors.image)}
            {...register("image")}
          />
        </Field>
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onFile}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <ImageUp className="size-4" />
            )}
            {uploading ? "Uploading..." : "Upload photo"}
          </Button>
          {!isEdit && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={useCropPhoto}
            >
              Use the crop&apos;s photo
            </Button>
          )}
        </div>
        {image && /^https?:\/\//i.test(image) && (
          <Img
            src={image}
            alt="Batch preview"
            className="aspect-[16/9] w-full max-w-xs rounded-xl border"
          />
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Harvest date"
          htmlFor="harvestDate"
          error={errors.harvestDate?.message}
          hint="Orders close after this day."
        >
          <Input
            id="harvestDate"
            type="date"
            min={tomorrowInput()}
            aria-invalid={Boolean(errors.harvestDate)}
            {...register("harvestDate")}
          />
        </Field>
        <Field
          label="Total kg"
          htmlFor="totalKg"
          error={errors.totalKg?.message}
          hint={isEdit && sold > 0 ? `${sold} kg are already sold.` : undefined}
        >
          <Input
            id="totalKg"
            type="number"
            inputMode="numeric"
            min={1}
            aria-invalid={Boolean(errors.totalKg)}
            {...register("totalKg")}
          />
        </Field>
        <Field
          label="Price per kg (BDT)"
          htmlFor="pricePerKg"
          error={errors.pricePerKg?.message}
        >
          <Input
            id="pricePerKg"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            aria-invalid={Boolean(errors.pricePerKg)}
            {...register("pricePerKg")}
          />
        </Field>
        <Field
          label="Minimum order (kg)"
          htmlFor="minOrderKg"
          error={errors.minOrderKg?.message}
        >
          <Input
            id="minOrderKg"
            type="number"
            inputMode="numeric"
            min={1}
            aria-invalid={Boolean(errors.minOrderKg)}
            {...register("minOrderKg")}
          />
        </Field>
        <Field
          label="Delivery charge (BDT)"
          htmlFor="deliveryCharge"
          error={errors.deliveryCharge?.message}
        >
          <Input
            id="deliveryCharge"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            aria-invalid={Boolean(errors.deliveryCharge)}
            {...register("deliveryCharge")}
          />
        </Field>
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting || (isEdit && !isDirty)}
        >
          {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
          {isSubmitting
            ? "Saving..."
            : isEdit
              ? "Save changes"
              : "Create batch"}
        </Button>
      </div>
    </form>
  );
}
