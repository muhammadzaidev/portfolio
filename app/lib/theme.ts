import { defaults, type Content } from "../content";

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((value) => {
    const part = value / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast, from 1 (the same) to 21 (black on white). */
export function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const mix = (hex: string, other: string, amount: number) => {
  const to = channels(other);
  return `#${channels(hex)
    .map((value, i) => Math.round(value + (to[i] - value) * amount).toString(16).padStart(2, "0"))
    .join("")}`;
};

/** Moves a colour towards black or white until it can be read on a background. */
function readable(hex: string, on: string, towards: string) {
  let colour = hex;
  for (let i = 0; i < 20 && contrast(colour, on) < 4.5; i++) colour = mix(colour, towards, 0.1);
  return colour;
}

const wave = (fill: string) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='3000'%3E%3Cpath d='M0 30Q100 0 200 30T400 30V3000H0Z' fill='%23${fill.slice(1)}'/%3E%3C/svg%3E")`;

/** CSS for the colours chosen in /admin. Empty for the original colours, which live in globals.css. */
export function themeCss({ accent, light, dark }: Content["appearance"]) {
  const original = defaults.appearance;
  let css = "";
  if (accent !== original.accent) {
    const onAccent = contrast(accent, "#000000") >= contrast(accent, "#ffffff") ? "#000000" : "#ffffff";
    css += `:root:root{--accent:${accent};--on-accent:${onAccent};--wave-red:${wave(accent)};--wave-deep:${wave(readable(mix(accent, "#000000", 0.25), "#ffffff", "#000000"))};--keyword:${readable(accent, "#161313", "#ffffff")};--code:${readable(mix(accent, "#ffffff", 0.45), "#161313", "#ffffff")}}`;
    css += `:root:root[data-theme="light"]{--keyword:${readable(accent, "#ffffff", "#000000")};--code:${readable(mix(accent, "#000000", 0.35), "#ffffff", "#000000")}}`;
  }
  if (dark !== original.dark) css += `:root:root{--ink:${dark}}`;
  css += light !== original.light || dark !== original.dark ? `:root:root[data-theme="light"]{--ink:${light}}` : "";
  return css;
}
