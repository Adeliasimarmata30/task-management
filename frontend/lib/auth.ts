import { useSyncExternalStore } from "react";

const KEY = "token";
const EVENT = "token-change";

export function getToken() {
  return typeof window === "undefined" ? null : localStorage.getItem(KEY);
}

export function setToken(value: string | null) {
  if (value) localStorage.setItem(KEY, value);
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

export function useToken() {
  return useSyncExternalStore(subscribe, getToken, () => null);
}

const noopSubscribe = () => () => {};

export function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
