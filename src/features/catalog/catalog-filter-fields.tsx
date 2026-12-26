"use client";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
export type Filters = { q: string; category: string; availability: string; sort: string };
export function CatalogFilterFields({
  categories,
  filters,
  update,
}: {
  categories: string[];
  filters: Filters;
  update: (key: keyof Filters, value: string) => void;
}) {
  const id = useId();
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const position = useCallback(() => {
    const element = panel.current,
      button = trigger.current;
    if (!element || !button || !element.matches(":popover-open")) return;
    const rect = button.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      element.hidePopover();
      return;
    }
    const width = Math.min(360, window.innerWidth - 32);
    const below = window.innerHeight - rect.bottom - 24;
    const above = rect.top - 24;
    const useBelow = below >= 160 || below >= above;
    const top = useBelow
      ? Math.max(16, rect.bottom + 8)
      : Math.max(16, rect.top - 8 - Math.min(element.scrollHeight, Math.max(0, above)));
    const maxHeight = Math.max(0, useBelow ? window.innerHeight - top - 16 : above);
    element.style.setProperty(
      "--filter-left",
      `${Math.max(16, Math.min(rect.right - width, window.innerWidth - width - 16))}px`,
    );
    element.style.setProperty("--filter-top", `${top}px`);
    element.style.setProperty("--filter-max-height", `${maxHeight}px`);
  }, []);
  useEffect(() => {
    const viewport = window.matchMedia("(max-width: 767px)");
    const resize = () => {
      if (!viewport.matches && panel.current?.matches(":popover-open")) panel.current.hidePopover();
      setMobile(viewport.matches);
    };
    resize();
    viewport.addEventListener("change", resize);
    return () => viewport.removeEventListener("change", resize);
  }, []);
  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, { passive: true });
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position);
    };
  }, [open, position]);
  const count = [filters.category, filters.availability, filters.sort].filter(Boolean).length;
  return (
    <div className="catalog-filter-control">
      <button
        ref={trigger}
        type="button"
        className="button secondary catalog-filter-toggle"
        popoverTarget={id}
        disabled={!mobile}
        aria-expanded={open}
        aria-controls={id}
      >
        <SlidersHorizontal size={16} />
        Filter & urutkan
        {count > 0 && (
          <span className="filter-count" aria-label={`${count} pilihan aktif`}>
            {count}
          </span>
        )}
      </button>
      <div
        ref={panel}
        id={id}
        className="catalog-filter-fields"
        role="group"
        aria-label="Filter dan urutan"
        popover={mobile ? "auto" : undefined}
        onToggle={(event) => {
          const shown = (event.nativeEvent as ToggleEvent).newState === "open";
          setOpen(shown);
          if (shown) {
            position();
            panel.current?.querySelector("select")?.focus({ preventScroll: true });
          }
        }}
      >
        <label htmlFor={id + "-category"}>
          Kategori
          <select
            id={id + "-category"}
            name="category"
            value={filters.category}
            onChange={(e) => update("category", e.target.value)}
          >
            <option value="">Semua kategori</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label htmlFor={id + "-availability"}>
          Ketersediaan
          <select
            id={id + "-availability"}
            name="availability"
            value={filters.availability}
            onChange={(e) => update("availability", e.target.value)}
          >
            <option value="">Semua stok</option>
            <option value="available">Tersedia</option>
            <option value="empty">Habis</option>
          </select>
        </label>
        <label htmlFor={id + "-sort"}>
          Urutkan
          <select
            id={id + "-sort"}
            name="sort"
            value={filters.sort}
            onChange={(e) => update("sort", e.target.value)}
          >
            <option value="">Terbaru</option>
            <option value="price-asc">Harga termurah</option>
            <option value="price-desc">Harga termahal</option>
            <option value="name">Nama A–Z</option>
          </select>
        </label>
      </div>
    </div>
  );
}
