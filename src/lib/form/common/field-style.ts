/**
 * The border every field box shares, set here so all fields stay alike: one pixel, without
 * daisyUI's inset shadows, which double the bottom edge. Half of the text's colour is the least
 * that stands out by 3 to 1, which WCAG 1.4.11 asks for, from the page in both of daisyUI's themes.
 *
 * A field applies it only while it has no error: as utilities they win over daisyUI's error
 * border, which stays 1px so an invalid field stands out. It sets `border-color` itself, not
 * daisyUI's `--input-color`, which also colours the focus ring.
 */
export const fieldBorder = 'border border-base-content/50 shadow-none';

/** The edge of an empty radio button or checkbox, which is all there is to find it by. */
export const choiceBorder = 'border-base-content/55';
