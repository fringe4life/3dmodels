import { globalStyle, keyframes, style } from "@vanilla-extract/css";

import { CATEGORIES } from "@/db/constants";

import { CAPTION_LINE_HEIGHT_PX, textStyles } from "@/styles/text-styles.css";
import { vars } from "@/styles/theme.css";

const { colors, spacing, sizes } = vars;
const finePointerMotion =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const scrollerRail =
  "(hover: none), (pointer: coarse), (prefers-reduced-motion: reduce)";
const md = "(min-width: 48rem)";

/**
 * Home page category band.
 *
 * Ten plates on a 176px pitch (168px plate + 8px gap), which is what makes the
 * loop exact: one copy of the belt is 1760px, ten plates travel it in 84s, so a
 * plate crosses the gate every 8.4s and its peak can be phased from its index.
 * The numbers live here because the keyframe distances, the plate width and every
 * plate's `animation-delay` have to agree — change one, change all three.
 *
 * Three states, in order of how little the reader asked for:
 * 1. Reduced motion → a plain snapped rail. No belt, no gate, no caption, no
 *    pause control: the base styles are already the still state, and `finePointerMotion`
 *    is what adds the aperture, so nothing has to be undone for it.
 * 2. Touch → same rail, with the emphasis driven by the reader's own scroll
 *    (`view(inline)`), so plates light up as they pass the middle.
 * 3. Precise pointer, motion allowed → the belt drifts through the gate on the
 *    clock, pausable by hover, focus or the checkbox.
 */
const GATE_PLATE_PX = 168;
const GATE_GAP_PX = 8;
const GATE_PITCH_PX = GATE_PLATE_PX + GATE_GAP_PX;
const GATE_SECONDS_PER_PLATE = 8.4;
// Shared with the caption's text style so the ticker and its keyframes agree.
const GATE_CAPTION_LINE_PX = CAPTION_LINE_HEIGHT_PX;
const GATE_HEIGHT_PX = 88;

// Only the number of returned categories varies at runtime. The drift travels
// one copy, starting with the first real plate centred between its two copies.
const count = "var(--gate-steps)";
const duration = `calc(${count} * ${GATE_SECONDS_PER_PLATE}s)`;
const from = `calc(-1 * ${count} * ${GATE_PITCH_PX}px - ${GATE_PLATE_PX / 2}px)`;

/**
 * Row-local animations. These belong to this band, not to the design system, so
 * they are declared with `keyframes()` here and compile to names scoped to this
 * file instead of living in `src/styles/global.css.ts`.
 */
const gateDrift = keyframes({
  from: { translate: from },
  to: { translate: `calc(${from} - ${count} * ${GATE_PITCH_PX}px)` },
});

/**
 * Plate emphasis: pale and slightly smaller on approach, inverted to near black
 * while it is inside the gate, then pale again. The hold is exactly one plate
 * wide — pale for its neighbours, which sit a whole pitch away.
 */
const gateFocus = keyframes({
  "0%, 43%, 57%, 100%": {
    backgroundColor: colors["bg.subtle"],
    boxShadow: `inset 0 0 0 1px ${colors["border.subtle"]}`,
    color: colors["text.muted"],
    opacity: 0.72,
    scale: 0.9,
  },
  "45%, 55%": {
    backgroundColor: colors["text.primary"],
    boxShadow: `inset 0 0 0 1px ${colors["text.primary"]}, 0 16px 30px -24px rgb(17 24 39 / 0.9)`,
    color: colors["text.inverse"],
    opacity: 1,
    scale: 1,
  },
});

/** Caption reads the plate currently in the gate; one line per plate. */
const gateCaption = keyframes({
  from: { translate: "0 0" },
  to: { translate: `0 calc(-1 * ${count} * ${GATE_CAPTION_LINE_PX}px)` },
});

export const sectionClassName = style({
  marginBlockStart: spacing[7],
  paddingBlockEnd: spacing[2],
  "@media": {
    [md]: { marginBlockStart: spacing[11], paddingBlockEnd: spacing[3] },
  },
});

// The checkbox pauses all three tracks without a client boundary.
const paused = `${sectionClassName}:has(#pause-categories:checked)`;
globalStyle(`${paused} [data-gate-run]`, { animationPlayState: "paused" });
globalStyle(`${paused} [data-pause='pause']`, { display: "none" });
globalStyle(`${paused} [data-pause='play']`, { display: "inline-flex" });
globalStyle(
  `${sectionClassName}:has(#pause-categories:focus-visible) [data-pause-control]`,
  {
    outline: `3px solid ${colors["brand.ring"]}`,
    outlineOffset: 2,
  }
);
globalStyle(`${sectionClassName} [data-gate-run]`, {
  "@media": { "(prefers-reduced-motion: reduce)": { animationName: "none" } },
});

export const headerClassName = style({
  alignItems: "center",
  borderBlockStartColor: colors["border.subtle"],
  borderBlockStartWidth: 1,
  columnGap: spacing[6],
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "space-between",
  paddingBlockStart: spacing[6],
  rowGap: spacing[3],
});

export const controlsClassName = style({
  alignItems: "center",
  columnGap: spacing[4],
  display: "flex",
});

/**
 * Pause exists only where the belt runs (`finePointerMotion`). Base is `none`,
 * so hover-capable coarse pointers and reduced motion never get a dead control.
 */
export const pauseControlClassName = style([
  textStyles.figureSmall,
  {
    "@media": { [finePointerMotion]: { display: "inline-flex" } },
    selectors: {
      "&:is(:hover, [data-hover])": { backgroundColor: colors["bg.muted"] },
    },
    alignItems: "center",
    backgroundColor: colors["bg.subtle"],
    blockSize: sizes[8],
    borderColor: "currentColor",
    borderRadius: vars.radii.xs,
    borderWidth: 1,
    columnGap: spacing[2],
    cursor: "pointer",
    display: "none",
    paddingInline: spacing["2.5"],
    userSelect: "none",
  },
]);

/**
 * Checkbox stays out of the tab order unless the belt can run. Under
 * `finePointerMotion` it is visually hidden but still the `:has()` state bit.
 */
export const pauseInputClassName = style({
  "@media": {
    [finePointerMotion]: {
      borderWidth: 0,
      clipPath: "inset(50%)",
      display: "block",
      height: "1px",
      margin: "-1px",
      overflow: "hidden",
      padding: 0,
      position: "absolute",
      whiteSpace: "nowrap",
      width: "1px",
    },
  },
  display: "none",
});

export const bandClassName = style({
  marginBlockStart: spacing[6],
  position: "relative",
});
globalStyle(`${bandClassName}:is(:focus-within,:hover) [data-gate-run]`, {
  animationPlayState: "paused",
});

// Keyboard focus parks the belt and exposes the real links in a snapped rail.
const focused = `${bandClassName}:focus-within`;
globalStyle(`${focused} [data-category-belt]`, {
  "@media": {
    [finePointerMotion]: {
      animationName: "none",
      insetInlineStart: "auto",
      position: "relative",
      translate: "none",
    },
  },
});
globalStyle(`${focused} [data-category-duplicate]`, {
  "@media": { [finePointerMotion]: { display: "none" } },
});
globalStyle(`${focused} [data-category-window]`, {
  "@media": {
    [finePointerMotion]: { overflowX: "auto", scrollSnapType: "x mandatory" },
  },
});

/**
 * The window is a horizontal rail by default — that is the reduced-motion state,
 * and it is also what touch gets. Only a precise pointer with motion allowed
 * turns it into the clipped aperture the belt travels behind.
 * `containerType: scroll-state` is what lets the edge fades below ask whether the
 * rail can still be scrolled each way. It applies no size containment, so it does
 * not disturb the belt's absolute placement.
 */
export const windowClassName = style({
  "@media": {
    [finePointerMotion]: { overflowX: "hidden", scrollSnapType: "none" },
  },
  "::-webkit-scrollbar": { display: "none" },
  blockSize: `${GATE_HEIGHT_PX}px`,
  containerType: "scroll-state",
  overflowX: "auto",
  overflowY: "hidden",
  overscrollBehaviorInline: "contain",
  position: "relative",
  scrollbarWidth: "none",
  scrollSnapType: "x mandatory",
});

/**
 * Elliptical window: the row curves out of frame instead of being cut.
 * `pointerEvents: none` matters — this sits over the plates and would otherwise
 * swallow every click on them.
 */
export const vignetteClassName = style({
  "@media": { [finePointerMotion]: { display: "block" } },
  display: "none",
  inset: 0,
  maskImage:
    "radial-gradient(52% 145% at 50% 50%, black 74%, transparent 100%)",
  pointerEvents: "none",
  position: "absolute",
});

/**
 * Two backdrop-filter panes soften whatever is passing underneath near each end,
 * so a plate defocuses before the vignette takes its coverage away. Filtering here
 * rather than per plate keeps this to two layers instead of twenty animations.
 */
const edgeBlurClassName = style({
  "@media": { [finePointerMotion]: { display: "block" } },
  backdropFilter: "blur(3px) saturate(0.92)",
  display: "none",
  inlineSize: "10%",
  insetBlock: 0,
  pointerEvents: "none",
  position: "absolute",
});

export const edgeBlurStartClassName = style([
  edgeBlurClassName,
  {
    insetInlineStart: 0,
    maskImage: "linear-gradient(90deg, black, transparent)",
  },
]);

export const edgeBlurEndClassName = style([
  edgeBlurClassName,
  {
    insetInlineEnd: 0,
    maskImage: "linear-gradient(270deg, black, transparent)",
  },
]);

/** Static flex row; the absolute placement and the drift exist only with motion. */
export const beltClassName = style({
  "@media": {
    [finePointerMotion]: {
      animationDuration: duration,
      animationIterationCount: "infinite",
      animationName: gateDrift,
      animationTimingFunction: "linear",
      blockSize: sizes.full,
      insetBlockStart: 0,
      insetInlineStart: "50%",
      position: "absolute",
      translate: from,
    },
  },
  alignItems: "center",
  columnGap: `${GATE_GAP_PX}px`,
  display: "flex",
  minInlineSize: "max-content",
  // Containing block for the rail's edge fades — the belt is as wide as one copy
  // of the list, which is the room a sticky fade needs to stay pinned. Overridden
  // by the belt's own absolute placement while the aperture runs.
  position: "relative",
});

/** The second copy exists only for the loop; it is never announced or focused. */
export const duplicateClassName = style({
  "@media": { [finePointerMotion]: { display: "flex" } },
  columnGap: `${GATE_GAP_PX}px`,
  display: "none",
});

/**
 * Edge fades for the rail. Out of flow, so they neither join the flex row nor move
 * the 176px pitch, and wide enough (100% of the belt) to give their sticky
 * children room to pin — a sticky child of the scroller itself has none, because
 * its containing block is only the scrollport.
 */
export const railFadeLayerClassName = style({
  "@media": { [scrollerRail]: { display: "flex" } },
  display: "none",
  inlineSize: "100%",
  insetBlock: 0,
  // The two fades must start at opposite ends of the layer: `inset-inline-*` on a
  // sticky box is a constraint, not a static position, so a stacked block layout
  // would leave the end fade at the left edge with nothing to pin back.
  justifyContent: "space-between",
  pointerEvents: "none",
  position: "absolute",
  zIndex: 2,
});

/**
 * One fade. Its opacity is the scroll state itself: the start fade lives only
 * while the rail can still move towards the start, the end fade only while there
 * is more to the right. Reaching an end retires that side and the other takes
 * over, with no script and nothing to keep in sync.
 *
 * These have to be real elements: a pseudo-element asking about its own
 * originating element's scroll state does not track.
 */
const railFadeClassName = style({
  blockSize: sizes.full,
  // Block, not inline: `position: sticky` and `block-size` are both ignored on a
  // non-replaced inline box, which leaves the fade at its natural position and
  // zero-sized.
  display: "block",
  inlineSize: sizes[10],
  "@media": { [md]: { inlineSize: sizes[14] } },
  opacity: 0,
  position: "sticky",
  transitionDuration: vars.durations.fast,
  transitionProperty: "opacity",
  transitionTimingFunction: vars.easings.outDramatic,
});

export const railFadeStartClassName = style([
  railFadeClassName,
  {
    "@container": { "scroll-state(scrollable: inline-start)": { opacity: 1 } },
    backgroundImage: `linear-gradient(to right, ${colors["bg.surface"]} 45%, transparent)`,
    insetInlineStart: 0,
  },
]);

export const railFadeEndClassName = style([
  railFadeClassName,
  {
    "@container": { "scroll-state(scrollable: inline-end)": { opacity: 1 } },
    backgroundImage: `linear-gradient(to left, ${colors["bg.surface"]} 45%, transparent)`,
    insetInlineEnd: 0,
  },
]);

const plateClassName = style([
  textStyles.cardTitle,
  {
    // Precise pointer: same keyframes, driven by the clock and phased per plate.
    "@media": {
      [finePointerMotion]: {
        animationDuration: duration,
        animationFillMode: "none",
        animationIterationCount: "infinite",
        animationName: gateFocus,
        animationRange: "normal",
        animationTimeline: "auto",
        animationTimingFunction: "linear",
      },
      // Rail only (touch / reduced motion): scroll-timeline emphasis. Kept off the
      // fine-pointer path so `view(inline)` cannot fight the clock-driven gate.
      [scrollerRail]: {
        "@supports": {
          "(animation-timeline: scroll())": {
            animationDuration: "auto",
            animationFillMode: "both",
            animationName: gateFocus,
            animationRange: "cover 30% cover 70%",
            animationTimeline: "view(inline)",
          },
        },
      },
    },
    ":focus-visible": {
      outline: `3px solid ${colors["brand.ring"]}`,
      outlineOffset: 1,
    },
    alignItems: "center",
    backgroundColor: colors["bg.subtle"],
    blockSize: `${GATE_HEIGHT_PX}px`,
    borderRadius: vars.radii.xs,
    boxShadow: `inset 0 0 0 1px ${colors["border.subtle"]}`,
    color: colors["text.muted"],
    display: "flex",
    flex: "none",
    flexDirection: "column",
    // 16px: one line for every label, including "Props & Cosplay".
    inlineSize: `${GATE_PLATE_PX}px`,
    justifyContent: "center",
    paddingInline: spacing[4],
    rowGap: spacing["0.5"],
    scrollSnapAlign: "center",
    textAlign: "center",
    textDecoration: "none",
  },
]);

export const gateClassName = style({
  "@media": { [finePointerMotion]: { display: "block" } },
  blockSize: `${GATE_HEIGHT_PX}px`,
  display: "none",
  inlineSize: `${GATE_PLATE_PX}px`,
  insetBlockStart: 0,
  insetInlineStart: "50%",
  pointerEvents: "none",
  position: "absolute",
  translate: "-50% 0",
});

const gateRuleClassName = style({
  backgroundColor: colors["border.strong"],
  blockSize: "1px",
  insetInline: 0,
  position: "absolute",
});

export const gateRuleStartClassName = style([
  gateRuleClassName,
  { insetBlockStart: 0 },
]);

export const gateRuleEndClassName = style([
  gateRuleClassName,
  { insetBlockEnd: 0 },
]);

const gateTickClassName = style({
  backgroundColor: colors["border.strong"],
  blockSize: sizes[2],
  inlineSize: "1px",
  position: "absolute",
});

export const captionWindowClassName = style({
  "@media": { [finePointerMotion]: { display: "block" } },
  blockSize: `${GATE_CAPTION_LINE_PX}px`,
  display: "none",
  inlineSize: "260px",
  marginBlockStart: spacing[4],
  marginInline: "auto",
  overflow: "hidden",
  position: "relative",
  textAlign: "center",
});

export const captionTrackClassName = style({
  animationDuration: duration,
  animationIterationCount: "infinite",
  animationName: gateCaption,
  // Steps, not a slide: each plate's caption is shown whole for one plate's worth
  // of the loop, then swapped.
  animationTimingFunction: "steps(var(--gate-steps), end)",
});

export const captionLineClassName = style([
  textStyles.figureCaption,
  {
    blockSize: `${GATE_CAPTION_LINE_PX}px`,
    color: colors["text.secondary"],
  },
]);

export const pauseStatePauseClassName = style({
  alignItems: "center",
  columnGap: spacing[2],
  display: "inline-flex",
});

/** Swapped by `:has()` in the section; hidden until the checkbox is checked. */
export const pauseStatePlayClassName = style({
  alignItems: "center",
  columnGap: spacing[2],
  display: "none",
});

/** Sized with its label so the play/pause pair lines up with the plate count. */
export const pauseGlyphClassName = textStyles.figureSmall;

/**
 * Without the gate caption the count has nowhere else to go, so it rides on the
 * plate — on touch, and in the reduced-motion rail where the caption is absent.
 */
export const plateCountClassName = style([
  textStyles.figureSmall,
  {
    "@media": { [finePointerMotion]: { display: "none" } },
    color: colors["text.secondary"],
  },
]);

// All three copies have the same phase. Keep the delay on the touch timeline too.
export const plateClasses = CATEGORIES.map((_, index) =>
  style([
    plateClassName,
    {
      animationDelay: `calc(${index * GATE_SECONDS_PER_PLATE}s - ${duration} / 2)`,
    },
  ])
);
export const skeletonWindow = style([
  windowClassName,
  { backgroundColor: colors["bg.muted"], opacity: 0.45 },
]);
export const tickStartStart = style([
  gateTickClassName,
  { insetBlockStart: 0, insetInlineStart: 0 },
]);
export const tickStartEnd = style([
  gateTickClassName,
  { insetBlockStart: 0, insetInlineEnd: 0 },
]);
export const tickEndStart = style([
  gateTickClassName,
  { insetBlockEnd: 0, insetInlineStart: 0 },
]);
export const tickEndEnd = style([
  gateTickClassName,
  { insetBlockEnd: 0, insetInlineEnd: 0 },
]);
