"use client";
import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  BadgeCheck,
  CalendarDays,
  Camera,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Mail,
  MapPin,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Field, NativeSelect } from "@/components/shared/form-field";
import { RoleBadge } from "@/components/shared/role-badge";
import { useAuth } from "@/components/providers/auth-provider";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { DISTRICTS } from "@/lib/constants";
import { formatDate, initials } from "@/lib/format";
import { uploadImage } from "@/lib/upload";

const PHONE_PATTERN = /^01[3-9]\d{8}$/;
const FORM_FIELDS = ["name", "phone", "district", "address", "farmName"];

const toDefaults = (user) => ({
  name: user.name ?? "",
  phone: user.phone ?? "",
  district: user.district ?? "",
  address: user.address ?? "",
  farmName: user.farmName ?? "",
});

function buildSchema(isOperator) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(2, "Name must be between 2 and 80 characters.")
        .max(80, "Name must be between 2 and 80 characters."),
      phone: z
        .string()
        .trim()
        .refine(
          (value) => value === "" || PHONE_PATTERN.test(value),
          "Enter a valid mobile number (example: 01712345678).",
        ),
      district: z
        .string()
        .trim()
        .refine(
          (value) => value === "" || DISTRICTS.includes(value),
          "Please select a valid district.",
        ),
      address: z
        .string()
        .trim()
        .max(250, "Address can be at most 250 characters."),
      farmName: z.string().trim(),
    })
    .superRefine((values, ctx) => {
      if (!isOperator) return;
      const farmName = values.farmName ?? "";
      if (farmName.length < 2 || farmName.length > 100) {
        ctx.addIssue({
          code: "custom",
          path: ["farmName"],
          message: "Farm / group name must be between 2 and 100 characters.",
        });
      }
    });
}

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z
      .string()
      .min(1, "New password is required.")
      .min(6, "Password must be at least 6 characters.")
      .regex(/[A-Z]/, "Add at least one uppercase letter.")
      .regex(/[a-z]/, "Add at least one lowercase letter."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .superRefine((values, ctx) => {
    if (values.currentPassword && values.newPassword === values.currentPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["newPassword"],
        message: "New password must be different from your current password.",
      });
    }
    if (
      values.confirmPassword &&
      values.newPassword !== values.confirmPassword
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      });
    }
  });

function PasswordInput({
  id,
  label,
  error,
  hint,
  visible,
  onToggle,
  registration,
  className,
  ...inputProps
}) {
  return (
    <Field
      label={label}
      htmlFor={id}
      error={error}
      hint={hint}
      className={className}
    >
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={Boolean(error)}
          className="h-10 pr-11"
          {...inputProps}
          {...registration}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={
            visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`
          }
          className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground"
        >
          {visible ? (
            <EyeOff className="size-4" />
          ) : (
            <Eye className="size-4" />
          )}
        </button>
      </div>
    </Field>
  );
}

function PasswordForm() {
  const [showPassword, setShowPassword] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const toggleVisibility = (field) =>
    setShowPassword((current) => ({ ...current, [field]: !current[field] }));

  const onSubmit = async (values) => {
    const { error } = await authClient.changePassword({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
      revokeOtherSessions: false,
    });

    if (error) {
      if (error.code === "INVALID_PASSWORD") {
        setError("currentPassword", {
          type: "server",
          message: "Current password is incorrect.",
        });
        toast.error("Current password is incorrect.");
        return;
      }
      if (error.code === "CREDENTIAL_ACCOUNT_NOT_FOUND") {
        toast.error(
          "This account does not have a password yet. Password change is only available for email and password accounts.",
        );
        return;
      }
      toast.error(
        error.message || "Could not update your password. Please try again.",
      );
      return;
    }

    reset();
    setShowPassword({
      currentPassword: false,
      newPassword: false,
      confirmPassword: false,
    });
    toast.success("Password updated successfully.");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div>
        <h2 className="font-display text-lg font-bold">Change password</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Choose a new password. You will stay signed in on this device.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <PasswordInput
          id="currentPassword"
          label="Current password"
          error={errors.currentPassword?.message}
          visible={showPassword.currentPassword}
          onToggle={() => toggleVisibility("currentPassword")}
          registration={register("currentPassword")}
          autoComplete="current-password"
          placeholder="Enter your current password"
          className="sm:col-span-2"
        />

        <PasswordInput
          id="newPassword"
          label="New password"
          error={errors.newPassword?.message}
          hint="At least 6 characters with one uppercase and one lowercase letter."
          visible={showPassword.newPassword}
          onToggle={() => toggleVisibility("newPassword")}
          registration={register("newPassword")}
          autoComplete="new-password"
          placeholder="Create a new password"
        />

        <PasswordInput
          id="confirmPassword"
          label="Confirm new password"
          error={errors.confirmPassword?.message}
          visible={showPassword.confirmPassword}
          onToggle={() => toggleVisibility("confirmPassword")}
          registration={register("confirmPassword")}
          autoComplete="new-password"
          placeholder="Re-enter your new password"
        />
      </div>

      <div className="flex flex-col-reverse gap-2 border-t pt-6 sm:flex-row sm:justify-end">
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="gap-2"
        >
          {isSubmitting ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <KeyRound className="size-4" />
          )}
          {isSubmitting ? "Updating password..." : "Update password"}
        </Button>
      </div>
    </form>
  );
}

function ProfileForm({ user }) {
  const { refresh } = useAuth();
  const isOperator = user.role === "operator";

  const schema = useMemo(() => buildSchema(isOperator), [isOperator]);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: toDefaults(user),
  });

  const onSubmit = async (values) => {
    const payload = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      district: values.district,
      address: values.address.trim(),
    };
    if (isOperator) payload.farmName = values.farmName.trim();

    const result = await api.patch("/api/users/me", payload);

    if (!result.ok) {
      const fieldErrors = result.errors ?? {};
      let hasFieldErrors = false;
      for (const [field, message] of Object.entries(fieldErrors)) {
        if (FORM_FIELDS.includes(field)) {
          hasFieldErrors = true;
          setError(field, { type: "server", message });
        }
      }
      toast.error(
        hasFieldErrors
          ? result.message || "Please fix the highlighted fields."
          : fieldErrors.image ||
              result.message ||
              "Could not update your profile. Please try again.",
      );
      return;
    }

    const updated = result.data.user;
    reset(toDefaults(updated));
    await refresh();
    toast.success("Profile updated successfully.");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold">Personal details</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            This is how farmers and delivery updates will know you.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="name" error={errors.name?.message}>
            <Input
              id="name"
              autoComplete="name"
              placeholder="Your full name"
              aria-invalid={Boolean(errors.name)}
              className="h-10"
              {...register("name")}
            />
          </Field>

          <Field
            label="Email address"
            htmlFor="email"
            hint="Email is used for login and cannot be changed here."
          >
            <Input
              id="email"
              type="email"
              value={user.email}
              readOnly
              disabled
              className="h-10 bg-muted/50"
            />
          </Field>

          <Field
            label="Mobile number"
            htmlFor="phone"
            error={errors.phone?.message}
            hint="Bangladeshi mobile number, for example 01712345678."
          >
            <Input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="01712345678"
              aria-invalid={Boolean(errors.phone)}
              className="h-10"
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
              <option value="">Select your district</option>
              {DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
      </section>

      <section className="space-y-4 border-t pt-6">
        <div>
          <h2 className="font-display text-lg font-bold">Delivery address</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Optional. We pre-fill this when you place a pre-order.
          </p>
        </div>

        <Field
          label="Address"
          htmlFor="address"
          error={errors.address?.message}
        >
          <Textarea
            id="address"
            rows={3}
            autoComplete="street-address"
            placeholder="House, road, village or area"
            maxLength={250}
            aria-invalid={Boolean(errors.address)}
            {...register("address")}
          />
        </Field>
      </section>

      {isOperator && (
        <section className="space-y-4 border-t pt-6">
          <div>
            <h2 className="font-display text-lg font-bold">Farm details</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Shown to buyers on every harvest batch you list.
            </p>
          </div>

          <Field
            label="Farm / group name"
            htmlFor="farmName"
            error={errors.farmName?.message}
            hint="Between 2 and 100 characters."
          >
            <Input
              id="farmName"
              autoComplete="organization"
              placeholder="Example: Barind Mango Growers"
              aria-invalid={Boolean(errors.farmName)}
              className="h-10"
              {...register("farmName")}
            />
          </Field>
        </section>
      )}

      <div className="flex flex-col-reverse gap-2 border-t pt-6 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => reset(toDefaults(user))}
          disabled={isSubmitting || !isDirty}
        >
          Discard changes
        </Button>
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="gap-2"
        >
          {isSubmitting ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          Save changes
        </Button>
      </div>
    </form>
  );
}

export function ProfileView() {
  const { user, refresh } = useAuth();
  const [failedImageSrc, setFailedImageSrc] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileRef = useRef(null);

  if (!user) return null;

  const isOperator = user.role === "operator";
  const showImage = Boolean(user.image) && failedImageSrc !== user.image;

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploadingPhoto) return;

    setUploadingPhoto(true);
    try {
      const { url } = await uploadImage(file);
      const result = await api.patch("/api/users/me", { image: url });

      if (!result.ok) {
        toast.error(
          result.errors?.image ||
            result.message ||
            "Could not save your profile photo. Please try again.",
        );
        return;
      }

      await refresh();
      toast.success("Profile photo updated.");
    } catch (error) {
      toast.error(
        error?.message || "Could not upload the photo. Please try again.",
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="space-y-2">
        <p className="eyebrow">Account</p>
        <h1 className="heading-lg">Your profile</h1>
        <p className="max-w-2xl text-muted-foreground">
          Keep your contact details and delivery address up to date. Changes
          appear across KrishiHaat straight away.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="h-fit space-y-5 rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <Avatar className="size-20 border">
                {showImage && (
                  <AvatarImage
                    src={user.image}
                    alt={user.name}
                    onError={() => setFailedImageSrc(user.image)}
                  />
                )}
                <AvatarFallback className="bg-accent text-2xl font-semibold">
                  {initials(user.name)}
                </AvatarFallback>
              </Avatar>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploadingPhoto}
                aria-label="Change profile photo"
                className="absolute -right-1 -bottom-1 grid size-8 place-items-center rounded-full border bg-card text-foreground shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              >
                {uploadingPhoto ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <Camera className="size-4" />
                )}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handlePhotoChange}
              />
            </div>
            <p className="mt-4 font-display text-xl font-bold">{user.name}</p>
            <RoleBadge role={user.role} className="mt-2" />
            <p className="mt-3 text-xs text-muted-foreground">
              {uploadingPhoto
                ? "Uploading photo..."
                : "JPG, PNG, WEBP or GIF, up to 5 MB"}
            </p>
          </div>

          <dl className="space-y-3 border-t pt-5 text-sm">
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd className="break-all font-medium">{user.email}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">District</dt>
                <dd className="font-medium">{user.district || "Not set"}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Member since</dt>
                <dd className="font-medium">
                  {formatDate(user.createdAt) || "—"}
                </dd>
              </div>
            </div>
            {isOperator && (
              <div className="flex items-start gap-2.5">
                {user.isVerified ? (
                  <BadgeCheck className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    Operator status
                  </dt>
                  <dd className="font-medium">
                    {user.isVerified
                      ? "Verified farmer group"
                      : "Waiting for admin verification"}
                  </dd>
                </div>
              </div>
            )}
            {user.role === "user" && (
              <div className="flex items-start gap-2.5">
                <UserRound className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    Account type
                  </dt>
                  <dd className="font-medium">Buyer</dd>
                </div>
              </div>
            )}
          </dl>

          <p className="rounded-xl bg-muted/60 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
            Your email is used to sign in to KrishiHaat and cannot be changed
            from this page.
          </p>
        </aside>

        <div className="space-y-6">
          <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
            {user.role === "admin" && (
              <p className="mb-6 rounded-xl border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
                You are signed in as an administrator. Your name and contact
                details are shown on your account.
              </p>
            )}
            <ProfileForm key={user._id} user={user} />
          </section>

          <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
            <PasswordForm />
          </section>
        </div>
      </div>
    </div>
  );
}
