export function scroll_delta_to_reveal(
  viewport_top: number,
  viewport_bottom: number,
  option_top: number,
  option_bottom: number,
): number {
  if (option_top < viewport_top) {
    return option_top - viewport_top;
  }

  if (option_bottom > viewport_bottom) {
    return option_bottom - viewport_bottom;
  }

  return 0;
}
