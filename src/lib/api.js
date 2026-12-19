import { authClient } from "@/lib/auth-client";

const BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

let cached = null;

const readExpiry = (token) => {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    return payload.exp * 1000;
  } catch {
    return 0;
  }
};

export const clearToken = () => {
  cached = null;
};

const getToken = async (forceFresh) => {
  if (!forceFresh && cached && cached.expiresAt - Date.now() > 60_000)
    return cached.token;

  const { data } = await authClient.token();
  if (!data?.token) {
    cached = null;
    return null;
  }
  cached = { token: data.token, expiresAt: readExpiry(data.token) };
  return cached.token;
};


const buildUrl = (path, query) => {
  const url = new URL(`${BASE_URL}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
};

const send = async (method, path, { body, query, auth }, forceFreshToken) => {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = await getToken(forceFreshToken);
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(buildUrl(path, query), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const json = await response.json().catch(() => null);
  return { response, json };
};

export const request = async (
  method,
  path,
  { body, query, auth = true } = {},
) => {
  try {
    let { response, json } = await send(
      method,
      path,
      { body, query, auth },
      false,
    );

    if (response.status === 401 && auth) {
      clearToken();
      ({ response, json } = await send(
        method,
        path,
        { body, query, auth },
        true,
      ));
    }

    if (response.ok && json?.success !== false) {
      return {
        ok: true,
        status: response.status,
        data: json?.data ?? null,
        message: json?.message ?? "",
      };
    }

    return {
      ok: false,
      status: response.status,
      data: null,
      message: json?.message || "Something went wrong. Please try again.",
      code: json?.code,
      errors: json?.errors,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      message:
        "Cannot reach the server. Please check your connection and try again.",
    };
  }
};

export const api = {
  get: (path, options) => request("GET", path, options),
  post: (path, body, options) => request("POST", path, { ...options, body }),
  patch: (path, body, options) => request("PATCH", path, { ...options, body }),
  del: (path, options) => request("DELETE", path, options),
};
