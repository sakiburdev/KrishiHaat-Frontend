"use client";
import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/shared/form-field";
import { CROP_CATEGORIES, DISTRICTS, SORT_OPTIONS } from "@/lib/constants";

export function BatchFilters({ values, onChange, onClear }) {
  const [text, setText] = useState(values.search);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(values.search);
  }, [values.search]);

  useEffect(() => {
    if (text.trim() === values.search) return;
    const timer = setTimeout(() => onChange({ search: text.trim() }), 400);
    return () => clearTimeout(timer);
  }, [text, values.search, onChange]);

  const hasFilters = Boolean(
    values.search || values.category || values.district || values.sort,
  );

  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Search by title or crop"
            aria-label="Search batches"
            className="pl-10"
          />
        </div>

        <NativeSelect
          aria-label="Crop category"
          value={values.category}
          onChange={(event) => onChange({ category: event.target.value })}
        >
          <option value="">All categories</option>
          {CROP_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </NativeSelect>

        <NativeSelect
          aria-label="District"
          value={values.district}
          onChange={(event) => onChange({ district: event.target.value })}
        >
          <option value="">All districts</option>
          {DISTRICTS.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </NativeSelect>

        <NativeSelect
          aria-label="Sort batches"
          value={values.sort}
          onChange={(event) => onChange({ sort: event.target.value })}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>

        <Button
          variant="ghost"
          onClick={onClear}
          disabled={!hasFilters}
          className="md:col-span-2 lg:col-span-1"
        >
          <X className="size-4" /> Clear
        </Button>
      </div>
    </div>
  );
}
