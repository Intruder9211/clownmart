import { AppError } from "../http";

export function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new AppError(`${name} is not set in .env`, 503);
  return value;
}

export const configured = (...names: string[]) => names.every((n) => !!process.env[n]);

export async function call<T = any>(service: string, url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(20_000) });
  const text = await res.text();
  if (!res.ok) {
    console.error(service, res.status, text.slice(0, 500));
    throw new AppError(`${service} request failed (${res.status})`, 502);
  }
  return (text ? JSON.parse(text) : {}) as T;
}
