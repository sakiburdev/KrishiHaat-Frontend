"use client";
import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ImageUp,
  LoaderCircle,
  Pencil,
  Plus,
  Power,
  Sprout,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { DataTable } from "@/components/dashboard/data-table";
import { ListView } from "@/components/dashboard/list-view";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Field, NativeSelect } from "@/components/shared/form-field";
import { Img } from "@/components/shared/img";
import { useFetch } from "@/lib/use-fetch";
import { api } from "@/lib/api";
import { CROP_CATEGORIES, STATUS_STYLES } from "@/lib/constants";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name is too long."),
  category: z.string().min(1, "Please select a category."),
  image: z
    .string()
    .trim()
    .regex(/^https?:\/\/\S+$/i, "Add a valid image link or upload a photo."),
  season: z.string().trim().max(60, "Season is too long."),
  description: z
    .string()
    .trim()
    .max(500, "Description can be at most 500 characters."),
});

function CropForm({ crop, onDone }) {
  const isEdit = Boolean(crop);
  const fileInput = useRef(null);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: crop?.name ?? "",
      category: crop?.category ?? "",
      image: crop?.image ?? "",
      season: crop?.season ?? "",
      description: crop?.description ?? "",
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

  const onSubmit = async (values) => {
    const result = isEdit
      ? await api.patch(`/api/crops/${crop._id}`, values)
      : await api.post("/api/crops", values);

    if (!result.ok) {
      if (result.errors) {
        for (const [field, message] of Object.entries(result.errors))
          setError(field, { message });
      } else if (result.code === "CONFLICT") {
        setError("name", { message: result.message });
      }
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    onDone();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Crop name" htmlFor="name" error={errors.name?.message}>
          <Input
            id="name"
            placeholder="Himsagar Mango"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
        </Field>
        <Field
          label="Category"
          htmlFor="category"
          error={errors.category?.message}
        >
          <NativeSelect
            id="category"
            aria-invalid={Boolean(errors.category)}
            {...register("category")}
          >
            <option value="">Select category</option>
            {CROP_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>

      <Field label="Season" htmlFor="season" error={errors.season?.message}>
        <Input
          id="season"
          placeholder="May to July"
          aria-invalid={Boolean(errors.season)}
          {...register("season")}
        />
      </Field>

      <div className="space-y-3">
        <Field label="Photo" htmlFor="image" error={errors.image?.message}>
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
          {image && /^https?:\/\//i.test(image) && (
            <Img
              src={image}
              alt="Preview"
              className="size-14 rounded-lg border"
            />
          )}
        </div>
      </div>

      <Field
        label="Short description"
        htmlFor="description"
        error={errors.description?.message}
      >
        <Textarea
          id="description"
          rows={3}
          aria-invalid={Boolean(errors.description)}
          {...register("description")}
        />
      </Field>

      <div className="flex justify-end">
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting || (isEdit && !isDirty)}
        >
          {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
          {isSubmitting ? "Saving..." : isEdit ? "Save changes" : "Add crop"}
        </Button>
      </div>
    </form>
  );
}

function ActiveBadge({ active }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent font-medium",
        active ? STATUS_STYLES.open : STATUS_STYLES.unpaid,
      )}
    >
      {active ? "Active" : "Inactive"}
    </Badge>
  );
}

export function AdminCrops() {
  const { status, data, message, reload } = useFetch("/api/admin/crops");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const crops = data?.crops ?? [];

  const openForm = (crop = null) => {
    setEditing(crop);
    setFormOpen(true);
  };

  const toggleActive = async (crop) => {
    setBusyId(crop._id);
    const result = await api.patch(`/api/crops/${crop._id}`, {
      isActive: !crop.isActive,
    });
    setBusyId(null);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(
      crop.isActive
        ? `${crop.name} is now inactive.`
        : `${crop.name} is now active.`,
    );
    reload();
  };

  const confirmDelete = async () => {
    setBusyId(deleting._id);
    const result = await api.del(`/api/crops/${deleting._id}`);
    setBusyId(null);
    setDeleting(null);

    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(result.message);
    reload();
  };

  const columns = useMemo(
    () => [
      {
        key: "crop",
        header: "Crop",
        mobile: "title",
        cell: (crop) => (
          <div className="flex min-w-[200px] items-center gap-3">
            <Img
              src={crop.image}
              alt=""
              className="size-12 shrink-0 rounded-lg"
            />
            <p className="font-medium">{crop.name}</p>
          </div>
        ),
      },
      { key: "category", header: "Category", cell: (crop) => crop.category },
      { key: "season", header: "Season", cell: (crop) => crop.season || "–" },
      {
        key: "status",
        header: "Status",
        cell: (crop) => <ActiveBadge active={crop.isActive} />,
      },
      {
        key: "actions",
        header: "",
        cell: (crop) => (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => openForm(crop)}>
              <Pencil className="size-4" /> Edit
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => toggleActive(crop)}
              disabled={busyId === crop._id}
            >
              <Power className="size-4" />{" "}
              {crop.isActive ? "Deactivate" : "Activate"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              onClick={() => setDeleting(crop)}
              aria-label={`Delete ${crop.name}`}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [busyId],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Crops"
        description="The master list that batches are created from."
        actions={
          <Button onClick={() => openForm()}>
            <Plus className="size-4" /> Add crop
          </Button>
        }
      />

      <ListView
        status={status}
        message={message}
        onRetry={reload}
        isEmpty={crops.length === 0}
        empty={
          <EmptyState
            icon={Sprout}
            title="No crops yet"
            text="Add the first crop so operators can create batches."
            action={<Button onClick={() => openForm()}>Add crop</Button>}
          />
        }
      >
        <DataTable columns={columns} rows={crops} />
      </ListView>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit crop" : "Add a crop"}</DialogTitle>
            <DialogDescription>Crop names must be unique.</DialogDescription>
          </DialogHeader>
          {formOpen && (
            <CropForm
              key={editing?._id ?? "new"}
              crop={editing}
              onDone={() => {
                setFormOpen(false);
                reload();
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && !busyId && setDeleting(null)}
        title="Delete this crop?"
        description={`${deleting?.name ?? "This crop"} will be removed. A crop that is used by a batch cannot be deleted, deactivate it instead.`}
        confirmLabel="Delete crop"
        destructive
        loading={Boolean(busyId)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
