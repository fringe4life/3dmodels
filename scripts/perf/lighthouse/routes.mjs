// Locked Lighthouse route set for the Panda -> vanilla-extract migration.
// Decision recorded on GitHub issue #268; kept in code so before/after runs
// stay comparable.
export const LOCKED_ROUTES = [
  { slug: "home", label: "Home", path: "/" },
  { slug: "listing", label: "Listing", path: "/3d-models" },
  {
    slug: "model-detail",
    label: "Model detail",
    path: "/3d-models/abstract-sculpture",
  },
];

export const DEFAULT_BASE_URL = "https://3dmodels-ecru.vercel.app";

const TRAILING_SLASHES = /\/+$/u;

export const normaliseBaseUrl = (value) => value.replace(TRAILING_SLASHES, "");
