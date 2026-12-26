"use client";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CatalogFilterFields, type Filters } from "./catalog-filter-fields";
export function CatalogFilters({ categories }: { categories: string[] }) {
  const searchId = useId();
  const params = useSearchParams();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const read = (): Filters => ({
    q: params.get("q") || "",
    category: params.get("category") || "",
    availability: params.get("availability") || "",
    sort: params.get("sort") || "",
  });
  const [filters, setFilters] = useState(read);
  const latest = useRef(filters);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    if (pending || timer.current) return;
    const next = {
      q: params.get("q") || "",
      category: params.get("category") || "",
      availability: params.get("availability") || "",
      sort: params.get("sort") || "",
    };
    if (
      Object.keys(next).every(
        (key) => next[key as keyof Filters] === latest.current[key as keyof Filters],
      )
    )
      return;
    latest.current = next;
    setFilters(next);
  }, [params, pending]);
  useEffect(() => {
    const restore = () => {
      clearTimeout(timer.current);
      timer.current = undefined;
      const restored = new URLSearchParams(window.location.search);
      const next = {
        q: restored.get("q") || "",
        category: restored.get("category") || "",
        availability: restored.get("availability") || "",
        sort: restored.get("sort") || "",
      };
      latest.current = next;
      setFilters(next);
    };
    window.addEventListener("popstate", restore);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("popstate", restore);
    };
  }, []);
  function navigate(next: Filters) {
    clearTimeout(timer.current);
    timer.current = undefined;
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) if (value) search.set(key, value);
    startTransition(() =>
      router.push("/produk" + (search.size ? "?" + search : ""), { scroll: false }),
    );
  }
  function update(key: keyof Filters, value: string) {
    const next = { ...latest.current, [key]: value };
    latest.current = next;
    setFilters(next);
    clearTimeout(timer.current);
    if (key === "q") timer.current = setTimeout(() => navigate(latest.current), 350);
    else navigate(next);
  }
  return (
    <form
      className="catalog-toolbar"
      aria-label="Filter katalog"
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        navigate(latest.current);
      }}
    >
      <label className="catalog-search" htmlFor={searchId}>
        Cari produk
        <input
          id={searchId}
          name="q"
          placeholder="Nama produk…"
          value={filters.q}
          onChange={(e) => update("q", e.target.value)}
        />
      </label>
      <CatalogFilterFields categories={categories} filters={filters} update={update} />
      <button
        className="text-button reset-link"
        type="button"
        onClick={() => {
          const next = { q: "", category: "", availability: "", sort: "" };
          latest.current = next;
          setFilters(next);
          navigate(next);
        }}
      >
        Reset
      </button>
      <span className="filter-status" role="status">
        {pending ? "Memperbarui hasil…" : ""}
      </span>
    </form>
  );
}
