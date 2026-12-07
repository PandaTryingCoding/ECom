"use client";

import { useSyncExternalStore } from "react";

const EVENT = "janaya-local";
const cache = new Map<string, { raw: string | null; value: unknown }>();

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const raw = localStorage.getItem(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = fallback;
  try {
    if (raw) value = JSON.parse(raw) as T;
  } catch {
    value = fallback;
  }
  cache.set(key, { raw, value });
  return value;
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function useLocal<T>(key: string, fallback: T) {
  return useSyncExternalStore(
    subscribe,
    () => read(key, fallback),
    () => fallback,
  );
}

const WISHLIST = "janaya-wishlist";
const PINCODE = "janaya-pincode";
const RECENT = "janaya-recent";
const EMPTY: string[] = [];

export function useWishlist() {
  return useLocal<string[]>(WISHLIST, EMPTY);
}

export function toggleWishlist(slug: string) {
  const current = read<string[]>(WISHLIST, EMPTY);
  const next = current.includes(slug)
    ? current.filter((item) => item !== slug)
    : [slug, ...current];
  write(WISHLIST, next);
  return next.includes(slug);
}

export function usePincode() {
  return useLocal<string>(PINCODE, "");
}

export function savePincode(pincode: string) {
  write(PINCODE, pincode);
}

export function useRecentlyViewed() {
  return useLocal<string[]>(RECENT, EMPTY);
}

export function rememberViewed(slug: string) {
  const current = read<string[]>(RECENT, EMPTY).filter((item) => item !== slug);
  write(RECENT, [slug, ...current].slice(0, 12));
}
