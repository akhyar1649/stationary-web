"use client";
import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
export type Save = (type: string, data?: unknown, id?: string) => Promise<boolean>;
export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const show = (e: Event) => {
      setError((e as CustomEvent<string>).detail);
      body.current?.scrollTo({ top: 0 });
    };
    window.addEventListener("demo-error", show);
    return () => window.removeEventListener("demo-error", show);
  }, []);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className={wide ? "admin-modal admin-modal-wide" : "admin-modal"}
      onCancel={onClose}
      aria-labelledby={titleId}
    >
      <div className="modal-heading">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-button" aria-label="Tutup dialog" onClick={onClose}>
          <X />
        </button>
      </div>
      <div className="modal-body" ref={body}>
        {error && (
          <p className="notice warning" role="alert">
            {error}
          </p>
        )}
        {children}
      </div>
    </dialog>
  );
}
export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="field">
      {label}
      {children}
    </label>
  );
}
export function Submit({
  children = "Simpan perubahan",
  disabled,
}: { children?: React.ReactNode; disabled?: boolean }) {
  return (
    <button className="button primary" type="submit" disabled={disabled}>
      {children}
    </button>
  );
}
