"use client";
import { useState, useSyncExternalStore } from "react";
import {
  CheckIcon,
  FacebookIcon,
  LinkIcon,
  PinterestIcon,
  ShareIcon,
  TelegramIcon,
  WhatsAppIcon,
} from "../icons/ShareIcons";

const buttonClass =
  "w-11 h-11 flex items-center justify-center border border-canvas-border text-ink-muted hover:border-ink hover:text-ink transition-colors";

/** True on touch devices whose browser has the system share sheet. False on the server. */
function useNativeShare(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches,
    () => false,
  );
}

export default function ShareButtons({
  url,
  title,
  imageUrl,
  description,
}: {
  url: string;
  title: string;
  /** Absolute URL of the main photo. Pinterest needs one; without it the Pinterest link is left out. */
  imageUrl?: string;
  description: string;
}) {
  const [copied, setCopied] = useState(false);
  const canShare = useNativeShare();
  // If the share sheet fails (not when the visitor closes it), fall back to the icons.
  const [shareFailed, setShareFailed] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard refused (permissions or an insecure context); nothing else to do.
    }
  }

  async function handleNativeShare() {
    try {
      await navigator.share({ title, text: description, url });
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) setShareFailed(true);
    }
  }

  if (canShare && !shareFailed) {
    return (
      <button type="button" onClick={handleNativeShare}
        className="inline-flex min-h-11 items-center gap-2 border border-canvas-border px-4 text-ink-muted hover:border-ink hover:text-ink transition-colors">
        <ShareIcon className="w-4 h-4" />
        Share
      </button>
    );
  }

  const u = encodeURIComponent(url);
  const links = [
    { label: "Telegram", href: `https://t.me/share/url?url=${u}&text=${encodeURIComponent(title)}`, Icon: TelegramIcon },
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`, Icon: WhatsAppIcon },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, Icon: FacebookIcon },
    imageUrl && {
      label: "Pinterest",
      href: `https://www.pinterest.com/pin/create/button/?url=${u}&media=${encodeURIComponent(imageUrl)}&description=${encodeURIComponent(description)}`,
      Icon: PinterestIcon,
    },
  ].filter((l) => Boolean(l)) as { label: string; href: string; Icon: typeof TelegramIcon }[];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-caption text-ink-muted mr-1">Share</span>
      <button type="button" onClick={handleCopy} aria-label={copied ? "Link copied" : "Copy link"} className={buttonClass}>
        {copied ? <CheckIcon className="w-4 h-4" /> : <LinkIcon className="w-4 h-4" />}
      </button>
      {links.map(({ label, href, Icon }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${label}`} className={buttonClass}>
          <Icon className="w-4 h-4" />
        </a>
      ))}
    </div>
  );
}
