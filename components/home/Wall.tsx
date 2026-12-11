import HungWork from "@/components/gallery/HungWork";
import type { Painting } from "@/lib/types/painting";

/**
 * The first screen: one bottom-aligned row of works at relative scale. Scrolls sideways
 * when it is wider than the page. On first load the works fade in from left to right.
 */
export default function Wall({ paintings }: { paintings: Painting[] }) {
  if (paintings.length === 0) return null;
  return (
    <ul aria-label="Works" className="hang hang-row -mx-6 px-6 md:-mx-10 md:px-10">
      {paintings.map((p, i) => (
        <HungWork
          key={p.id}
          painting={p}
          priority={i < 3}
          className="wall-enter"
          style={{ "--i": i } as React.CSSProperties}
        />
      ))}
    </ul>
  );
}
