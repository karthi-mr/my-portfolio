/*
 * The site's bright colors (defined in index.css). All of them carry dark text, in both themes.
 */

/** order in which neighboring cards get their colors */
const CARD_COLORS: string[] = ["bg-sun", "bg-mint", "bg-coral", "bg-lilac", "bg-pink", "bg-sky"];

/** classes of a bright card: background plus readable text, buttons and tags on it (see .on-color in index.css) */
export function colorCard(index: number): string {
  return `light on-color ${CARD_COLORS[index % CARD_COLORS.length]}`;
}
