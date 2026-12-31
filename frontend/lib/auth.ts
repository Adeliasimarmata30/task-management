import { useSyncExternalStore } from "react";

const TOKEN_KEY = "token";
const NAME_KEY = "userName";
const EVENT = "auth-change";

export function getToken() {
  return typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY);
}

function getName() {
  return typeof window === "undefined" ? null : localStorage.getItem(NAME_KEY);
}

export function setSession(token: string | null, name?: string) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
    if (name) localStorage.setItem(NAME_KEY, name);
  } else {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(NAME_KEY);
  }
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

export function useUserName() {
  return useSyncExternalStore(subscribe, getName, () => null);
}

const noopSubscribe = () => () => {};

export function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
