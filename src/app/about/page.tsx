import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { FaArrowRight } from "react-icons/fa6";

import {
  MarketingHeroImage,
  MarketingHeroImagePreload,
} from "@/components/marketing/marketing-hero-image";
import { PageHeader } from "@/components/page-header/page-header";
import {
  MARKETING_HERO_CTA_TRANSITION,
  MARKETING_HERO_EYEBROW_TRANSITION,
  MARKETING_HERO_IMAGE_TRANSITION,
  MARKETING_HERO_LEDE_TRANSITION,
  MARKETING_HERO_TITLE_TRANSITION,
} from "@/lib/marketing-view-transitions";

import * as styles from "./about.css";
import { arrowRecipe } from "@/components/arrow-recipe.css";
import { visuallyHidden } from "@/styles/layout.css";
import { textStyles } from "@/styles/text-styles.css";

// Marketing: static shell + Link prefetch={true}. Session deferred via
// getUser() → navigation() so this route stays statically prerenderable.
export const ensureStatic = "prefetch";

export const metadata: Metadata = {
  description:
    "Learn about PrintForge - the go-to platform for 3D printing enthusiasts, makers, and professional designers. Discover our mission to empower makers worldwide.",
  openGraph: {
    description:
      "Founded in 2023, PrintForge has quickly become the go-to platform for 3D printing enthusiasts to share and discover amazing STL files.",
    title: "About PrintForge - Empowering makers to create and share",
  },
  title: "About",
};

const FOUNDING_STORY =
  "Founded in 2023, PrintForge has quickly become the go-to platform for 3D printing enthusiasts, makers, and professional designers to share and discover amazing STL files for 3D printing.";

const MISSION =
  "Our mission is to foster a vibrant community where creativity meets technology, enabling anyone to bring their ideas to life through 3D printing.";

const VISION_PLATFORM =
  "At PrintForge, we believe that 3D printing is revolutionizing the way we create, prototype, and manufacture. Our platform serves as a bridge between designers and makers, enabling the sharing of knowledge and creativity that pushes the boundaries of what's possible with 3D printing.";

const VISION_MAKERS =
  "Whether you're a hobbyist looking for your next weekend project, an educator seeking teaching materials, or a professional designer wanting to share your creations, PrintForge provides the tools and community to support your journey in 3D printing.";

const ABOUT_IMAGE_ALT =
  "A collage of 3D-printed architecture, gears, figures, and lattice structures.";

const AboutPage = () => (
  <div className={styles.page}>
    <MarketingHeroImagePreload />
    <section aria-labelledby="about-title" className={styles.heroSection}>
      <div className={styles.heroLayout}>
        {/* Two lines, not three: the second line fills the title column
            instead of leaving the measure half-empty. */}
        <PageHeader
          className={styles.headingGroup}
          eyebrow="About PrintForge"
          eyebrowClassName={styles.eyebrow}
          eyebrowTransitionName={MARKETING_HERO_EYEBROW_TRANSITION}
          title={
            <>
              <span>Empowering makers</span> <span>to create and share</span>
            </>
          }
          titleClassName={styles.storyTitle}
          titleId="about-title"
          titleTransitionName={MARKETING_HERO_TITLE_TRANSITION}
        />
        <div className={styles.story}>
          <ViewTransition name={MARKETING_HERO_LEDE_TRANSITION}>
            <p className={textStyles.body}>{FOUNDING_STORY}</p>
          </ViewTransition>
          <p className={textStyles.body}>{MISSION}</p>
        </div>
        {/* Shared with `/` — keep in sync with `marketing-view-transitions.ts`. */}
        <ViewTransition name={MARKETING_HERO_IMAGE_TRANSITION}>
          <MarketingHeroImage
            alt={ABOUT_IMAGE_ALT}
            figureClassName={styles.bandFigure}
            imageClassName={styles.bandImage}
          />
        </ViewTransition>
      </div>
    </section>

    <section
      aria-labelledby="about-pillars-title"
      className={styles.pillarsSection}
    >
      <h2 className={visuallyHidden} id="about-pillars-title">
        What PrintForge offers
      </h2>
      <div className={styles.pillarsLayout}>
        <div className={styles.pillarFirst}>
          <span aria-hidden="true" />
          <h3 className={textStyles.pillarTitle}>100K+ Models</h3>
          <p className={textStyles.body}>
            Access our vast library of community-created 3D models, from
            practical tools to artistic creations.
          </p>
        </div>
        <div className={styles.pillarSecond}>
          <span aria-hidden="true" />
          <h3 className={textStyles.pillarTitle}>Active Community</h3>
          <p className={textStyles.body}>
            Join thousands of makers who share tips, provide feedback, and
            collaborate on projects.
          </p>
        </div>
        <div className={styles.pillarThird}>
          <span aria-hidden="true" />
          <h3 className={textStyles.pillarTitle}>Free to Use</h3>
          <p className={textStyles.body}>
            Most models are free to download, with optional premium features for
            power users.
          </p>
        </div>
      </div>
    </section>

    <section
      aria-labelledby="about-vision-title"
      className={styles.visionSection}
    >
      <div className={styles.visionLayout}>
        <h2 className={styles.visionHeading} id="about-vision-title">
          Our Vision
        </h2>
        <div className={styles.visionBody}>
          <p className={textStyles.body}>{VISION_PLATFORM}</p>
          <p className={textStyles.body}>{VISION_MAKERS}</p>
        </div>
        <ViewTransition name={MARKETING_HERO_CTA_TRANSITION}>
          <Link className={styles.cta} href="/3d-models" prefetch="navigation">
            <span>Browse Models</span>
            <FaArrowRight
              aria-hidden="true"
              className={arrowRecipe({ direction: "right", size: "md" })}
            />
          </Link>
        </ViewTransition>
      </div>
    </section>
  </div>
);

export default AboutPage;
