import type { Metadata, Viewport } from "next";

import "./index.css";
import "@/styles/global.css";
import { ENV } from "varlock/env";

import { ScrollProgress } from "@/components/scroll-progress";
import { TopLink } from "@/components/top-link";
import {
  HERO_IMAGE_SQUARE_HEIGHT,
  HERO_IMAGE_SQUARE_SRC,
  HERO_IMAGE_SQUARE_WIDTH,
} from "@/lib/hero-image";

import * as styles from "./layout.css";

export const maxDuration = 45;

// Force static App Shells app-wide under Partial Prefetching. Session in
// @navbar stays behind Suspense; pages may tighten to "prefetch" / "navigation".
export const ensureStatic = "shell";

export const metadata: Metadata = {
  authors: [{ name: "PrintForge Team" }],
  creator: "PrintForge",
  description:
    "Discover and share 3D printing models with the PrintForge community. Browse thousands of user-submitted STL files for 3D printing.",
  formatDetection: {
    address: false,
    email: false,
    telephone: false,
  },
  keywords: [
    "3D printing",
    "STL files",
    "3D models",
    "makers",
    "community",
    "printforge",
  ],
  metadataBase: new URL(ENV.NEXT_PUBLIC_SITE_URL),
  openGraph: {
    description:
      "Discover and share 3D printing models with the PrintForge community.",
    images: [
      {
        alt: "PrintForge - 3D Printing Community",
        height: HERO_IMAGE_SQUARE_HEIGHT,
        url: HERO_IMAGE_SQUARE_SRC,
        width: HERO_IMAGE_SQUARE_WIDTH,
      },
    ],
    locale: "en_US",
    siteName: "PrintForge",
    title: "PrintForge - 3D Printing Community",
    type: "website",
  },
  publisher: "PrintForge",
  title: {
    default: "PrintForge - 3D Printing Community",
    template: "%s | PrintForge",
  },
};

export const viewport: Viewport = {
  initialScale: 1,
  maximumScale: 1,
  width: "device-width",
};

const RootLayout = ({ children, navbar, footer }: LayoutProps<"/">) => (
  <html data-scroll-behavior="smooth" lang="en">
    <body id="top">
      <ScrollProgress />
      {navbar}
      <div className={styles.shell}>
        <main className={styles.main}>{children}</main>
        {footer}
      </div>
      <TopLink />
    </body>
  </html>
);

export default RootLayout;
