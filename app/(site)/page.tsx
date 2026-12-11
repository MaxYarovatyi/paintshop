import type { Metadata } from "next";
import DesignersBlock from "@/components/home/DesignersBlock";
import LinesBlock from "@/components/home/LinesBlock";
import SeriesBlock from "@/components/home/SeriesBlock";
import Wall from "@/components/home/Wall";
import PageContainer from "@/components/layout/PageContainer";
import { ARTIST_NAME, META_HOME_DESCRIPTION, SHOP_NAME, TAGLINE } from "@/lib/brand";
import { HOME_INTRO } from "@/lib/home";
import { primaryImage } from "@/lib/hang";
import { getLiveSeries, getPublicPaintings } from "@/lib/supabase/publicQueries";
import { pickWallWorks } from "@/lib/wall";

export const metadata: Metadata = {
  title: { absolute: SHOP_NAME },
  description: META_HOME_DESCRIPTION ?? TAGLINE,
};

// The about teaser and portrait stay out of the home page until real copy and a portrait exist.
export default async function HomePage() {
  const [paintings, live] = await Promise.all([getPublicPaintings(), getLiveSeries()]);
  const wall = pickWallWorks(paintings);
  const firstImage = wall[0] ? primaryImage(wall[0])?.storagePath ?? null : null;

  return (
    <>
      <section aria-labelledby="home-title" className="pt-6 pb-16 md:pt-8 md:pb-24">
        <h1 id="home-title" className="sr-only">
          {SHOP_NAME}, works by {ARTIST_NAME}
        </h1>
        {/* Full width: the carousel sizes itself to the screen. */}
        <Wall paintings={wall} />
        {HOME_INTRO && (
          <PageContainer>
            <p className="mx-auto mt-12 max-w-[60ch] text-center text-lead text-ink">{HOME_INTRO}</p>
          </PageContainer>
        )}
      </section>

      {live && live.paintings.length > 0 && (
        <SeriesBlock series={live.series} paintings={live.paintings} />
      )}
      <LinesBlock fallbackPaintingPath={firstImage} />
      <DesignersBlock />
    </>
  );
}
