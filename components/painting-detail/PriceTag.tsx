import { formatPrice } from "@/lib/utils/formatPrice";
import type { PaintingStatus } from "@/lib/types/painting";

export default function PriceTag({ priceUsd, status }: { priceUsd: number; status: PaintingStatus }) {
  if (status === "sold") {
    return <span className="text-lead text-ink">Sold</span>;
  }
  return (
    <div className="flex items-baseline gap-3">
      <span className="text-lead">{formatPrice(priceUsd)}</span>
      {status === "reserved" && (
        <span className="text-ink-muted">Reserved</span>
      )}
    </div>
  );
}
