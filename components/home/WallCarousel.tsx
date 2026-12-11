"use client";
import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import type { WallGeometry } from "@/lib/wall";

type Slide = { key: string; w: number; ratio: number; node: ReactNode };

const STEP_MS = 5000;

function useMedia(query: string, serverValue: boolean) {
  const subscribe = useCallback(
    (cb: () => void) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => serverValue);
}

function subscribeVisibility(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

/**
 * Home carousel: shows 1, 2 or 3 works (phone, tablet, desktop), centred, and steps one work
 * every few seconds. No manual scrolling. Pauses on hover, keyboard focus, a hidden tab or the
 * Pause button; stays still when the visitor prefers reduced motion.
 */
export default function WallCarousel({
  slides,
  clones,
  geometry,
}: {
  slides: Slide[];
  clones: Slide[];
  geometry: WallGeometry;
}) {
  const count = slides.length;
  const [k, setK] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);

  const reduced = useMedia("(prefers-reduced-motion: reduce)", false);
  const tablet = useMedia("(min-width: 768px)", true);
  const desktop = useMedia("(min-width: 1024px)", true);
  const hidden = useSyncExternalStore(subscribeVisibility, () => document.hidden, () => false);

  const visible = desktop ? 3 : tablet ? 2 : 1;
  const canMove = count > visible;
  const playing = userPlaying ?? !reduced;
  const running = canMove && playing && !hovered && !focused && !hidden;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => {
      // Without motion there is no transition to wait for, so wrap at once.
      setK((i) => (reduced ? (i + 1) % count : Math.min(i + 1, count)));
    }, STEP_MS);
    return () => window.clearTimeout(t);
  }, [running, k, reduced, count]);

  // After sliding onto the copies of the first works, jump back to the originals unseen.
  useEffect(() => {
    if (!jumping) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setJumping(false)));
    return () => cancelAnimationFrame(id);
  }, [jumping]);

  function onTransitionEnd(e: React.TransitionEvent) {
    if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
    if (k >= count) {
      setJumping(true);
      setK(0);
    }
  }

  const all = [...slides, ...clones];
  const trackStyle = {
    "--k": k,
    "--pre": geometry.pre[k],
    "--win1": geometry.win[0][k],
    "--win2": geometry.win[1][k],
    "--win3": geometry.win[2][k],
    "--h1": geometry.tall[0][k],
    "--h2": geometry.tall[1][k],
    "--h3": geometry.tall[2][k],
    "--g1": Math.min(1, count) - 1,
    "--g2": Math.min(2, count) - 1,
    "--g3": Math.min(3, count) - 1,
  } as React.CSSProperties;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Works"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className={`wall ${jumping ? "is-jumping" : ""}`}>
        <ul id="wall-track" className="wall-track" style={trackStyle} onTransitionEnd={onTransitionEnd}>
          {all.map((s, i) => {
            const copy = i >= count;
            return (
              <li
                key={s.key}
                className="wall-item"
                data-o={i - k}
                aria-hidden={copy || undefined}
                inert={copy || undefined}
                // Tabbing to a work that is out of view brings it into view.
                onFocus={copy ? undefined : () => setK(i)}
                style={{ "--w": s.w, "--ratio": s.ratio } as React.CSSProperties}
              >
                <div className="wall-enter" style={{ "--i": i } as React.CSSProperties}>
                  {s.node}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {canMove && (
        <div className="mt-2 flex justify-center">
          <button
            type="button"
            aria-controls="wall-track"
            onClick={() => setUserPlaying(!playing)}
            className="inline-flex min-h-11 items-center px-3 text-caption text-ink-muted hover:text-ink"
          >
            {playing ? "Pause" : "Play"}
          </button>
        </div>
      )}
    </div>
  );
}
