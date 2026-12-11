import type { Painting } from "@/lib/types/painting";
import { mediumLine, priceParts } from "@/lib/hang";

type LabelPainting = Pick<Painting, "title" | "medium" | "widthCm" | "heightCm" | "status" | "priceUsd"> &
  Partial<Pick<Painting, "yearCreated">>;

/**
 * Museum wall label under a work: title, medium and size, price. No card, border or shadow.
 * `large` is the painting page version: the title is the page heading and the year follows the size.
 */
export default function WallLabel({
  painting,
  size = "default",
  as: Title = "p",
}: {
  painting: LabelPainting;
  size?: "default" | "large";
  as?: "p" | "h1" | "h2" | "h3";
}) {
  const { price, note } = priceParts(painting);
  const large = size === "large";
  const second = large && painting.yearCreated ? `${mediumLine(painting)}, ${painting.yearCreated}` : mediumLine(painting);
  return (
    <div className={large ? "" : "mt-3"}>
      <Title className={`font-medium text-ink ${large ? "text-title" : "text-body"}`}>{painting.title}</Title>
      <p className={`${large ? "mt-1 text-body" : "text-caption"} text-ink-muted`}>{second}</p>
      <p className={`${large ? "mt-3 text-lead" : "text-caption"} text-ink`}>
        {price}
        {price && note && " "}
        {note && <span className={price ? "ml-2 text-ink-muted" : ""}>{note}</span>}
      </p>
    </div>
  );
}
