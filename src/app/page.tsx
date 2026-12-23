import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { FaArrowRight } from "react-icons/fa6";

import {
  MarketingHeroImage,
  MarketingHeroImagePreload,
} from "@/components/marketing/marketing-hero-image";
import { SectionLink } from "@/components/section-link";
import { BrowseByCategory } from "@/features/categories/components/browse-by-category";
import { MostLiked } from "@/features/models/components/most-liked";
import {
  MARKETING_HERO_CTA_TRANSITION,
  MARKETING_HERO_EYEBROW_TRANSITION,
  MARKETING_HERO_IMAGE_TRANSITION,
  MARKETING_HERO_LEDE_TRANSITION,
  MARKETING_HERO_TITLE_TRANSITION,
} from "@/lib/marketing-view-transitions";

import * as styles from "./home.css";
import { arrowRecipe } from "@/components/arrow-recipe.css";
import { sectionHeadingClassName } from "@/components/section-heading.css";

// Marketing: static shell + Link prefetch={true}. Session deferred via
// getUser() → navigation() so this route stays statically prerenderable.
export const ensureStatic = "prefetch";

export const metadata: Metadata = {
  description:
    "Welcome to PrintForge - your go-to platform for discovering and sharing 3D printing models. Join our community of makers and explore thousands of STL files.",
  openGraph: {
    description:
      "Join our community of creators and explore a vast library of user-submitted 3D printing models.",
    title: "PrintForge - Discover 3D Printing Models",
  },
  title: "Home",
};

const HERO_IMAGE_ALT =
  "A collage of 3D-printed architecture, gears, figures, and lattice structures.";

const Home = () => (
  <div className={styles.pageSpacing}>
    <MarketingHeroImagePreload />
    <section aria-labelledby="home-title" className={styles.hero}>
      <div className={styles.headingGroup}>
        <ViewTransition name={MARKETING_HERO_EYEBROW_TRANSITION}>
          <p className={styles.eyebrow}>
            Your go-to platform for 3D printing files
          </p>
        </ViewTransition>
        {/* Shared with `/about` — name must stay unique on the document. */}
        <ViewTransition name={MARKETING_HERO_TITLE_TRANSITION}>
          <h1 className={styles.heroTitle} id="home-title">
            Discover what&apos;s possible with 3D Printing
          </h1>
        </ViewTransition>
      </div>
      <div className={styles.heroStage}>
        {/* Shared with `/about` — keep in sync with `marketing-view-transitions.ts`. */}
        <ViewTransition name={MARKETING_HERO_IMAGE_TRANSITION}>
          <MarketingHeroImage
            alt={HERO_IMAGE_ALT}
            figureClassName={styles.heroFigure}
            imageClassName={styles.heroImage}
          />
        </ViewTransition>
        <div className={styles.heroCopy}>
          <ViewTransition name={MARKETING_HERO_LEDE_TRANSITION}>
            <p className={styles.description}>
              Join our community of creators and explore a vast library of
              user-submitted models.
            </p>
          </ViewTransition>
          <ViewTransition name={MARKETING_HERO_CTA_TRANSITION}>
            <Link
              className={styles.cta}
              href="/3d-models"
              prefetch="navigation"
            >
              <span>Browse Models</span>
              <FaArrowRight
                aria-hidden="true"
                className={arrowRecipe({
                  direction: "right",
                  distance: "default",
                  size: "md",
                })}
              />
            </Link>
          </ViewTransition>
        </div>
      </div>
    </section>
    <MostLiked />
    <BrowseByCategory />
    <section
      aria-labelledby="about-teaser-title"
      className={styles.aboutTeaser}
    >
      <h2
        className={`${sectionHeadingClassName} ${styles.aboutTeaserHeading}`}
        id="about-teaser-title"
      >
        A place for ideas to take shape.
      </h2>
      <p className={styles.aboutTeaserCopy}>
        Founded in 2023, PrintForge is a home for people who design, share, and
        discover 3D-printable models—from practical tools to artistic creations.
      </p>
      <SectionLink className={styles.aboutTeaserLink} href="/about">
        Read the PrintForge story
      </SectionLink>
    </section>
  </div>
);

export default Home;
