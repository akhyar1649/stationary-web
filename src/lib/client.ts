"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export class RequestError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "RequestError";
  }
}
export async function request<T>(path: string, body?: unknown): Promise<T> {
  const multipart = body instanceof FormData;
  const res = await fetch("/api/demo/" + path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined || multipart ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : multipart ? body : JSON.stringify(body),
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event("demo-session-expired"));
    throw new RequestError(data.error || "Permintaan gagal.", res.status);
  }
  return data;
}
export function announce() {
  window.dispatchEvent(new Event("demo-change"));
  const c = new BroadcastChannel("stationary-demo");
  c.postMessage("changed");
  c.close();
}
export async function action(type: string, data?: unknown, id?: string) {
  await request("action", { type, data, id });
  announce();
}
export function DemoSync() {
  const router = useRouter();
  useEffect(() => {
    const refresh = () => router.refresh();
    const c = new BroadcastChannel("stationary-demo");
    c.onmessage = refresh;
    window.addEventListener("demo-change", refresh);
    return () => {
      c.close();
      window.removeEventListener("demo-change", refresh);
    };
  }, [router]);
  return null;
}
