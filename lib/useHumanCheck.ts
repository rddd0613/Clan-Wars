"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Turnstile = {
  render: (box: HTMLElement, options: Record<string, unknown>) => string;
  remove: (widget: string) => void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const TOKEN_LASTS = 4 * 60 * 1000;
const GIVE_UP_AFTER = 20_000;
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let loading: Promise<Turnstile | null> | null = null;

function loadScript() {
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
  const check = useRef<Promise<string | null> | null>(null);
  const expiresAt = useRef(Infinity);
  const [needsTap, setNeedsTap] = useState(false);

  const removeWidget = useCallback(() => {
    if (widget.current) window.turnstile?.remove(widget.current);
    widget.current = null;
  }, []);

  useEffect(() => removeWidget, [removeWidget]);

  const run = useCallback(async () => {
    const turnstile = await loadScript();
    const target = box.current;
    if (!turnstile || !target) return null;

    let giveUp: ReturnType<typeof setTimeout> | undefined;
    const token = await new Promise<string | null>((resolve) => {
      const fail = () => {
        resolve(null);
        return true;
      };
      giveUp = setTimeout(fail, GIVE_UP_AFTER);
      widget.current = turnstile.render(target, {
        sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
        action: "vote",
        appearance: "interaction-only",
        theme: "dark",
        size: "flexible",
        retry: "never",
        callback: resolve,
        "before-interactive-callback": () => {
          clearTimeout(giveUp);
          setNeedsTap(true);
        },
        "after-interactive-callback": () => setNeedsTap(false),
        "error-callback": fail,
        "timeout-callback": fail,
        "unsupported-callback": fail,
      });
    }).catch(() => null);

    clearTimeout(giveUp);
    setNeedsTap(false);
    removeWidget();
    expiresAt.current = performance.now() + TOKEN_LASTS;
    return token;
  }, [removeWidget]);

  const prepare = useCallback(() => {
    if (check.current && performance.now() < expiresAt.current) return check.current;

    expiresAt.current = Infinity;
    const current = run();
    check.current = current;
    current.then((token) => {
      if (!token && check.current === current) check.current = null;
    });
    return current;
  }, [run]);

  const getToken = useCallback(async () => {
    const token = await prepare();
    check.current = null;
    return token;
  }, [prepare]);

  return { box, needsTap, prepare, getToken };
}
