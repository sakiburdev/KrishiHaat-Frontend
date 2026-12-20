"use client";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchX, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BatchCard } from "@/components/batch/batch-card";
import { BatchFilters } from "@/components/batch/batch-filters";
import { BatchGridSkeleton } from "@/components/batch/batch-card-skeleton";
import { Pagination } from "@/components/batch/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { api } from "@/lib/api";

const PAGE_SIZE = 9;

export function BatchesView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const district = searchParams.get("district") ?? "";
  const sort = searchParams.get("sort") ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number(searchParams.get("limit")) || PAGE_SIZE),
  );

  const [state, setState] = useState({
    status: "loading",
    data: null,
    message: "",
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((previous) => ({ ...previous, status: "loading" }));

    api
      .get("/api/batches", {
        auth: false,
        query: { search, category, district, sort, page, limit },
      })
      .then((result) => {
        if (!active) return;
        setState(
          result.ok
            ? { status: "ready", data: result.data, message: "" }
            : { status: "error", data: null, message: result.message },
        );
      });

    return () => {
      active = false;
    };
  }, [search, category, district, sort, page, limit, attempt]);

  const update = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      if (!("page" in updates)) next.delete("page");
      const query = next.toString();
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [searchParams, pathname, router],
  );

  const clearAll = () => {
    const next = new URLSearchParams();
    if (searchParams.get("limit")) next.set("limit", searchParams.get("limit"));
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const goToPage = (nextPage) => {
    update({ page: nextPage > 1 ? String(nextPage) : "" });
    document
      .getElementById("results")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const data = state.data;
  const from = data && data.total > 0 ? (data.page - 1) * limit + 1 : 0;
  const to = data ? Math.min(data.page * limit, data.total) : 0;
  const filtered = Boolean(search || category || district || sort);

  return (
    <div className="space-y-8">
      <BatchFilters
        values={{ search, category, district, sort }}
        onChange={update}
        onClear={clearAll}
      />

      <div id="results" className="scroll-mt-24 space-y-8">
        {state.status === "loading" && (
          <BatchGridSkeleton count={limit > 9 ? 9 : limit} />
        )}

        {state.status === "error" && (
          <EmptyState
            icon={TriangleAlert}
            title="We could not load the batches"
            text={state.message}
            action={
              <Button onClick={() => setAttempt((value) => value + 1)}>
                Try again
              </Button>
            }
          />
        )}

        {state.status === "ready" && data.batches.length === 0 && (
          <EmptyState
            icon={SearchX}
            title="No harvest matches your search"
            text="Try a different word, or remove a filter to see more batches."
            action={
              filtered && <Button onClick={clearAll}>Clear all filters</Button>
            }
          />
        )}

        {state.status === "ready" && data.batches.length > 0 && (
          <>
            <p className="text-sm text-muted-foreground">
              Showing {from}–{to} of {data.total}{" "}
              {data.total === 1 ? "batch" : "batches"}
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.batches.map((batch, index) => (
                <BatchCard key={batch._id} batch={batch} index={index} />
              ))}
            </div>
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onChange={goToPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
