const IMGBB_ENDPOINT = "https://api.imgbb.com/1/upload";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const readError = (payload) => {
  if (!payload) return "";
  if (typeof payload.error === "string") return payload.error;
  if (payload.error?.message) return payload.error.message;
  return "";
};

export async function uploadImage(file) {
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Please choose an image file.");
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Please choose a JPG, PNG, WEBP or GIF image.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!key) {
    throw new Error(
      "Image upload is not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to the client environment.",
    );
  }

  const body = new FormData();
  body.append("image", file);

  let response;
  try {
    response = await fetch(`${IMGBB_ENDPOINT}?key=${encodeURIComponent(key)}`, {
      method: "POST",
      body,
    });
  } catch {
    throw new Error(
      "Could not reach the image upload service. Please try again.",
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success || !payload?.data?.display_url) {
    throw new Error(
      readError(payload) ||
        "Image upload failed. Please try a different photo.",
    );
  }

  return {
    url: payload.data.display_url,
    deleteUrl: payload.data.delete_url ?? null,
  };
}
