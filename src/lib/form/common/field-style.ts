/**
 * The border every field box shares, set here so all fields stay alike: a hairline in a subtle
 * colour, without daisyUI's inset shadows, which double the bottom edge. 0.5px draws one device
 * pixel on a high-density screen; browsers round it up to 1px elsewhere.
 *
 * A field applies it only while it has no error: as utilities they win over daisyUI's error
 * border, which stays 1px so an invalid field stands out. It sets `border-color` itself, not
 * daisyUI's `--input-color`, which also colours the focus ring.
 */
export const fieldBorder = 'border-[0.5px] border-base-content/10 shadow-none';
