// Locked Lighthouse route set for the Panda -> vanilla-extract migration.
// Decision recorded on GitHub issue #268; kept in code so before/after runs
// stay comparable.
//
// `analyzeRoute` is the same route as `next analyze` names it: the analyzer
// reports the App Router pattern, not the resolved path a Lighthouse run
// visits. The `ve-cutover` gate (#275) matches client rows on that form.
export const LOCKED_ROUTES = [
  { analyzeRoute: "/", slug: "home", label: "Home", path: "/" },
  {
    analyzeRoute: "/3d-models",
    slug: "listing",
    label: "Listing",
    path: "/3d-models",
  },
  {
    analyzeRoute: "/3d-models/[slug]",
    slug: "model-detail",
    label: "Model detail",
    path: "/3d-models/abstract-sculpture",
  },
];

export const DEFAULT_BASE_URL = "https://3dmodels-ecru.vercel.app";

const TRAILING_SLASHES = /\/+$/u;

export const normaliseBaseUrl = (value) => value.replace(TRAILING_SLASHES, "");
