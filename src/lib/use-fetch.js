"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

const ERROR_FALLBACK = "Something went wrong.";
const INITIAL_STATE = { status: "loading", data: null, error: "" };

export function useFetch(source, options = {}) {
  const [state, setState] = useState(INITIAL_STATE);
  const [attempt, setAttempt] = useState(0);

  const isUrl = typeof source === "string";
  const auth = isUrl ? (options?.auth ?? true) : true;
  const enabled = isUrl ? (options?.enabled ?? true) : true;
  const query = isUrl ? options?.query : undefined;
  const queryKey = query ? JSON.stringify(query) : "";
  const loaderKey = Array.isArray(options) ? options.join("|") : "";

  useEffect(() => {
    if (!enabled) return;

    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((previous) => ({ ...previous, status: "loading", error: "" }));

    Promise.resolve()
      .then(() => {
        if (!isUrl) return source({ api });
        return api.get(source, { auth, query }).then((result) => {
          if (!result.ok) throw new Error(result.message || ERROR_FALLBACK);
          return result.data;
        });
      })
      .then((data) => {
        if (!active) return;
        setState({ status: "ready", data, error: "" });
      })
      .catch((error) => {
        if (!active) return;
        setState({
          status: "error",
          data: null,
          error: error?.message || ERROR_FALLBACK,
        });
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, auth, enabled, attempt, queryKey, loaderKey]);

  const refetch = useCallback(() => setAttempt((value) => value + 1), []);

  return {
    ...state,
    message: state.error,
    loading: state.status === "loading",
    refetch,
    reload: refetch,
  };
}
