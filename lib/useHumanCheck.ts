"use client";

import { useCallback, useEffect, useRef } from "react";

type Turnstile = {
  render: (box: HTMLElement, options: Record<string, unknown>) => string;
  remove: (widget: string) => void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let loading: Promise<Turnstile | null> | null = null;

export function loadHumanCheck() {
  loading ??= new Promise((resolve) => {
    const script = document.createElement("script");
    const finish = () => {
      clearTimeout(timer);
      if (!window.turnstile) {
        script.remove();
        loading = null;
      }
      resolve(window.turnstile ?? null);
    };
    const timer = setTimeout(finish, 10_000);
    script.src = SCRIPT;
    script.async = true;
    script.onload = finish;
    script.onerror = finish;
    document.head.append(script);
  });
  return loading;
}

export function useHumanCheck() {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);

  const clear = useCallback(() => {
    if (widget.current) window.turnstile?.remove(widget.current);
    widget.current = null;
  }, []);

  useEffect(() => clear, [clear]);

  const getToken = useCallback(async () => {
    const turnstile = await loadHumanCheck();
    const target = box.current;
    if (!turnstile || !target) return null;

    clear();
    const token = await new Promise<string | null>((resolve) => {
      const fail = () => {
        resolve(null);
        return true;
      };
      widget.current = turnstile.render(target, {
        sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
        action: "vote",
        appearance: "interaction-only",
        theme: "dark",
        size: "flexible",
        retry: "never",
        callback: resolve,
        "error-callback": fail,
        "timeout-callback": fail,
        "unsupported-callback": fail,
      });
    }).catch(() => null);
    clear();
    return token;
  }, [clear]);

  return { box, getToken };
}
