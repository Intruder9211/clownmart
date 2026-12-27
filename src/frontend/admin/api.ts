"use client";
import { useCallback, useEffect, useState } from "react";

export async function api<T = any>(path: string, method = "GET", body?: unknown): Promise<T> {
  const form = body instanceof FormData;
  const res = await fetch(`/api/admin${path}`, {
    method,
    headers: body && !form ? { "content-type": "application/json" } : undefined,
    body: form ? body : body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/login") window.location.href = "/admin/login";
  if (!res.ok) throw new Error(data.details?.[0] ? `${data.details[0].path.join(".")}: ${data.details[0].message}` : data.error || "Request failed");
  return data as T;
}

export function useData<T = any>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const reload = useCallback(() => {
    api<T>(path)
      .then((d) => (setData(d), setError("")))
      .catch((e) => setError(e.message));
  }, [path]);
  useEffect(reload, [reload]);
  return { data, error, reload };
}

export const rupees = (n: unknown) => `₹${Number(n ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
export const day = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
