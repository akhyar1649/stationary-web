"use client";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./mobile-navigation.module.css";
export function MobileNavigation({ links, pathname }: { links: string[][]; pathname: string }) {
  const id = useId();
  const scroll = useRef({ x: 0, y: 0 });
  const navigating = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const previousPath = useRef(pathname);
  useEffect(() => {
    const viewport = window.matchMedia("(min-width: 1280px)");
    const resize = () => {
      if (viewport.matches) dialog.current?.close();
    };
    viewport.addEventListener("change", resize);
    return () => viewport.removeEventListener("change", resize);
  }, []);
  useEffect(() => {
    if (previousPath.current !== pathname) {
      navigating.current = true;
      dialog.current?.close();
    }
    previousPath.current = pathname;
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = bodyOverflow;
    };
  }, [open]);
  return (
    <>
      <button
        ref={trigger}
        className={`icon-button ${styles.toggle}`}
        type="button"
        aria-label="Buka navigasi"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          scroll.current = { x: window.scrollX, y: window.scrollY };
          navigating.current = false;
          dialog.current?.showModal();
          setOpen(true);
          closeButton.current?.focus({ preventScroll: true });
          window.scrollTo({
            left: scroll.current.x,
            top: scroll.current.y,
            behavior: "instant",
          });
        }}
      >
        <Menu />
      </button>
      <dialog
        ref={dialog}
        id={id}
        className={styles.dialog}
        aria-label="Navigasi toko"
        onClose={() => {
          setOpen(false);
          const target = trigger.current?.getClientRects().length
            ? trigger.current
            : document.querySelector<HTMLElement>(".site-header .brand");
          target?.focus({ preventScroll: true });
          if (!navigating.current)
            window.scrollTo({ left: scroll.current.x, top: scroll.current.y, behavior: "instant" });
        }}
        onKeyDown={(e) => {
          if (e.key !== "Tab") return;
          const controls = Array.from(
            e.currentTarget.querySelectorAll<HTMLElement>("button, a[href]"),
          );
          const first = controls[0],
            last = controls.at(-1);
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last?.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first?.focus();
          }
        }}
      >
        <button
          ref={closeButton}
          type="button"
          className={`icon-button ${styles.close}`}
          aria-label="Tutup navigasi"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <nav className={styles.links} aria-label="Navigasi utama mobile">
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              prefetch={false}
              aria-current={
                pathname === href || pathname.startsWith(href + "/") ? "page" : undefined
              }
              onClick={() => {
                navigating.current = true;
                dialog.current?.close();
              }}
            >
              {label}
            </Link>
          ))}
        </nav>
      </dialog>
    </>
  );
}
