import type React from "react";
import { WHITE } from "../../kit/design";

// One look for every own component: reui.io (shadcn nova) light theme scaled to a 1080 px reel (x2.7):
// flat white card, thin neutral hairline border (#E5E5E5), barely-there shadow (shadow-xs), neutral muted fill (#F5F5F5),
// radius xl (12 px -> 32) for cards / panels, md (6 px -> 16) for buttons, tiles and inner fields, full for badges / chips.
// Lines stay thin: 2 px borders and dividers, lucide icons at strokeWidth 1.5. Text stays in the design system (INK, Inter / Raleway).

export const LINE = "#E5E5E5"; // --border
export const MUTED = "#F5F5F5"; // --muted: tracks, icon tiles, input fields
export const MUTED_FG = "rgba(37, 27, 58, 0.55)"; // secondary text (INK at 55%)
export const HAIRLINE = 2; // border / divider width
export const BORDER = `${HAIRLINE}px solid ${LINE}`;
export const STROKE = 1.5; // lucide strokeWidth
export const RADIUS = { card: 32, md: 16, full: 9999 } as const;
export const SHADOW_XS = "0 2px 5px rgba(0, 0, 0, 0.04)"; // shadow-xs, the only shadow

/** reui card: white, hairline border, radius xl, shadow-xs */
export const CARD: React.CSSProperties = { backgroundColor: WHITE, border: BORDER, borderRadius: RADIUS.card, boxShadow: SHADOW_XS, boxSizing: "border-box" };

/** Frosted variant of a card / badge (over photos and gradients) */
export const GLASS_CARD: React.CSSProperties = { backgroundColor: "rgba(255, 255, 255, 0.6)", backdropFilter: "blur(18px) saturate(1.4)", WebkitBackdropFilter: "blur(18px) saturate(1.4)", border: `${HAIRLINE}px solid rgba(255, 255, 255, 0.75)`, boxShadow: SHADOW_XS };

/** Filled (accent) surface: border in the same color, so filled and outline shapes have the same size */
export const filled = (c: string): React.CSSProperties => ({ backgroundColor: c, borderColor: c, color: WHITE });
