/*
 * A neutral picture for stories that need one. An SVG in a data: URI is its own
 * document and can't read the page's CSS variables, so it carries literal
 * colours; they are plain greys, so no vision looks favoured.
 */
/* eslint-disable design-system/no-raw-design-values */
export function placeholder(
  text: string,
  width = 1280,
  height = 800,
  moving = false,
): string {
  const size = Math.round(Math.min(width, height) / 12);
  const animation = moving
    ? `<animate attributeName="x" values="${size};${width - size * 3};${size}" dur="4s" repeatCount="indefinite"/>`
    : "";
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      `<rect width="${width}" height="${height}" fill="#d8d4cd"/>` +
      `<rect x="${size}" y="${size * 2.6}" width="${size * 2}" height="${size * 2}" fill="#8d8880">${animation}</rect>` +
      `<text x="${size}" y="${size * 1.8}" fill="#4b4741" font-family="Georgia, serif" font-size="${size}">${text}</text>` +
      `<text x="${size}" y="${height - size}" fill="#4b4741" font-family="Georgia, serif" font-size="${size * 0.7}">${width} × ${height}</text>` +
      "</svg>",
  )}`;
}
