"use client";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export type TurnstileEvent = "ready" | "error" | "expired" | "script-error";

export interface TurnstileHandle {
  /** Asks Cloudflare for a new token. No-op before the widget has mounted. */
  reset: () => void;
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

export default function TurnstileWidget({
  onToken,
  onEvent,
  ref,
}: {
  onToken: (token: string | null) => void;
  onEvent?: (event: TurnstileEvent) => void;
  ref?: Ref<TurnstileHandle>;
}) {
  const el = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const tokenCb = useRef(onToken);
  const eventCb = useRef(onEvent);
  useEffect(() => {
    tokenCb.current = onToken;
    eventCb.current = onEvent;
  });

  useImperativeHandle(ref, () => ({
    reset() {
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
    },
  }), []);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !el.current) return;
    let cancelled = false;

    function mount() {
      if (cancelled || !el.current || !window.turnstile || widgetId.current) return;
      widgetId.current = window.turnstile.render(el.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (t: string) => {
          tokenCb.current(t);
          eventCb.current?.("ready");
        },
        theme: "light",
        size: "flexible",
        appearance: "interaction-only",
        "expired-callback": () => {
          tokenCb.current(null);
          eventCb.current?.("expired");
        },
        "error-callback": () => {
          tokenCb.current(null);
          eventCb.current?.("error");
          // Returning true tells Turnstile the error was handled, so it does not throw.
          return true;
        },
      });
    }
    function scriptFailed() {
      if (!cancelled) eventCb.current?.("script-error");
    }

    let script: HTMLScriptElement | null = null;
    if (window.turnstile) mount();
    else {
      script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
      if (!script) {
        script = document.createElement("script");
        script.src = SCRIPT_SRC;
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", mount);
      script.addEventListener("error", scriptFailed);
    }
    return () => {
      cancelled = true;
      script?.removeEventListener("load", mount);
      script?.removeEventListener("error", scriptFailed);
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = undefined;
    };
  }, []);

  return <div ref={el} />;
}
