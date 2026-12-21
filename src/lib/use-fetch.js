"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

export function useFetch(loader, deps = []) {
  const [state, setState] = useState({
    status: "loading",
    data: null,
    error: null,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((previous) => ({ ...previous, status: "loading", error: null }));

    Promise.resolve()
      .then(() => loader({ api }))
      .then((data) => {
        if (!active) return;
        setState({ status: "ready", data, error: null });
      })
      .catch((error) => {
        if (!active) return;
        setState({
          status: "error",
          data: null,
          error: error?.message || "Something went wrong.",
        });
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const refetch = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  return { ...state, loading: state.status === "loading", refetch };
}
