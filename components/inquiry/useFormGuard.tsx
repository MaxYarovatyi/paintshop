"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { getFormToken } from "@/lib/actions/formToken";
import { CONTACT_EMAIL, FORM_PREPARING, FORM_VERIFICATION_FAILED } from "@/lib/brand";
import TurnstileWidget, {
  TURNSTILE_SITE_KEY,
  type TurnstileEvent,
  type TurnstileHandle,
} from "./TurnstileWidget";

/** How long the form waits for a Turnstile token before offering the email fallback. */
const TOKEN_TIMEOUT_MS = 10_000;

type TurnstileStatus = "loading" | "ready" | "error" | "expired";

/**
 * Anti-spam prerequisites shared by the inquiry forms: the signed form token and the
 * Turnstile token. Tracks their state so the form can explain itself instead of showing
 * a dead button.
 */
export function useFormGuard() {
  const [formToken, setFormToken] = useState("");
  const [formTokenFailed, setFormTokenFailed] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [status, setStatus] = useState<TurnstileStatus>(TURNSTILE_SITE_KEY ? "loading" : "error");
  const widget = useRef<TurnstileHandle>(null);
  const retried = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const armTimer = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setStatus((s) => (s === "ready" ? s : "error"));
    }, TOKEN_TIMEOUT_MS);
  }, []);

  useEffect(() => {
    getFormToken()
      .then(setFormToken)
      .catch(() => setFormTokenFailed(true));

    if (!TURNSTILE_SITE_KEY) {
      if (process.env.NODE_ENV === "development") {
        console.warn("NEXT_PUBLIC_TURNSTILE_SITE_KEY is not set; the inquiry form shows the email fallback.");
      }
      return;
    }
    armTimer();
    return () => clearTimeout(timer.current);
  }, [armTimer]);

  const onEvent = useCallback(
    (event: TurnstileEvent) => {
      switch (event) {
        case "ready":
          clearTimeout(timer.current);
          setStatus("ready");
          break;
        case "expired":
          // Tokens expire after a few minutes on an open page. Ask for a new one.
          setStatus("expired");
          widget.current?.reset();
          armTimer();
          break;
        case "error":
          if (!retried.current) {
            retried.current = true;
            setStatus("loading");
            widget.current?.reset();
            armTimer();
          } else {
            clearTimeout(timer.current);
            setStatus("error");
          }
          break;
        case "script-error":
          clearTimeout(timer.current);
          setStatus("error");
          break;
      }
    },
    [armTimer],
  );

  const ready = Boolean(formToken && turnstileToken);
  const failed = !ready && (formTokenFailed || status === "error");

  return {
    formToken,
    turnstileToken,
    ready,
    failed,
    preparing: !ready && !failed,
    widget: <TurnstileWidget ref={widget} onToken={setTurnstileToken} onEvent={onEvent} />,
  };
}

/** Line under the submit button: a muted note while loading, the email fallback on failure. */
export function FormGuardNote({ preparing, failed }: { preparing: boolean; failed: boolean }) {
  if (failed) {
    return (
      <p role="alert" className="text-caption text-ink-muted">
        {FORM_VERIFICATION_FAILED}{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4 hover:text-ink">
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    );
  }
  if (preparing) {
    return <p className="text-caption text-ink-muted">{FORM_PREPARING}</p>;
  }
  return null;
}
